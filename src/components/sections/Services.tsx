import React, { useEffect, useRef } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { KHAMSAT_URL } from '../../config/links'
import { DURATIONS, gsap, GSAP_EASE, isFinePointer, prefersReducedMotion, STAGGER } from '../../lib/motion'
import { useLineMaskReveal } from '../../lib/splitReveal'
import { useMagnetic } from '../../lib/magnetic'

const ServicesInner: React.FC = () => {
  const { language } = useLanguage()
  const isArabic = language === 'ar'

  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const spotlightRafRef = useRef<number>(0)
  const cardRectRef = useRef<{ target: HTMLDivElement; left: number; top: number } | null>(null)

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

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.v3-service-card', grid)
      const paragraphs = gsap.utils.toArray<HTMLElement>('.v3-service-desc', grid)

      if (reduce) {
        gsap.fromTo(
          cards,
          { opacity: 0 },
          {
            opacity: 1,
            duration: DURATIONS.micro,
            ease: GSAP_EASE.expoOut,
            scrollTrigger: { trigger: grid, start: 'top 84%', once: true },
          }
        )
        return
      }

      const tl = gsap.timeline({
        scrollTrigger: { trigger: grid, start: 'top 84%', once: true },
      })

      if (cards.length) {
        tl.fromTo(
          cards,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: DURATIONS.standard,
            ease: GSAP_EASE.expoOut,
            stagger: STAGGER.cards,
            clearProps: 'transform',
          },
          0
        )
      }

      if (paragraphs.length) {
        tl.fromTo(
          paragraphs,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: DURATIONS.standard,
            ease: GSAP_EASE.expoOut,
            stagger: STAGGER.cards,
            clearProps: 'transform',
          },
          0.12
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [language])

  const services = isArabic
    ? [
        {
          num: '01',
          title: 'صفحات هبوط عالية التحويل',
          desc: 'صفحات هبوط سريعة ومتجاوبة بتسلسل بصري واضح وتنفيذ دقيق للخطوط والمسافات.',
        },
        {
          num: '02',
          title: 'تطبيقات ويب بـ React',
          desc: 'تطبيقات تفاعلية متكاملة بـ React و TypeScript مع إدارة حالة نظيفة وربط سلس بالـ APIs.',
        },
        {
          num: '03',
          title: 'تحويل التصميم إلى كود',
          desc: 'تحويل ملفات Figma أو التصاميم الجاهزة إلى واجهات أمامية متطابقة 100% وسهلة التطوير.',
        },
      ]
    : [
        {
          num: '01',
          title: 'Landing pages',
          desc: 'Fast, responsive landing pages built with sharp typography, deliberate pacing, and clean structure.',
        },
        {
          num: '02',
          title: 'React web apps',
          desc: 'Scalable React and TypeScript applications with predictable state, API integration, and smooth UX.',
        },
        {
          num: '03',
          title: 'Design to code',
          desc: 'Pixel-accurate Figma or mockup handoffs translated into maintainable components ready for your team.',
        },
      ]

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="v3-contain-section py-20 sm:py-28 px-6 sm:px-10 border-b border-[var(--v3-line)]"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--v3-accent)] mb-4">
              {isArabic ? 'الخدمات' : 'Services'}
            </p>
            <h2
              ref={headingRef}
              id="services-heading"
              className={`uppercase text-[var(--v3-text)] tracking-tight leading-[0.95] ${
                isArabic ? 'font-arabic font-black leading-[1.15]' : 'font-display'
              }`}
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
            >
              {isArabic ? 'كيف أساعدك في مشروعك' : 'What I build for clients'}
            </h2>
          </div>

          <a
            ref={ctaRef}
            href={KHAMSAT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="v3-pill-btn v3-pill-btn-primary shrink-0 self-start sm:self-auto"
          >
            <span>{isArabic ? 'اطلب خدمة على خمسات' : 'Hire me on Khamsat'}</span>
            <span aria-hidden="true" className="rtl:inline-block rtl:-scale-x-100">
              ↗
            </span>
          </a>
        </div>

        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {services.map((srv) => (
            <div
              key={srv.num}
              onMouseEnter={handleSpotlightEnter}
              onMouseMove={handleSpotlightMove}
              className="v3-service-card v3-spotlight-card p-7 sm:p-8 flex flex-col justify-between min-h-[240px]"
            >
              <span aria-hidden="true" className="v3-service-topline" />
              <span className="text-xs font-bold tracking-[0.2em] text-[var(--v3-accent)]">
                {srv.num}
              </span>

              <div className="space-y-3 pt-8">
                <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--v3-text)]">
                  {srv.title}
                </h3>
                <p className="v3-service-desc text-sm sm:text-[15px] leading-relaxed text-[var(--v3-muted)]">
                  {srv.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export const Services = React.memo(ServicesInner)
export default Services
