import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'
import { useLanguage } from '../../hooks/useLanguage'
import { tapTransition } from '../../lib/motion'

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme()
  const { t } = useLanguage()
  const reduce = useReducedMotion() ?? false

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center justify-center p-2 border border-[var(--border)] bg-[var(--surface-card)] text-[var(--fg)] hover:border-[#C8FF00] hover:text-[#C8FF00] transition-colors duration-200 cursor-pointer shadow-xs"
      aria-label={t.ui.toggleTheme}
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      whileTap={reduce ? undefined : { scale: 0.92 }}
      transition={tapTransition}
    >
      {theme === 'dark' ? (
        <Moon size={15} className="text-[#C8FF00] transition-transform duration-200" />
      ) : (
        <Sun size={15} className="text-[#111417] transition-transform duration-200" />
      )}
    </motion.button>
  )
}
