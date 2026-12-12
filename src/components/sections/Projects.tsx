import React, { useEffect, useRef } from 'react'
import { projects } from '../../data/projects'
import { ProjectRow } from '../ui/ProjectRow'
import { useLanguage } from '../../hooks/useLanguage'
import { useLineMaskReveal } from '../../lib/splitReveal'

const ProjectsInner: React.FC = () => {
  const { language } = useLanguage()
  const isArabic = language === 'ar'
  const countText = String(projects.length).padStart(2, '0')
  const headingRef = useRef<HTMLHeadingElement>(null)

  useLineMaskReveal(headingRef, [language])

  // Measure real floating navbar bottom edge once + on resize only (never per scroll frame)
  useEffect(() => {
    if (typeof window === 'undefined') return

    const updateNavbarOffset = () => {
      const navEl =
        document.querySelector('header .glass-navbar') ||
        document.querySelector('header')
      if (!navEl) return
      const rect = navEl.getBoundingClientRect()
      if (rect.bottom > 0) {
        document.documentElement.style.setProperty(
          '--navbar-bottom',
          `${Math.round(rect.bottom)}px`
        )
      }
    }

    updateNavbarOffset()
    window.addEventListener('resize', updateNavbarOffset, { passive: true })
    return () => window.removeEventListener('resize', updateNavbarOffset)
  }, [])

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-8 lg:px-10 border-b border-[var(--v3-line)]"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-14 lg:mb-16">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--v3-accent)] mb-4">
              {isArabic ? 'المشاريع' : 'Projects'}
            </p>
            <h2
              ref={headingRef}
              id="projects-heading"
              className={`uppercase text-[var(--v3-text)] tracking-tight leading-[0.95] ${
                isArabic ? 'font-arabic font-black leading-[1.15]' : 'font-display'
              }`}
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
            >
              {isArabic ? 'مشاريع مختارة' : 'Selected projects'}
            </h2>
          </div>

          <span className="text-sm font-bold tracking-[0.14em] uppercase text-[var(--v3-muted)] tabular-nums">
            {isArabic ? `${countText} مشاريع` : `${countText} projects`}
          </span>
        </div>

        {/* Sticky Stacking Cards on all viewports; generous bottom clearance after last card */}
        <div className="pb-24 lg:pb-28">
          {projects.map((project, index) => (
            <ProjectRow key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

export const Projects = React.memo(ProjectsInner)
export default Projects
