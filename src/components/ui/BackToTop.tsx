import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLanguage } from '../../hooks/useLanguage'
import { easeDecel, ScrollTrigger } from '../../lib/motion'

export const BackToTop: React.FC = () => {
  const { t } = useLanguage()
  const reduce = useReducedMotion() ?? false
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: () => Math.max(400, window.innerHeight * 1.4),
      end: 'max',
      onEnter: () => setVisible(true),
      onLeaveBack: () => setVisible(false),
    })
    return () => st.kill()
  }, [])

  const label = t.ui.backToTop

  return (
    <AnimatePresence>
      {visible ? (
        <motion.button
          type="button"
          aria-label={label}
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })}
          className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-[100] inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-200 cursor-pointer shadow-md whatsapp-circle"
          initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -90, y: 12 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, rotate: 0, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 45, y: 8 }}
          transition={{ duration: 0.4, ease: easeDecel }}
          whileTap={reduce ? undefined : { scale: 0.95 }}
        >
          <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5" />
            <path d="M6 11l6-6 6 6" />
          </svg>
        </motion.button>
      ) : null}
    </AnimatePresence>
  )
}
