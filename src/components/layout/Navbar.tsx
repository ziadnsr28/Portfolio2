import React from 'react'
import { FileDown } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'
import { ThemeToggle } from '../ui/ThemeToggle'

export const Navbar: React.FC = () => {
  const { t } = useLanguage()

  return (
    <header className="sticky top-0 z-[100] bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--border)] px-4 sm:px-8 py-3.5 flex items-center justify-between transition-colors duration-200">
      {/* Left: ZE Monogram & Practice Tag */}
      <div className="flex items-center gap-4">
        <a
          href="#"
          className="flex items-center gap-2 group"
          aria-label="Home"
        >
          <span className="w-7 h-7 border border-[#C8FF00] bg-[var(--surface-card)] text-[#C8FF00] font-mono-tech text-xs font-bold flex items-center justify-center tracking-tighter group-hover:bg-[#C8FF00] group-hover:text-black transition-colors shadow-xs">
            ZE
          </span>
        </a>
        <span className="hidden lg:inline-block font-mono-tech text-[10px] text-[var(--muted)] uppercase tracking-widest">
          INDEPENDENT FRONT-END PRACTICE
        </span>
      </div>

      {/* Center: Editorial Nav Links */}
      <nav className="hidden md:flex items-center gap-8 font-mono-tech text-[11px] text-[var(--muted)] tracking-widest uppercase">
        <a href="#about" className="hover:text-[#C8FF00] transition-colors">{t.nav.about}</a>
        <a href="#skills" className="hover:text-[#C8FF00] transition-colors">{t.nav.skills}</a>
        <a href="#projects" className="hover:text-[#C8FF00] transition-colors">{t.nav.projects}</a>
        <a href="#experience" className="hover:text-[#C8FF00] transition-colors">{t.nav.experience}</a>
        <a href="#contact" data-avatar-mood="happy" className="hover:text-[#C8FF00] transition-colors">{t.nav.contact}</a>
      </nav>

      {/* Right: Available Badge, Language Switcher, Theme Toggle & Distinct CV Button */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 font-mono-tech text-[11px]">
        <div className="hidden sm:flex items-center gap-2 text-[#C8FF00] tracking-wider uppercase mr-1">
          <span className="w-1.5 h-1.5 bg-[#C8FF00] animate-pulse inline-block" />
          <span>{t.hero.availableShort || 'AVAILABLE FOR WORK'}</span>
        </div>
        <LanguageSwitcher />
        <ThemeToggle />

        {/* Distinct Accent CV Call-To-Action Button */}
        <a
          href="/Ziad_Elmezayen_CV_Cairo.pdf"
          download="Ziad_Elmezayen_CV_Cairo.pdf"
          target="_blank"
          rel="noopener noreferrer"
          title="Download CV / تحميل السيرة الذاتية"
          aria-label="Download CV"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C8FF00] bg-[#C8FF00] text-black font-bold text-xs tracking-wider uppercase hover:bg-transparent hover:text-[#C8FF00] transition-all duration-200 shadow-xs cursor-pointer ml-1"
        >
          <FileDown size={14} className="stroke-[2.5]" />
          <span>CV</span>
        </a>
      </div>
    </header>
  )
}
