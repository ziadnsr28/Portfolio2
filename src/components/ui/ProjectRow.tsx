import React from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Code2, Globe } from 'lucide-react'
import type { Project } from '../../data/projects'
import { useLanguage } from '../../hooks/useLanguage'

interface ProjectRowProps {
  project: Project
  index: number
}

export const ProjectRow: React.FC<ProjectRowProps> = ({ project, index }) => {
  const { language, t } = useLanguage()
  const projectNumber = String(index + 1).padStart(2, '0')
  const isEven = index % 2 === 1

  const infoContent = (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="p-6 sm:p-10 lg:p-14 flex flex-col justify-between space-y-6 bg-[var(--surface-card)] transition-colors duration-200"
    >
      <div className="space-y-4">
        {/* Project Number and Category Label */}
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-xs uppercase tracking-widest pb-1 border-b border-[var(--border)]/60">
          <div className="flex items-center gap-2 text-[var(--muted)]">
            <span>PROJECT</span>
            <span className="text-[#C8FF00]">—</span>
            <span className="text-[#C8FF00] font-bold">{projectNumber}</span>
          </div>
          <div className="text-[11px] text-[#C8FF00] font-semibold tracking-wider">
            {project.category[language]}
          </div>
        </div>

        {/* Large Bold Title */}
        <h3 className="font-display-condensed text-4xl sm:text-6xl lg:text-7xl uppercase tracking-tight text-[var(--fg)] hover:text-[#C8FF00] transition-colors leading-[0.88]">
          <a
            href={project.liveUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block hover:translate-x-1 rtl:hover:-translate-x-1 transition-transform"
          >
            {project.title}
          </a>
        </h3>

        {/* Description */}
        <p className="font-mono-tech text-xs sm:text-sm text-[var(--muted)] leading-relaxed tracking-wider max-w-xl">
          {project.description[language]}
        </p>
      </div>

      <div className="space-y-5 pt-4 border-t border-[var(--border)]">
        {/* Technical Metadata Tags */}
        <div className="font-mono-tech text-xs text-[var(--dim)] uppercase tracking-wider flex flex-wrap gap-x-2.5 gap-y-1.5">
          {project.tags.map((tag, i) => (
            <span key={tag} className="flex items-center gap-2">
              <span className="text-[var(--muted)] hover:text-[#C8FF00] transition-colors">{tag}</span>
              {i < project.tags.length - 1 && <span className="text-[var(--border)]">/</span>}
            </span>
          ))}
        </div>

        {/* Action Links */}
        <div className="flex items-center gap-6 font-mono-tech text-xs uppercase tracking-widest pt-1">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#C8FF00] hover:underline underline-offset-4 font-bold"
            >
              <Globe size={14} />
              <span>{t.projects.viewProject}</span>
              <ArrowUpRight size={14} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--fg)] transition-colors"
            >
              <Code2 size={14} />
              <span>{t.projects.viewCode}</span>
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )

  const visualContent = (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
      className="relative min-h-[300px] sm:min-h-[400px] bg-[var(--surface-elevated)] flex flex-col justify-between p-6 sm:p-8 overflow-hidden group transition-colors duration-200"
    >
      {/* Background Architectural Grid Pattern */}
      <div className="absolute inset-0 tech-grid opacity-40 pointer-events-none" />
      
      {/* Top Technical Header / Window Header */}
      <div className="relative z-10 flex items-center justify-between font-mono-tech text-[10px] text-[var(--dim)] uppercase tracking-widest pb-3 border-b border-[var(--border)]/50">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#C8FF00]/80 inline-block" />
          <span className="w-2 h-2 rounded-full bg-[var(--dim)]/40 inline-block" />
          <span className="w-2 h-2 rounded-full bg-[var(--dim)]/40 inline-block" />
          <span className="ml-2 text-[var(--muted)]">PREVIEW // {projectNumber}</span>
        </div>
        <span className="text-[#C8FF00] font-mono-tech font-semibold">LIVE // ACTIVE</span>
      </div>

      {/* Center Stylized Preview Window */}
      <a
        href={project.liveUrl || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-10 my-auto flex flex-col items-center justify-center text-center py-8 sm:py-12 group/card block"
        aria-label={`Open live demo for ${project.title}`}
      >
        <div className="font-display-condensed text-5xl sm:text-7xl lg:text-8xl text-[var(--fg)]/15 uppercase group-hover/card:text-[#C8FF00]/40 transition-all duration-300 transform group-hover/card:scale-[1.02]">
          {project.title}
        </div>
        <div className="font-mono-tech text-[10px] text-[#C8FF00] tracking-widest uppercase mt-3 px-3 py-1 border border-[#C8FF00]/40 bg-[#C8FF00]/10 rounded-xs group-hover/card:bg-[#C8FF00] group-hover/card:text-black transition-all">
          [ {language === 'ar' ? 'عرض المعاينة الحية' : 'OPEN LIVE PREVIEW'} ↗ ]
        </div>
      </a>

      {/* Bottom Corner Action Matching Reference */}
      <div className="relative z-10 flex items-center justify-between font-mono-tech text-xs pt-3 border-t border-[var(--border)]/50">
        <span className="text-[var(--dim)] text-[10px] uppercase tracking-wider">
          {project.id.toUpperCase()} // 2026
        </span>
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 sm:w-10 sm:h-10 border border-[#C8FF00] bg-[var(--surface-card)] text-[#C8FF00] flex items-center justify-center hover:bg-[#C8FF00] hover:text-black transition-all shadow-xs cursor-pointer"
            aria-label={`Open ${project.title}`}
          >
            <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </motion.div>
  )

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-[var(--border)] items-stretch">
      {isEven ? (
        <>
          <div className="order-2 lg:order-1 border-t lg:border-t-0 lg:border-r border-[var(--border)]">{visualContent}</div>
          <div className="order-1 lg:order-2">{infoContent}</div>
        </>
      ) : (
        <>
          <div className="order-1 lg:border-r border-[var(--border)]">{infoContent}</div>
          <div className="order-2 border-t lg:border-t-0">{visualContent}</div>
        </>
      )}
    </div>
  )
}
