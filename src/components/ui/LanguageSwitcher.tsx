import React from 'react'
import { useLanguage } from '../../hooks/useLanguage'

export const LanguageSwitcher: React.FC = () => {
  const { language, toggleLanguage, t } = useLanguage()

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className="text-[14px] font-medium text-[var(--text)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer focus-visible:outline-none"
      aria-label={t.ui.switchLang}
    >
      {language === 'en' ? 'AR' : 'EN'}
    </button>
  )
}
