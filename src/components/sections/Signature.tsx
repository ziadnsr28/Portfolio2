import React, { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useLanguage } from '../../hooks/useLanguage'
import { RevealItem, SectionReveal } from '../motion/SectionReveal'

export const Signature: React.FC = () => {
  const { t } = useLanguage()
  const reduce = useReducedMotion() ?? false
  const nameRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: nameRef,
    offset: ['start end', 'end start'],
  })

  const scale = useTransform(scrollYProgress, [0, 0.45, 1], reduce ? [1, 1, 1] : [0.95, 1, 0.98])
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [48, -36])
  const opacity = useTransform(scrollYProgress, [0, 0.35, 0.75, 1], reduce ? [1, 1, 1, 1] : [0.35, 1, 1, 0.55])

  return (
    <SectionReveal
      id="signature"
      className="py-16 px-6 bg-[var(--surface)] border-b border-[var(--border)] text-center overflow-hidden"
    >
      <div className="space-y-4">
        <RevealItem>
          <p className="text-xs font-mono uppercase tracking-widest text-[var(--muted)]">
            {t.signature.closing}
          </p>
        </RevealItem>

        <div ref={nameRef} className="relative py-8">
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-display uppercase tracking-tighter text-transparent select-none"
            style={{
              y,
              scale,
              opacity: reduce ? 0.12 : opacity,
              WebkitTextStroke: '1px var(--border)',
              fontSize: 'clamp(3.5rem, 14vw, 9rem)',
              willChange: reduce ? 'auto' : 'transform',
            }}
          >
            {t.signature.name}
          </motion.div>
          <motion.div
            className="relative font-display text-3xl sm:text-5xl uppercase tracking-wider text-[#d4ff3f]"
            style={{ scale: reduce ? 1 : scale }}
          >
            {t.signature.name}
          </motion.div>
        </div>

        <RevealItem>
          <div className="text-xs font-mono text-[var(--muted)]">
            {t.signature.year} — {t.signature.location}
          </div>
        </RevealItem>
      </div>
    </SectionReveal>
  )
}
