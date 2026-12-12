import { useEffect, type RefObject } from 'react'
import { gsap, GSAP_EASE, isFinePointer, prefersReducedMotion } from './motion'

const MAGNETIC_MAX_SHIFT = 8

/**
 * Attaches subtle desktop-only magnetic pull (max 8px) with zero layout reads during pointermove.
 * Caches element bounding rect on pointerenter and resets cleanly on pointerleave.
 */
export function useMagnetic(ref: RefObject<HTMLElement | null>, enabled = true): void {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    if (!isFinePointer() || prefersReducedMotion()) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: GSAP_EASE.power3Out })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: GSAP_EASE.power3Out })

    let cx = 0
    let cy = 0
    let halfW = 1
    let halfH = 1

    const onEnter = () => {
      const rect = el.getBoundingClientRect()
      cx = rect.left + rect.width / 2
      cy = rect.top + rect.height / 2
      halfW = Math.max(1, rect.width / 2)
      halfH = Math.max(1, rect.height / 2)
    }

    const onMove = (e: PointerEvent) => {
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / halfW))
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / halfH))
      xTo(nx * MAGNETIC_MAX_SHIFT)
      yTo(ny * MAGNETIC_MAX_SHIFT)
    }

    const onLeave = () => {
      xTo(0)
      yTo(0)
    }

    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)

    return () => {
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      gsap.set(el, { x: 0, y: 0 })
    }
  }, [ref, enabled])
}
