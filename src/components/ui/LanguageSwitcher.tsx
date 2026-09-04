import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Languages } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { tapTransition } from '../../lib/motion'

export const LanguageSwitcher: React.FC = () => {
  const { language, toggleLanguage, t } = useLanguage()
  const reduce = useReducedMotion() ?? false

  return (
    <motion.button
      type="button"
      onClick={toggleLanguage}
      className="inline-flex items-center gap-2 px-2.5 py-1.5 border border-[var(--border)] bg-[var(--surface-card)] text-[var(--fg)] text-xs font-mono-tech hover:border-[#C8FF00] hover:text-[#C8FF00] transition-colors duration-200 cursor-pointer shadow-xs"
      aria-label={t.ui.switchLang}
      whileTap={reduce ? undefined : { scale: 0.95 }}
      transition={tapTransition}
    >
      <Languages size={14} className="text-[#C8FF00]" />
      <span className="font-bold uppercase tracking-wider">{language === 'en' ? 'AR' : 'EN'}</span>
    </motion.button>
  )
}
