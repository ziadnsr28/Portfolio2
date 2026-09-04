import React from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '../../hooks/useLanguage'

export const About: React.FC = () => {
  const { t, language } = useLanguage()

  const principles = [
    { num: '01', title: 'DETAIL OBSESSED', desc: 'PIXEL PRECISION' },
    { num: '02', title: 'SHIPS FAST', desc: 'CLEAN ARCHITECTURE' },
    { num: '03', title: 'ALWAYS LEARNING', desc: 'MODERN ECOSYSTEM' },
  ]

  const principlesAr = [
    { num: '01', title: 'دقة التفاصيل', desc: 'دقة متناهية' },
    { num: '02', title: 'سرعة الإنجاز', desc: 'هندسة نظيفة' },
    { num: '03', title: 'تعلم مستمر', desc: 'مواكبة دائمة' },
  ]

  const currentPrinciples = language === 'ar' ? principlesAr : principles

  return (
    <section id="about" className="border-b border-[var(--border)] py-16 sm:py-24 px-6 sm:px-10 overflow-hidden">
      {/* Section Header with Scroll Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex items-center justify-between font-mono-tech text-xs text-[var(--muted)] uppercase tracking-widest pb-10 sm:pb-14 border-b border-[var(--border)] mb-12 sm:mb-16"
      >
        <div className="flex items-center gap-3">
          <span className="text-[#C8FF00]">01 //</span>
          <span className="text-[var(--fg)]">{t.nav.about}</span>
        </div>
        <div className="tracking-wider text-[var(--muted)]">
          {language === 'ar' ? 'هندسة الواجهات // 2026' : 'MANIFESTO // 2026'}
        </div>
      </motion.div>

      {/* Main Editorial 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Massive Condensed Statement */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="lg:col-span-7"
        >
          <h2 className="font-display-condensed text-5xl sm:text-7xl lg:text-[5.5rem] leading-[0.88] uppercase text-[var(--fg)] tracking-tight">
            {language === 'ar' ? (
              <>
                بنيت من أجل <span className="text-[#C8FF00]">اللحظة</span> الفاصلة بين الفكرة والواجهة.
              </>
            ) : (
              <>
                BUILT FOR THE <br />
                <span className="text-[#C8FF00]">MOMENT</span> BETWEEN <br />
                IDEA AND INTERFACE.
              </>
            )}
          </h2>
        </motion.div>

        {/* Right: Narrative Paragraph & 3 Metadata Rows */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          className="lg:col-span-5 space-y-10"
        >
          <p className="font-mono-tech text-xs sm:text-sm text-[var(--muted)] leading-relaxed tracking-wider uppercase">
            {t.about.manifesto}
          </p>

          {/* Metadata Rows Staggered */}
          <div className="border-t border-[var(--border)] divide-y divide-[var(--border)]">
            {currentPrinciples.map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.15 + idx * 0.08, ease: 'easeOut' }}
                className="py-4 flex items-center justify-between font-mono-tech text-xs uppercase tracking-wider"
              >
                <div className="flex items-center gap-4">
                  <span className="text-[#C8FF00]">{item.num} //</span>
                  <span className="text-[var(--fg)] font-medium">{item.title}</span>
                </div>
                <span className="text-[var(--dim)] text-[11px]">{item.desc}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
