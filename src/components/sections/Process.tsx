import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '../../hooks/useLanguage'
import { expoOut, gsap, prefersReducedMotion, ScrollTrigger } from '../../lib/motion'
import { useLineMaskReveal } from '../../lib/splitReveal'

interface ProcessStep {
  num: string
  title: string
  line1: string
  line2: string
}

export const Process = React.memo(function Process() {
  const { language } = useLanguage()
  const isArabic = language === 'ar'

  const [activeIndex, setActiveIndex] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(() => prefersReducedMotion())
  const pinSectionRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const progressLineRef = useRef<HTMLDivElement>(null)

  useLineMaskReveal(headingRef, [language])

  const steps: ProcessStep[] = isArabic
    ? [
        {
          num: '01',
          title: 'تحديد النطاق',
          line1: 'أراجع متطلبات المشروع، أهداف المستخدمين، وهيكل الصفحات قبل كتابة أي كود.',
          line2: 'تحصل على جدول زمني واضح ونطاق تسليمات محدد خلال 24 ساعة.',
        },
        {
          num: '02',
          title: 'التصميم والهيكلة',
          line1: 'أحوّل المحتوى أو ملف Figma إلى شبكة واضحة وتسلسل خطوط وحالات تفاعل دقيقة.',
          line2: 'تستلم رابط معاينة أولي ويشمل الاتفاق جولتين من التعديلات على التصميم.',
        },
        {
          num: '03',
          title: 'البناء والبرمجة',
          line1: 'أطوّر الواجهة بـ React و TypeScript وكود منظم سريع الاستجابة على كل الشاشات.',
          line2: 'تتابع التقدم عبر روابط معاينة مرحلية مع جولتين للتحسين والمراجعة.',
        },
        {
          num: '04',
          title: 'الاختبار والإطلاق',
          line1: 'أجري اختبارات التوافق بين المتصفحات وضبط سرعة الأداء والصور ثم الرفع للإنتاج.',
          line2: 'تستلم الكود كاملاً عبر المستودع مع توثيق مبسط ودعم فني لمدة أسبوعين بعد الإطلاق.',
        },
      ]
    : [
        {
          num: '01',
          title: 'Brief',
          line1: 'You send your goals, references, and content structure; I scope pages and edge cases first.',
          line2: 'You receive a clear schedule, fixed milestones, and technical breakdown within 24 hours.',
        },
        {
          num: '02',
          title: 'Design',
          line1: 'I map the layout grid, type scale, and interactive states from your Figma file or wireframe.',
          line2: 'Includes two dedicated revision rounds on layout and visual hierarchy before full build.',
        },
        {
          num: '03',
          title: 'Build',
          line1: 'I build clean React and TypeScript components with semantic HTML and 60fps motion.',
          line2: 'You test live staging URLs at every milestone with two refinement rounds included.',
        },
        {
          num: '04',
          title: 'Launch',
          line1: 'I complete cross-browser QA, asset optimization, Lighthouse tuning, and production deploy.',
          line2: 'You get full repository handoff, concise docs, and two weeks of post-launch support.',
        },
      ]

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMqChange = () => setReduceMotion(mq.matches)
    mq.addEventListener('change', onMqChange)

    if (reduceMotion) {
      return () => mq.removeEventListener('change', onMqChange)
    }

    const pinEl = pinSectionRef.current
    if (!pinEl) {
      return () => mq.removeEventListener('change', onMqChange)
    }

    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      ScrollTrigger.create({
        trigger: pinEl,
        start: 'top top',
        end: () => `+=${window.innerHeight * 3}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress
          if (progressLineRef.current) {
            progressLineRef.current.style.transform = `scaleX(${p})`
          }
          const idx = Math.min(steps.length - 1, Math.floor(p * steps.length))
          setActiveIndex((prev) => (prev === idx ? prev : idx))
        },
      })
    })

    return () => {
      mq.removeEventListener('change', onMqChange)
      mm.revert()
    }
  }, [steps.length, language, reduceMotion])

  const activeStep = steps[activeIndex] ?? steps[0]

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="border-b border-[var(--v3-line)]"
    >
      {/* Mobile & Reduced Motion Simple Vertical List */}
      <div className={`${reduceMotion ? 'block' : 'md:hidden'} py-20 px-6`}>
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--v3-accent)] mb-4">
              {isArabic ? 'آلية العمل' : 'Process'}
            </p>
            <h2
              id="process-heading-mobile"
              className={`uppercase text-[var(--v3-text)] tracking-tight leading-[0.95] ${
                isArabic ? 'font-arabic font-black leading-[1.15]' : 'font-display'
              }`}
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
            >
              {isArabic ? 'من الفكرة إلى الإطلاق' : 'How a project ships'}
            </h2>
          </div>

          <div className="space-y-4">
            {steps.map((step) => (
              <div
                key={step.num}
                className="p-6 bg-[var(--v3-card)] border border-[var(--v3-line)] v3-rounded-card space-y-3"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-4xl leading-none text-[var(--v3-accent)]">
                    {step.num}
                  </span>
                  <h3 className="text-xl font-extrabold text-[var(--v3-text)]">
                    {step.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-[var(--v3-text)]">
                  {step.line1}
                </p>
                <p className="text-sm leading-relaxed text-[var(--v3-muted)]">
                  {step.line2}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Pinned Process Sequence (~300vh) */}
      {!reduceMotion && (
        <div
          ref={pinSectionRef}
          className="hidden md:flex min-h-[100svh] flex-col justify-center px-10 py-20"
        >
          <div className="max-w-[1280px] mx-auto w-full space-y-12">
            {/* Header & Thin Progress Line */}
            <div className="space-y-6">
              <div className="flex items-end justify-between gap-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--v3-accent)] mb-4">
                    {isArabic ? 'آلية العمل' : 'Process'}
                  </p>
                  <h2
                    ref={headingRef}
                    id="process-heading"
                    className={`uppercase text-[var(--v3-text)] tracking-tight leading-[0.95] ${
                      isArabic ? 'font-arabic font-black leading-[1.15]' : 'font-display'
                    }`}
                    style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
                  >
                    {isArabic ? 'من الفكرة إلى الإطلاق' : 'How a project ships'}
                  </h2>
                </div>

                <div className="flex items-center gap-6 text-xs font-bold uppercase tracking-[0.18em] text-[var(--v3-muted)] tabular-nums">
                  {steps.map((s, i) => (
                    <span
                      key={s.num}
                      className={i === activeIndex ? 'text-[var(--v3-accent)]' : ''}
                    >
                      {s.num}
                    </span>
                  ))}
                </div>
              </div>

              {/* Thin Scroll Progress Track */}
              <div className="h-[1px] w-full bg-[var(--v3-line)] overflow-hidden">
                <div
                  ref={progressLineRef}
                  className="h-full w-full bg-[var(--v3-accent)] origin-left rtl:origin-right will-change-transform"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
            </div>

            {/* Pinned 12-Column Stage */}
            <div className="grid grid-cols-12 gap-10 items-center min-h-[260px]">
              {/* Left: Large Display Step Number */}
              <div className="col-span-4">
                <div className="overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeStep.num}
                      initial={{ clipPath: 'inset(100% 0 0 0)', y: 24 }}
                      animate={{ clipPath: 'inset(0% 0 0 0)', y: 0 }}
                      exit={{ clipPath: 'inset(0 0 100% 0)', y: -24 }}
                      transition={{ duration: 0.42, ease: expoOut }}
                      className="block font-display leading-[0.82] text-[var(--v3-accent)] select-none will-change-[transform,clip-path]"
                      style={{ fontSize: 'clamp(6.5rem, 12vw, 11rem)' }}
                    >
                      {activeStep.num}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              {/* Right: Step Title + Two Concrete Lines */}
              <div className="col-span-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep.num}
                    initial={{ clipPath: 'inset(100% 0 0 0)', y: 28, opacity: 0 }}
                    animate={{ clipPath: 'inset(0% 0 0 0)', y: 0, opacity: 1 }}
                    exit={{ clipPath: 'inset(0 0 100% 0)', y: -28, opacity: 0 }}
                    transition={{ duration: 0.45, ease: expoOut }}
                    className="space-y-4 max-w-2xl will-change-[transform,opacity,clip-path]"
                  >
                    <h3
                      className={`text-4xl lg:text-5xl text-[var(--v3-text)] tracking-tight ${
                        isArabic ? 'font-arabic font-black' : 'font-display uppercase'
                      }`}
                    >
                      {activeStep.title}
                    </h3>
                    <p className="text-lg lg:text-xl leading-relaxed text-[var(--v3-text)] font-medium">
                      {activeStep.line1}
                    </p>
                    <p className="text-base lg:text-lg leading-relaxed text-[var(--v3-muted)]">
                      {activeStep.line2}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
})

export default Process
