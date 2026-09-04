import React from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '../../hooks/useLanguage'

export const TechStack: React.FC = () => {
  const { t, language } = useLanguage()

  const skills = [
    { name: 'REACT', color: 'text-[#C8FF00] hover:opacity-85', size: 'text-5xl sm:text-7xl lg:text-8xl' },
    { name: 'JAVASCRIPT', color: 'text-[var(--fg)] hover:text-[#C8FF00]', size: 'text-4xl sm:text-6xl lg:text-7xl' },
    { name: 'TYPESCRIPT', color: 'text-[var(--muted)] hover:text-[var(--fg)]', size: 'text-4xl sm:text-6xl lg:text-7xl' },
    { name: 'TAILWIND CSS', color: 'text-[var(--fg)] hover:text-[#C8FF00]', size: 'text-5xl sm:text-7xl lg:text-8xl' },
    { name: 'HTML5', color: 'text-[var(--muted)] hover:text-[var(--fg)]', size: 'text-3xl sm:text-5xl lg:text-6xl' },
    { name: 'CSS3', color: 'text-[var(--dim)] hover:text-[var(--fg)]', size: 'text-3xl sm:text-5xl lg:text-6xl' },
    { name: 'RESPONSIVE DESIGN', color: 'text-[var(--fg)] hover:text-[#C8FF00]', size: 'text-4xl sm:text-6xl lg:text-7xl' },
    { name: 'BOOTSTRAP', color: 'text-[var(--muted)] hover:text-[var(--fg)]', size: 'text-3xl sm:text-5xl lg:text-6xl' },
    { name: 'REST APIS', color: 'text-[var(--fg)] hover:text-[#C8FF00]', size: 'text-4xl sm:text-6xl lg:text-7xl' },
    { name: 'GIT & GITHUB', color: 'text-[#C8FF00] hover:opacity-85', size: 'text-4xl sm:text-6xl lg:text-7xl' },
  ]

  return (
    <section id="skills" className="border-b border-[var(--border)] py-16 sm:py-24 px-6 sm:px-10 overflow-hidden">
      {/* Section Header with Scroll Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex items-center justify-between font-mono-tech text-xs text-[var(--muted)] uppercase tracking-widest pb-10 sm:pb-14 border-b border-[var(--border)] mb-12 sm:mb-16"
      >
        <div className="flex items-center gap-3">
          <span className="text-[#C8FF00]">02 //</span>
          <span className="text-[var(--fg)]">{t.nav.skills}</span>
        </div>
        <div className="tracking-wider text-[var(--muted)]">
          {language === 'ar' ? 'الأدوات والتقنيات // 2026' : 'STACK ARCHITECTURE // 2026'}
        </div>
      </motion.div>

      {/* Typographic Skill Wall with Staggered Scroll Reveal */}
      <div className="space-y-8 max-w-5xl">
        <div className="flex flex-wrap items-baseline gap-x-6 sm:gap-x-10 gap-y-4 sm:gap-y-6 select-none font-display-condensed uppercase tracking-tight">
          {skills.map((skill, idx) => (
            <motion.span
              key={skill.name}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.04, ease: 'easeOut' }}
              className={`${skill.size} ${skill.color} transition-colors inline-block`}
            >
              {skill.name}
            </motion.span>
          ))}
        </div>

        {/* Technical Sub-Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
          className="pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono-tech text-xs text-[var(--muted)] uppercase tracking-wider"
        >
          <p>
            {t.skills.description}
          </p>
          <span className="text-[#C8FF00] text-[11px] shrink-0 font-medium">
            [ NEXT-GEN FRONT-END STANDARDS ]
          </span>
        </motion.div>
      </div>
    </section>
  )
}
