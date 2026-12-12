import React, { useEffect, useRef } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { gsap, isFinePointer, prefersReducedMotion } from '../../lib/motion'

interface StatementWord {
  text: string
  accent?: boolean
}

const EN_WORDS: StatementWord[] = [
  { text: 'I' },
  { text: 'design' },
  { text: 'and' },
  { text: 'build' },
  { text: 'interfaces' },
  { text: 'that' },
  { text: 'feel' },
  { text: 'fast,', accent: true },
  { text: 'look' },
  { text: 'precise,', accent: true },
  { text: 'and' },
  { text: 'stay' },
  { text: 'easy' },
  { text: 'to' },
  { text: 'maintain.', accent: true },
]

const AR_WORDS: StatementWord[] = [
  { text: 'أصمّم' },
  { text: 'وأبني' },
  { text: 'واجهات' },
  { text: 'تبدو' },
  { text: 'سريعة،', accent: true },
  { text: 'دقيقة' },
  { text: 'التفاصيل،', accent: true },
  { text: 'وسهلة' },
  { text: 'الصيانة', accent: true },
  { text: 'والتطوير.' },
]

export const Statement = React.memo(function Statement() {
  const { language } = useLanguage()
  const isArabic = language === 'ar'
  const words = isArabic ? AR_WORDS : EN_WORDS

  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const reduce = prefersReducedMotion()
    const desktopPin = isFinePointer()
    const ctx = gsap.context(() => {
      const wordEls = gsap.utils.toArray<HTMLElement>('.v3-statement-word', section)
      if (!wordEls.length) return

      if (reduce) {
        gsap.set(wordEls, { opacity: 1 })
        return
      }

      gsap.set(wordEls, { opacity: 0.15 })

      gsap.to(wordEls, {
        opacity: 1,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: desktopPin ? 'top top' : 'top 80%',
          end: () => (desktopPin ? '+=130%' : 'bottom 35%'),
          pin: desktopPin,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [language])

  return (
    <section
      ref={sectionRef}
      id="statement"
      aria-label={isArabic ? 'بيان التصميم والتطوير' : 'Engineering statement'}
      className="min-h-[82svh] flex items-center px-6 sm:px-10 py-20 sm:py-28 border-b border-[var(--v3-line)]"
    >
      <div className="max-w-[1280px] mx-auto w-full">
        <p
          className={`uppercase tracking-tight leading-[1.02] ${
            isArabic
              ? 'font-arabic font-black leading-[1.28]'
              : 'font-display'
          }`}
          style={{ fontSize: 'clamp(2.25rem, 6vw, 5.4rem)' }}
        >
          {words.map((word, i) => (
            <span
              key={`${language}-${i}-${word.text}`}
              className={`v3-statement-word inline-block me-[0.26em] ${
                word.accent ? 'text-[var(--v3-accent)]' : 'text-[var(--v3-text)]'
              }`}
            >
              {word.text}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
})

export default Statement
