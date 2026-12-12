import React, { useEffect, useRef } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { gsap, prefersReducedMotion } from '../../lib/motion'

export const ScrollProgress: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null)
  const { isRTL } = useLanguage()

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    if (prefersReducedMotion()) {
      gsap.set(bar, { scaleX: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      )
    })

    return () => ctx.revert()
  }, [])

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[3px] z-[160] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full bg-[var(--v3-accent,var(--accent))]"
        style={{
          transform: 'scaleX(0)',
          transformOrigin: isRTL ? 'right' : 'left',
        }}
      />
    </div>
  )
}

export default ScrollProgress
