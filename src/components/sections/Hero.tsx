import React from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'

export const Hero: React.FC = () => {
  const { t, language } = useLanguage()

  const tickerItems = [
    'REACT',
    'TYPESCRIPT',
    'RESPONSIVE DESIGN',
    'TAILWIND CSS',
    'REST APIS',
    'GIT & GITHUB',
    'JAVASCRIPT',
    'BOOTSTRAP',
    'HTML5',
    'CSS3',
  ]

  return (
    <section id="hero" className="border-b border-[var(--border)] pt-8 sm:pt-10 pb-0 flex flex-col justify-between overflow-hidden">
      {/* Main Hero Container Grid (Side-by-Side on Desktop, Stacked on Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)] items-stretch">
        
        {/* Left Column: Metadata, Massive Heading, Sub-Hero Copy & CTA */}
        <div className="lg:col-span-7 px-6 sm:px-10 flex flex-col justify-between py-4 lg:py-6 space-y-6">
          {/* Top Technical Metadata */}
          <div className="flex items-center justify-between font-mono-tech text-xs uppercase tracking-widest pb-2">
            <div className="flex items-center gap-2 text-[#C8FF00]">
              <span className="font-bold">01/07</span>
              <span className="text-[var(--fg)] font-medium">{t.hero.title}</span>
              <span className="text-[var(--dim)]">—</span>
              <span className="text-[var(--muted)]">{t.hero.location}</span>
            </div>
          </div>

          {/* Massive Typographic Poster Name */}
          <div className="my-auto select-none">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="flex flex-col font-hero-heading"
            >
              <span className="text-[17vw] sm:text-[14vw] lg:text-[9.5vw] xl:text-[8.8rem] leading-[0.78] text-[var(--fg)] tracking-[-0.04em] block">
                {language === 'ar' ? 'زياد' : 'ZIAD'}
              </span>
              <span className="text-[17vw] sm:text-[14vw] lg:text-[9.5vw] xl:text-[8.8rem] leading-[0.78] text-[#C8FF00] tracking-[-0.04em] block -mt-1 sm:-mt-2 lg:-mt-3">
                {language === 'ar' ? 'المزين' : 'ELMEZAYEN'}
              </span>
            </motion.div>
          </div>

          {/* Sub-Hero Description and Action Link */}
          <div className="pt-6 pb-2 grid grid-cols-1 sm:grid-cols-12 gap-6 items-end border-t border-[var(--border)]/50">
            <div className="sm:col-span-8 space-y-1">
              <p className="font-mono-tech text-xs sm:text-[13px] text-[var(--muted)] leading-relaxed uppercase tracking-wider max-w-md">
                {t.hero.tagline}
              </p>
            </div>
            <div className="sm:col-span-4 flex flex-col sm:items-end gap-2.5">
              {/* GitHub & LinkedIn Links */}
              <div className="flex items-center gap-3 font-mono-tech text-[11px] tracking-widest uppercase text-[var(--muted)]">
                <a
                  href="https://github.com/ziadnsr28"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C8FF00] transition-colors"
                >
                  GITHUB
                </a>
                <span className="text-[var(--dim)]">/</span>
                <a
                  href="https://www.linkedin.com/in/ziad-elmezayen-7b371a249/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C8FF00] transition-colors"
                >
                  LINKEDIN
                </a>
              </div>

              <a
                href="#projects"
                className="group inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-[var(--fg)] hover:text-[#C8FF00] transition-colors"
              >
                <span className="border-b border-[var(--fg)] group-hover:border-[#C8FF00] pb-0.5 transition-colors">
                  {t.hero.ctaProjects}
                </span>
                <ArrowUpRight size={15} className="text-[#C8FF00] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Faded Outline "2026" & Overlapping Portrait Photo */}
        <div className="lg:col-span-5 p-4 sm:p-6 lg:p-8 flex items-center justify-center bg-[var(--surface-elevated)] transition-colors duration-200">
          {/* Lime-Bordered Framed Container Matching Reference */}
          <div className="relative w-full h-[440px] sm:h-[480px] lg:h-[520px] border border-[#C8FF00] bg-[var(--surface-card)] flex flex-col justify-between overflow-hidden shadow-sm transition-colors duration-200">
            {/* Subtle Architectural Grid Pattern */}
            <div className="absolute inset-0 tech-grid opacity-30 z-0 pointer-events-none" />

            {/* Top Corner Metadata Index */}
            <div className="relative z-20 flex justify-end p-3 sm:p-4 font-mono-tech text-[10px] text-[var(--muted)] uppercase tracking-widest select-none">
              01 / 06
            </div>

            {/* Massive Outlined "2026" Watermark Spanning Full Width Edge-to-Edge */}
            <div className="absolute inset-0 flex items-center justify-center z-0 select-none pointer-events-none overflow-hidden">
              <span className="font-hero-heading text-[36vw] sm:text-[28vw] lg:text-[16rem] stroke-text-outline tracking-tight opacity-40 whitespace-nowrap leading-none">
                2026
              </span>
            </div>

            {/* Portrait Photo extending to bottom edge with 0 gap */}
            <div className="relative z-10 w-full h-full flex items-end justify-center overflow-hidden">
              <img
                src="/profile-photo.png"
                alt="Ziad Elmezayen"
                className="w-full h-[90%] sm:h-[92%] object-contain object-bottom filter contrast-105 select-none"
                loading="eager"
              />
            </div>
          </div>
        </div>

      </div>

      {/* Full-Width Horizontal Technology Strip with Infinite Auto-Scrolling Marquee to Right */}
      <div className="border-t border-[var(--border)] bg-[var(--surface-card)] py-3.5 overflow-hidden select-none relative transition-colors duration-200">
        <div className="animate-marquee-right flex items-center font-mono-tech text-xs tracking-widest text-[var(--muted)]">
          {/* First Sequence */}
          <div className="flex items-center gap-6 sm:gap-8 shrink-0 pr-6 sm:pr-8">
            {tickerItems.map((tech, idx) => (
              <div key={`a-${idx}`} className="flex items-center gap-6 sm:gap-8 shrink-0">
                <span className={`hover:text-[#C8FF00] transition-colors cursor-default ${idx % 3 === 0 ? 'text-[var(--fg)] font-semibold' : ''}`}>
                  {tech}
                </span>
                <span className="text-[#C8FF00] text-[10px]">/</span>
              </div>
            ))}
          </div>

          {/* Second Sequence (Zero-gap seamless looping duplicate) */}
          <div className="flex items-center gap-6 sm:gap-8 shrink-0 pr-6 sm:pr-8">
            {tickerItems.map((tech, idx) => (
              <div key={`b-${idx}`} className="flex items-center gap-6 sm:gap-8 shrink-0">
                <span className={`hover:text-[#C8FF00] transition-colors cursor-default ${idx % 3 === 0 ? 'text-[var(--fg)] font-semibold' : ''}`}>
                  {tech}
                </span>
                <span className="text-[#C8FF00] text-[10px]">/</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
