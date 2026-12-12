import React, { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { projects } from '../../data/projects'
import { DURATIONS, gsap, GSAP_EASE, isFinePointer, prefersReducedMotion, STAGGER } from '../../lib/motion'
import { useLineMaskReveal } from '../../lib/splitReveal'
import { useMagnetic } from '../../lib/magnetic'

function formatCairoTime(date: Date, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: 'Africa/Cairo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date)
  } catch {
    return '--:--:--'
  }
}

const CairoClock = React.memo(({ isArabic }: { isArabic: boolean }) => {
  const [now, setNow] = useState<Date>(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <div
      dir="ltr"
      className="font-display text-4xl sm:text-[2.65rem] leading-none text-[var(--v3-text)] tabular-nums tracking-tight"
    >
      {formatCairoTime(now, isArabic ? 'ar-EG' : 'en-GB')}
    </div>
  )
})
CairoClock.displayName = 'CairoClock'

const AboutInner: React.FC = () => {
  const { t, language } = useLanguage()
  const isArabic = language === 'ar'

  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const paraRef = useRef<HTMLParagraphElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const barRefs = useRef<(HTMLDivElement | null)[]>([])
  const spotlightRafRef = useRef<number>(0)
  const cardRectRef = useRef<{ target: HTMLDivElement; left: number; top: number } | null>(null)

  const targetCount = projects.length

  useLineMaskReveal(headingRef, [language])
  useMagnetic(ctaRef)

  const handleSpotlightEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFinePointer()) return
    const rect = e.currentTarget.getBoundingClientRect()
    cardRectRef.current = { target: e.currentTarget, left: rect.left, top: rect.top }
  }

  const handleSpotlightMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFinePointer()) return
    const el = e.currentTarget
    if (!cardRectRef.current || cardRectRef.current.target !== el) {
      const rect = el.getBoundingClientRect()
      cardRectRef.current = { target: el, left: rect.left, top: rect.top }
    }
    const { left, top } = cardRectRef.current
    const mx = e.clientX - left
    const my = e.clientY - top
    if (spotlightRafRef.current) return
    spotlightRafRef.current = requestAnimationFrame(() => {
      spotlightRafRef.current = 0
      el.style.setProperty('--mx', `${mx}px`)
      el.style.setProperty('--my', `${my}px`)
    })
  }

  useEffect(() => {
    return () => {
      if (spotlightRafRef.current) cancelAnimationFrame(spotlightRafRef.current)
    }
  }, [])

  // Bento clip-path stagger + paragraph rise + ref-based GSAP count-up + GSAP progress bars
  useEffect(() => {
    const grid = gridRef.current
    const para = paraRef.current
    const countEl = countRef.current
    if (!grid) return

    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.v3-about-card', grid)
      const bars = barRefs.current.filter(Boolean) as HTMLDivElement[]

      if (reduce) {
        if (countEl) countEl.textContent = String(targetCount).padStart(2, '0')
        bars.forEach((bar) => {
          const pct = Number(bar.dataset.percent ?? 0)
          gsap.set(bar, { scaleX: pct / 100 })
        })
        if (para) {
          gsap.fromTo(
            para,
            { opacity: 0 },
            {
              opacity: 1,
              duration: DURATIONS.micro,
              ease: GSAP_EASE.expoOut,
              scrollTrigger: { trigger: para, start: 'top 88%', once: true },
            }
          )
        }
        return
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: grid,
          start: 'top 84%',
          once: true,
        },
      })

      if (para) {
        tl.fromTo(
          para,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: DURATIONS.standard,
            ease: GSAP_EASE.expoOut,
            clearProps: 'transform',
          },
          0
        )
      }

      if (cards.length) {
        gsap.set(cards, {
          clipPath: 'inset(100% 0 0 0)',
          y: 22,
        })
        tl.to(
          cards,
          {
            clipPath: 'inset(0% 0 0 0)',
            y: 0,
            duration: 1,
            ease: GSAP_EASE.expoOut,
            stagger: STAGGER.cards,
            clearProps: 'transform,clipPath',
          },
          0
        )
      }

      if (countEl) {
        const counterObj = { val: 0 }
        let prev = -1
        tl.to(
          counterObj,
          {
            val: targetCount,
            duration: 1.6,
            ease: GSAP_EASE.power2Out,
            onUpdate: () => {
              const rounded = Math.round(counterObj.val)
              if (rounded !== prev) {
                prev = rounded
                countEl.textContent = String(rounded).padStart(2, '0')
              }
            },
          },
          0
        )
      }

      if (bars.length) {
        tl.fromTo(
          bars,
          { scaleX: 0 },
          {
            scaleX: (_i, target: HTMLDivElement) => Number(target.dataset.percent ?? 0) / 100,
            duration: 1.4,
            ease: GSAP_EASE.expoOut,
          },
          0
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [targetCount, language])

  const learningItems = [
    { label: 'Next.js & SSR', percent: 70 },
    { label: 'Redux Toolkit', percent: 55 },
  ]

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="v3-contain-section py-20 sm:py-28 px-6 sm:px-10 border-b border-[var(--v3-line)]"
    >
      <div className="max-w-[1280px] mx-auto">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--v3-accent)] mb-5">
          {t.nav.about}
        </p>

        <h2
          ref={headingRef}
          id="about-heading"
          className={`uppercase text-[var(--v3-text)] tracking-tight leading-[0.95] max-w-4xl mb-12 sm:mb-16 ${
            isArabic ? 'font-arabic font-black leading-[1.15]' : 'font-display'
          }`}
          style={{ fontSize: 'clamp(2.5rem, 5.8vw, 4.75rem)' }}
        >
          {isArabic
            ? 'بنيت من أجل اللحظة الفاصلة بين الفكرة والواجهة.'
            : 'Built for the moment between idea and interface.'}
        </h2>

        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[190px] gap-4 sm:gap-5"
        >
          {/* Card 1: Who I am (2x2) */}
          <div
            onMouseEnter={handleSpotlightEnter}
            onMouseMove={handleSpotlightMove}
            className="v3-about-card v3-spotlight-card md:col-span-2 lg:col-span-2 lg:row-span-2 p-7 sm:p-9 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--v3-accent)]">
                {isArabic ? 'من أنا' : 'Who I am'}
              </span>
              <p
                ref={paraRef}
                className="text-lg sm:text-xl leading-relaxed text-[var(--v3-text)] font-medium max-w-xl"
              >
                {t.about.manifesto}
              </p>
            </div>

            <div>
              <a
                ref={ctaRef}
                href="#contact"
                className="v3-pill-btn v3-pill-btn-primary"
              >
                <span>{isArabic ? 'لنعمل معاً' : "Let's work together"}</span>
              </a>
            </div>
          </div>

          {/* Card 2: Projects shipped (1x1) */}
          <div
            onMouseEnter={handleSpotlightEnter}
            onMouseMove={handleSpotlightMove}
            className="v3-about-card v3-spotlight-card p-6 sm:p-7 flex flex-col justify-between min-h-[170px] lg:min-h-0"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--v3-muted)]">
              {isArabic ? 'مشاريع منجزة' : 'Projects shipped'}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span
                ref={countRef}
                className="font-display text-5xl sm:text-6xl leading-none text-[var(--v3-accent)] tabular-nums"
              >
                00
              </span>
              <span className="font-display text-3xl text-[var(--v3-text)]">+</span>
            </div>
          </div>

          {/* Card 3: Live Cairo time (1x1) */}
          <div
            onMouseEnter={handleSpotlightEnter}
            onMouseMove={handleSpotlightMove}
            className="v3-about-card v3-spotlight-card p-6 sm:p-7 flex flex-col justify-between min-h-[170px] lg:min-h-0"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--v3-muted)]">
                {isArabic ? 'توقيت القاهرة' : 'Cairo time'}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--v3-accent)]">
                EET
              </span>
            </div>
            <CairoClock isArabic={isArabic} />
          </div>

          {/* Card 4: Currently learning (2x1) */}
          <div
            onMouseEnter={handleSpotlightEnter}
            onMouseMove={handleSpotlightMove}
            className="v3-about-card v3-spotlight-card md:col-span-2 lg:col-span-2 p-6 sm:p-7 flex flex-col justify-between gap-4"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--v3-muted)]">
              {isArabic ? 'أتعلم حالياً' : 'Currently learning'}
            </span>

            <div className="space-y-3.5">
              {learningItems.map((item, i) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--v3-text)]">
                    <span>{item.label}</span>
                    <span className="text-[var(--v3-accent)] tabular-nums">
                      {item.percent}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[var(--v3-line)] v3-rounded-bar overflow-hidden">
                    <div
                      ref={(el) => {
                        barRefs.current[i] = el
                      }}
                      data-percent={item.percent}
                      className="h-full bg-[var(--v3-accent)] v3-rounded-bar origin-left"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export const About = React.memo(AboutInner)
export default About
