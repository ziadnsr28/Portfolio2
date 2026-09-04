import React from 'react'
import { useLanguage } from '../../hooks/useLanguage'

export const Footer: React.FC = () => {
  const { t } = useLanguage()

  return (
    <footer className="bg-[var(--surface-card)] py-8 px-6 sm:px-10 font-mono-tech text-xs text-[var(--muted)] uppercase tracking-widest border-t border-[var(--border)] transition-colors duration-200">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-[#C8FF00] font-bold">ZE //</span>
          <span className="text-[var(--fg)]">{t.hero.name}</span>
        </div>

        <div className="flex items-center gap-6 text-[11px] flex-wrap justify-center">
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
          <span className="text-[var(--dim)]">/</span>
          <a
            href="mailto:ziadnsr28@gmail.com"
            className="text-[var(--fg)] hover:text-[#C8FF00] transition-colors font-medium"
          >
            ZIADNSR28@GMAIL.COM
          </a>
          <span className="text-[var(--dim)]">/</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  )
}
