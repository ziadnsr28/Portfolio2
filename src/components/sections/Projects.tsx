import React from 'react'
import { motion } from 'framer-motion'
import { projects } from '../../data/projects'
import { ProjectRow } from '../ui/ProjectRow'
import { useLanguage } from '../../hooks/useLanguage'

export const Projects: React.FC = () => {
  const { t, language } = useLanguage()

  return (
    <section id="projects" className="border-b border-[var(--border)] overflow-hidden">
      {/* Section Header with Scroll Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex items-center justify-between font-mono-tech text-xs text-[var(--muted)] uppercase tracking-widest px-6 sm:px-10 py-12 sm:py-16 border-b border-[var(--border)]"
      >
        <div className="flex items-center gap-3">
          <span className="text-[#C8FF00]">03 //</span>
          <span className="text-[var(--fg)]">{t.projects.heading}</span>
        </div>
        <div className="tracking-wider text-[var(--muted)]">
          {language === 'ar' ? `أعمال مختارة // 01 — 0${projects.length}` : `INDEX // 01 — 0${projects.length}`}
        </div>
      </motion.div>

      {/* Projects Alternating Stack with Scroll Reveals */}
      <div>
        {projects.map((project, index) => (
          <ProjectRow key={project.id} project={project} index={index} />
        ))}
      </div>
    </section>
  )
}
