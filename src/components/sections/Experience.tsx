import React, { useEffect, useRef } from 'react'
import { experiences } from '../../data/experience'
import { TimelineItem } from '../ui/TimelineItem'
import { useLanguage } from '../../hooks/useLanguage'
import { gsap, prefersReducedMotion } from '../../lib/motion'
import { useLineMaskReveal } from '../../lib/splitReveal'

export const Experience = React.memo(function Experience() {
  const { t, language } = useLanguage()
  const isArabic = language === 'ar'
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useLineMaskReveal(headingRef, [language])

  useEffect(() => {
    const timeline = timelineRef.current
    const line = lineRef.current
    if (!timeline || !line) return

    if (prefersReducedMotion()) {
      gsap.set(line, { scaleY: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 75%',
            end: 'bottom 65%',
            scrub: true,
          },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="experience"
      aria-labelledby="experience-heading"
      className="v3-contain-section py-20 sm:py-28 px-6 sm:px-10 border-b border-[var(--v3-line)]"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="mb-12 sm:mb-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--v3-accent)] mb-4">
            {t.nav.experience}
          </p>
          <h2
            ref={headingRef}
            id="experience-heading"
            className={`uppercase text-[var(--v3-text)] tracking-tight leading-[0.95] ${
              isArabic ? 'font-arabic font-black leading-[1.15]' : 'font-display'
            }`}
            style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
          >
            {t.experience.heading}
          </h2>
        </div>

        <div ref={timelineRef} className="relative max-w-4xl">
          {/* Background track line */}
          <div className="absolute left-[3px] rtl:left-auto rtl:right-[3px] top-2 bottom-6 w-[2px] bg-[var(--v3-line)]" />

          {/* Scrubbed GSAP blue progress line */}
          <div
            ref={lineRef}
            style={{ transformOrigin: 'top center', transform: 'scaleY(0)' }}
            className="absolute left-[3px] rtl:left-auto rtl:right-[3px] top-2 bottom-6 w-[2px] bg-[var(--v3-accent)] z-0"
          />

          <div className="space-y-2">
            {experiences.map((item, index) => (
              <TimelineItem
                key={item.id}
                item={item}
                index={index}
                isLast={index === experiences.length - 1}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
})

export default Experience
