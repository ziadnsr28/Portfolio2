import { useEffect, type RefObject } from 'react'
import { DURATIONS, GSAP_EASE, gsap, prefersReducedMotion, ScrollTrigger, SplitText, STAGGER } from './motion'

// Single global coordinator for resize & font-ready re-splitting + ONE ScrollTrigger.refresh()
const listeners = new Set<() => void>()
let coordinatorAttached = false
let resizeTimer: number | undefined
let lastWidth = 0

function runGlobalCoordinator() {
  listeners.forEach((fn) => fn())
  ScrollTrigger.refresh()
}

function attachGlobalCoordinator() {
  if (coordinatorAttached || typeof window === 'undefined') return
  coordinatorAttached = true
  lastWidth = window.innerWidth

  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth === lastWidth) return
      lastWidth = window.innerWidth
      if (resizeTimer) window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(runGlobalCoordinator, 200)
    },
    { passive: true }
  )

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      runGlobalCoordinator()
    })
  }
}

/**
 * Splits a section heading into line masks via GSAP SplitText and reveals
 * each line from yPercent 110 -> 0 once on scroll entry.
 * Uses a singleton resize/font listener so ScrollTrigger.refresh() runs once cleanly.
 */
export function useLineMaskReveal(
  ref: RefObject<HTMLElement | null>,
  deps: readonly unknown[] = [],
  options?: {
    duration?: number
    stagger?: number
    start?: string
  }
): void {
  const duration = options?.duration ?? DURATIONS.reveal
  const stagger = options?.stagger ?? STAGGER.lines
  const start = options?.start ?? 'top 86%'

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const reduce = prefersReducedMotion()
    let split: SplitText | null = null
    let revealed = false

    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.fromTo(
          el,
          { opacity: 0 },
          {
            opacity: 1,
            duration: DURATIONS.micro,
            ease: GSAP_EASE.expoOut,
            scrollTrigger: {
              trigger: el,
              start,
              once: true,
            },
          }
        )
        return
      }

      const runSplit = (animate: boolean) => {
        if (split) {
          split.revert()
          split = null
        }

        split = SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'v3-split-line',
        })

        if (!split.lines.length) return

        if (!animate || revealed) {
          gsap.set(split.lines, { yPercent: 0 })
          return
        }

        gsap.set(split.lines, { yPercent: 110 })

        gsap.to(split.lines, {
          yPercent: 0,
          duration,
          ease: GSAP_EASE.expoOut,
          stagger,
          scrollTrigger: {
            trigger: el,
            start,
            once: true,
            onEnter: () => {
              revealed = true
            },
          },
        })
      }

      runSplit(true)
      attachGlobalCoordinator()

      const onRefreshNeeded = () => {
        runSplit(!revealed)
      }
      listeners.add(onRefreshNeeded)

      return () => {
        listeners.delete(onRefreshNeeded)
      }
    }, el)

    return () => {
      if (split) {
        split.revert()
        split = null
      }
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, duration, stagger, start, ...deps])
}
