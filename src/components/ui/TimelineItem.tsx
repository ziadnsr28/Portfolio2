import React from 'react'
import { motion } from 'framer-motion'
import type { ExperienceItem } from '../../data/experience'
import { useLanguage } from '../../hooks/useLanguage'

interface TimelineItemProps {
  item: ExperienceItem
  index?: number
  isLast?: boolean
}

export const TimelineItem: React.FC<TimelineItemProps> = ({ item, index = 0 }) => {
  const { language } = useLanguage()
  const isPresent = item.period.en.toLowerCase() === 'present'

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: 'easeOut' }}
      className="relative grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-12 pb-12 sm:pb-16"
    >
      {/* Left Column: Date & Indicator */}
      <div className="md:col-span-3 flex items-start gap-3 relative z-10">
        <div className="mt-1 flex items-center justify-center">
          <span className={`w-2 h-2 ${isPresent ? 'bg-[#C8FF00] shadow-[0_0_8px_#C8FF00]' : 'bg-[#C8FF00]'}`} />
        </div>
        <span className={`font-mono-tech text-xs uppercase tracking-widest ${isPresent ? 'text-[#C8FF00] font-bold' : 'text-[var(--muted)]'}`}>
          {item.period[language]}
        </span>
      </div>

      {/* Right Column: Title & Description */}
      <div className="md:col-span-9 space-y-2">
        <h4 className="font-display-condensed text-3xl sm:text-4xl text-[var(--fg)] uppercase tracking-wide">
          {item.title[language]}
        </h4>
        <p className="font-mono-tech text-xs sm:text-sm text-[var(--muted)] leading-relaxed uppercase tracking-wider max-w-2xl">
          {item.description[language]}
        </p>
      </div>
    </motion.div>
  )
}
