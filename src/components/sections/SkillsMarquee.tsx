import React, { useEffect, useRef } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { gsap, isFinePointer, prefersReducedMotion } from '../../lib/motion'

type Tone = 'solid' | 'outlined' | 'blue'

interface Row1Item {
  label: string
  tone: Tone
}

const ROW_1: Row1Item[] = [
  { label: 'React', tone: 'solid' },
  { label: 'TypeScript', tone: 'outlined' },
  { label: 'Next.js', tone: 'blue' },
  { label: 'Tailwind', tone: 'solid' },
  { label: 'Redux Toolkit', tone: 'outlined' },
]

const FourPointStar: React.FC = () => (
  <svg
    aria-hidden="true"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="var(--v3-accent)"
    className="shrink-0 w-4 h-4 md:w-5 md:h-5"
  >
    <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
  </svg>
)

const BrandIcon: React.FC<{ name: string }> = ({ name }) => {
  const cls = 'w-4 h-4 shrink-0 text-current transition-colors duration-150'
  switch (name) {
    case 'JavaScript':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M3 3h18v18H3V3zm11.2 14.2c.4.8 1.2 1.3 2.5 1.3 1.4 0 2.4-.7 2.4-2 0-1.1-.6-1.7-2-2.2l-.7-.3c-.6-.2-.9-.4-.9-.8 0-.3.3-.6.7-.6.4 0 .7.2.9.6l1.3-.8c-.5-.9-1.2-1.3-2.2-1.3-1.4 0-2.3.8-2.3 2 0 1.2.7 1.7 2 2.2l.7.3c.6.3.9.5.9.9 0 .4-.4.7-1 .7-.6 0-1-.3-1.3-.9l-1.3.9zM8.3 16.5c0 .7-.3 1-.9 1-.5 0-.8-.3-1-.7l-1.3.8c.4.8 1.2 1.4 2.4 1.4 1.6 0 2.5-.8 2.5-2.4V11H8.3v5.5z" />
        </svg>
      )
    case 'REST APIs':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M8 9l-3 3 3 3" />
          <path d="M16 9l3 3-3 3" />
          <path d="M14 5l-4 14" />
        </svg>
      )
    case 'Git':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M21.62 11.11l-8.73-8.73a1.3 1.3 0 0 0-1.84 0L9.2 4.23l2.31 2.31a1.54 1.54 0 0 1 1.95 1.97l2.23 2.23a1.54 1.54 0 1 1-.92.9l-2.08-2.08v5.48a1.55 1.55 0 1 1-1.27-.04V9.46a1.55 1.55 0 0 1-.84-2.03L8.3 5.13l-5.92 5.92a1.3 1.3 0 0 0 0 1.84l8.73 8.73a1.3 1.3 0 0 0 1.84 0l8.67-8.67a1.3 1.3 0 0 0 0-1.84z" />
        </svg>
      )
    case 'Tailwind':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z" />
        </svg>
      )
    case 'Framer Motion':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M4 2h16v7h-8L4 2zm0 7h8l8 7H4V9zm0 7h8v6l-8-6z" />
        </svg>
      )
    case 'Vite':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M21 5L12 21 3 5l9 3 9-3z" />
          <path d="M12 8l-2 5h4l-2 4" />
        </svg>
      )
    case 'Figma':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls} aria-hidden="true">
          <path d="M9 3h3v6H9a3 3 0 1 1 0-6zM12 3h3a3 3 0 1 1 0 6h-3V3zM12 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0zM9 9h3v6H9a3 3 0 1 1 0-6zM9 15h3v3a3 3 0 1 1-3-3z" />
        </svg>
      )
    default:
      return null
  }
}

const ROW_2_CHIPS = [
  'JavaScript',
  'REST APIs',
  'Git',
  'Tailwind',
  'Framer Motion',
  'Vite',
  'Figma',
]

function toneClass(tone: Tone): string {
  if (tone === 'blue') return 'text-[var(--v3-accent)]'
  if (tone === 'outlined') return 'v3-outlined-word'
  return 'text-[var(--v3-text)]'
}

const REPEATED_ROW_1 = [...ROW_1, ...ROW_1, ...ROW_1, ...ROW_1]
const REPEATED_ROW_2 = [...ROW_2_CHIPS, ...ROW_2_CHIPS, ...ROW_2_CHIPS, ...ROW_2_CHIPS]

