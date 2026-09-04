import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface RevealSectionProps {
  children: React.ReactNode
  className?: string
  id?: string
}

export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  className = '',
  id,
}) => {
  const reduce = useReducedMotion() ?? false

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: reduce ? 0 : 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
