import React, { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'
import { ThemeToggle } from '../ui/ThemeToggle'
import Logo from '../Logo'
import '../../styles/theme-blue.css'

export const Navbar: React.FC = () => {
  const { t, language } = useLanguage()
  const isArabic = language === 'ar'
  const [menuOpen, setMenuOpen] = useState(false)

  const navLinks = [
    { href: '#about', label: t.nav.about },
    { href: '#skills', label: t.nav.skills },
    { href: '#projects', label: t.nav.projects },
    { href: '#experience', label: t.nav.experience },
    { href: '#contact', label: t.nav.contact },
  ]

  const cvLabel = isArabic ? 'تحميل السيرة الذاتية' : 'Download CV'

  return (
    <header
      className={`fixed top-[20px] left-1/2 -translate-x-1/2 w-[min(1049px,calc(100%-32px))] z-[120] ${
        isArabic ? 'font-arabic' : 'font-manrope'
      }`}
    >
      {/* Floating Glass Pill (height: 50px, padding: 0 28px) */}
      <div className="glass-navbar h-[50px] px-[28px] flex items-center justify-between gap-4">
        {/* Start: Logo (no hover color change, links to top) */}
        <a
          href="#top"
          aria-label="Ziad Elmezayen"
          className="shrink-0 inline-flex items-center"
        >
          <Logo variant="horizontal" height={28} />
        </a>

        {/* Center: Nav Links (white by default, accent blue on hover in 150ms) */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-[14px] font-medium"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[var(--text)] hover:text-[var(--accent)] transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* End (Desktop): Language, Theme, Download CV ↗ */}
        <div className="hidden md:flex items-center gap-5 shrink-0">
          <LanguageSwitcher />
          <ThemeToggle />

          <a
            href="/Ziad_Elmezayen_CV_Cairo.pdf"
            download="Ziad_Elmezayen_CV_Cairo.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[14px] font-extrabold text-[var(--text)] hover:text-[var(--accent)] transition-colors duration-150"
          >
            <span>{cvLabel}</span>
            <span aria-hidden="true" className="rtl:inline-block rtl:-scale-x-100">
              ↗
            </span>
          </a>
        </div>

        {/* End (Mobile < 768px): Menu Toggle Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center p-1 text-[var(--text)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Glass Dropdown Panel */}
      {menuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="glass-mobile-panel md:hidden mt-2.5 px-7 py-5 flex flex-col gap-3.5 text-[15px] font-medium"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="text-[var(--text)] hover:text-[var(--accent)] transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}

          <div className="pt-2 border-t border-[var(--hero-row-border)] flex items-center justify-between gap-4">
            <a
              href="/Ziad_Elmezayen_CV_Cairo.pdf"
              download="Ziad_Elmezayen_CV_Cairo.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-1 text-[14px] font-extrabold text-[var(--text)] hover:text-[var(--accent)] transition-colors duration-150"
            >
              <span>{cvLabel}</span>
              <span aria-hidden="true" className="rtl:inline-block rtl:-scale-x-100">
                ↗
              </span>
            </a>

            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