const SkillsMarqueeInner: React.FC = () => {
  const { language } = useLanguage()
  const isArabic = language === 'ar'

  const sectionRef = useRef<HTMLElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const row1Ref = useRef<HTMLDivElement>(null)
  const row2Ref = useRef<HTMLDivElement>(null)
  const hoveredRef = useRef(false)
  const visibleRef = useRef(true)
  const tl1Ref = useRef<gsap.core.Tween | null>(null)
  const tl2Ref = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    const section = sectionRef.current
    const wrap = wrapRef.current
    const row1 = row1Ref.current
    const row2 = row2Ref.current
    if (!section || !wrap || !row1 || !row2) return
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const tl1 = gsap.fromTo(
        row1,
        { xPercent: 0 },
        { xPercent: -50, duration: 36, ease: 'none', repeat: -1 }
      )
      const tl2 = gsap.fromTo(
        row2,
        { xPercent: -50 },
        { xPercent: 0, duration: 34, ease: 'none', repeat: -1 }
      )

      tl1Ref.current = tl1
      tl2Ref.current = tl2

      // Pause marquee cleanly whenever off-screen so idle sections consume 0ms GPU/CPU
      const io = new IntersectionObserver(
        (entries) => {
          const isVis = entries[0]?.isIntersecting ?? false
          visibleRef.current = isVis
          if (isVis) {
            tl1.play()
            tl2.play()
          } else {
            tl1.pause()
            tl2.pause()
          }
        },
        { rootMargin: '180px' }
      )
      io.observe(section)

      return () => {
        io.disconnect()
      }
    }, sectionRef)

    return () => {
      tl1Ref.current = null
      tl2Ref.current = null
      ctx.revert()
    }
  }, [])

  const handleMouseEnter = () => {
    if (!isFinePointer()) return
    hoveredRef.current = true
    const tracks = [tl1Ref.current, tl2Ref.current].filter(Boolean) as gsap.core.Tween[]
    if (!tracks.length) return
    gsap.to(tracks, { timeScale: 0, duration: 0.45, ease: 'expo.out', overwrite: true })
  }

  const handleMouseLeave = () => {
    hoveredRef.current = false
    const tracks = [tl1Ref.current, tl2Ref.current].filter(Boolean) as gsap.core.Tween[]
    if (!tracks.length) return
    gsap.to(tracks, { timeScale: 1, duration: 0.55, ease: 'expo.out', overwrite: true })
  }

  return (
    <section
      ref={sectionRef}
      id="skills"
      aria-label={isArabic ? 'المهارات التقنية' : 'Technical Skills'}
      className="v3-contain-section py-16 sm:py-24 border-b border-[var(--v3-line)] overflow-hidden select-none"
    >
      <div className="max-w-[1280px] mx-auto px-6 sm:px-10 mb-8 sm:mb-10 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--v3-accent)]">
          {isArabic ? 'المهارات والأدوات' : 'Core Stack'}
        </span>
        <span className="text-xs text-[var(--v3-muted)]">
          {isArabic ? 'تقنيات الواجهات الأمامية الحديثة' : 'Modern front-end engineering'}
        </span>
      </div>

      <div
        ref={wrapRef}
        dir="ltr"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="v3-marquee-wrap relative space-y-6 sm:space-y-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[8%] z-10"
          style={{ background: 'linear-gradient(to right, var(--v3-bg), transparent)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[8%] z-10"
          style={{ background: 'linear-gradient(to left, var(--v3-bg), transparent)' }}
        />
        <div className="overflow-hidden py-1">
          <div ref={row1Ref} className="v3-marquee-track items-center">
            {REPEATED_ROW_1.map((item, idx) => (
              <span
                key={`r1-${item.label}-${idx}`}
                className="inline-flex items-center gap-6 md:gap-9 px-3 md:px-4"
              >
                <span
                  className={`font-display uppercase tracking-tight leading-[0.95] text-[14vw] md:text-[7vw] ${toneClass(
                    item.tone
                  )}`}
                >
                  {item.label}
                </span>
                <FourPointStar />
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-hidden py-1">
          <div ref={row2Ref} className="v3-marquee-track items-center">
            {REPEATED_ROW_2.map((name, idx) => (
              <span key={`r2-${name}-${idx}`} className="px-2.5">
                <span className="v3-skill-chip">
                  <BrandIcon name={name} />
                  <span>{name}</span>
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export const SkillsMarquee = React.memo(SkillsMarqueeInner)
export default SkillsMarquee
