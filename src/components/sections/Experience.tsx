import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { experiences } from '../../data/experience'
import { TimelineItem } from '../ui/TimelineItem'
import { useLanguage } from '../../hooks/useLanguage'

export const Experience: React.FC = () => {
  const { t, language } = useLanguage()
  const timelineRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  })

  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <section id="experience" className="border-b border-[var(--border)] py-16 sm:py-24 px-6 sm:px-10 overflow-hidden">
      {/* Section Header with Scroll Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex items-center justify-between font-mono-tech text-xs text-[var(--muted)] uppercase tracking-widest pb-12 sm:pb-16 border-b border-[var(--border)] mb-12 sm:mb-16"
      >
        <div className="flex items-center gap-3">
          <span className="text-[#C8FF00]">04 //</span>
          <span className="text-[var(--fg)]">{t.experience.heading}</span>
        </div>
        <div className="tracking-wider text-[var(--muted)]">
          {language === 'ar' ? 'المسار الزمني // 2026' : 'TIMELINE // 2026'}
        </div>
      </motion.div>

      {/* Editorial Timeline Container */}
      <div ref={timelineRef} className="relative max-w-4xl space-y-2">
        {/* Background Track Line: dim/muted for entire length */}
        <div className="absolute left-[3px] rtl:right-[3px] top-2 bottom-6 w-[2px] bg-[var(--timeline-track)]" />

        {/* Scroll-Linked Progress Overlay Line: progressively lights up in #C8FF00 */}
        <motion.div
          style={{ scaleY, transformOrigin: 'top' }}
          className="absolute left-[3px] rtl:right-[3px] top-2 bottom-6 w-[2px] bg-[#C8FF00] shadow-[0_0_10px_rgba(200,255,0,0.6)] z-0"
        />

        {experiences.map((item, index) => (
          <TimelineItem
            key={item.id}
            item={item}
            index={index}
            isLast={index === experiences.length - 1}
          />
        ))}
      </div>
    </section>
  )
}
