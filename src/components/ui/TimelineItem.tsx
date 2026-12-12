import React, { useEffect, useRef } from 'react'
import type { ExperienceItem } from '../../data/experience'
import { useLanguage } from '../../hooks/useLanguage'
import { DURATIONS, gsap, GSAP_EASE, prefersReducedMotion } from '../../lib/motion'

interface TimelineItemProps {
  item: ExperienceItem
  index?: number
  isLast?: boolean
}

export const TimelineItem: React.FC<TimelineItemProps> = React.memo(function TimelineItem({ item }) {
  const { language } = useLanguage()
  const isNow = item.period.en.toUpperCase() === 'NOW'

  const rowRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const row = rowRef.current
    const dot = dotRef.current
    const title = titleRef.current
    const desc = descRef.current
    if (!row) return

    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      if (reduce) {
        if (dot) gsap.set(dot, { scale: 1 })
        gsap.fromTo(
          [title, desc].filter(Boolean),
          { opacity: 0 },
          {
            opacity: 1,
            duration: DURATIONS.micro,
            ease: GSAP_EASE.expoOut,
            scrollTrigger: { trigger: row, start: 'top 78%', once: true },
          }
        )
        return
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: row,
          start: 'top 76%',
          once: true,
        },
      })

      if (dot) {
        tl.fromTo(
          dot,
          { scale: 0 },
          { scale: 1, duration: 0.5, ease: GSAP_EASE.expoOut, clearProps: 'transform' },
          0
        )
      }

      if (title) {
        tl.fromTo(
          title,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: DURATIONS.standard, ease: GSAP_EASE.expoOut, clearProps: 'transform' },
          0
        )
      }

      if (desc) {
        tl.fromTo(
          desc,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: DURATIONS.standard, ease: GSAP_EASE.expoOut, clearProps: 'transform' },
          0.08
        )
      }
    }, rowRef)

    return () => ctx.revert()
  }, [language])

  return (
    <div
      ref={rowRef}
      className="relative grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-10 pb-12 sm:pb-14 ps-7 md:ps-8"
    >
      <span
        ref={dotRef}
        aria-hidden="true"
        className={`absolute left-0 rtl:left-auto rtl:right-0 top-1.5 w-2 h-2 v3-rounded-dot z-10 ${
          isNow ? 'bg-[var(--v3-accent)]' : 'bg-[var(--v3-line)] border border-[var(--v3-accent)]'
        }`}
      />

      <div className="md:col-span-3">
        <span
          className={`text-xs font-bold uppercase tracking-[0.2em] ${
            isNow ? 'text-[var(--v3-accent)]' : 'text-[var(--v3-muted)]'
          }`}
        >
          {item.period[language]}
        </span>
      </div>

      <div className="md:col-span-9 space-y-2.5">
        <h3
          ref={titleRef}
          className="text-2xl sm:text-3xl font-extrabold text-[var(--v3-text)] tracking-tight"
        >
          {item.title[language]}
        </h3>
        <p
          ref={descRef}
          className="text-sm sm:text-base text-[var(--v3-muted)] leading-relaxed max-w-2xl"
        >
          {item.description[language]}
        </p>
      </div>
    </div>
  )
})
