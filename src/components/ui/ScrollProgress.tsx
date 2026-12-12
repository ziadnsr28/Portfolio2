import React from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import { useLanguage } from '../../hooks/useLanguage'

export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll()
  const reduce = useReducedMotion() ?? false
  const { isRTL } = useLanguage()

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[3px] z-[160] pointer-events-none bg-transparent"
    >
      <motion.div
        className="h-full w-full bg-[var(--v3-accent,var(--accent))]"
        style={{
          scaleX: scrollYProgress,
          transformOrigin: isRTL ? 'right' : 'left',
          willChange: reduce ? 'auto' : 'transform',
        }}
      />
    </div>
  )
}

export default ScrollProgress
