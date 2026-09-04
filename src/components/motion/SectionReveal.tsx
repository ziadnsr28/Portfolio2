import React, { createContext, useContext, useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useLanguage } from '../../hooks/useLanguage'
import { easeDecel, fadeUpVariants, staggerContainer } from '../../lib/motion'

const RevealCtx = createContext({ reduce: false })

// eslint-disable-next-line react-refresh/only-export-components
export function useRevealMotion() {
  return useContext(RevealCtx)
}

interface SectionRevealProps {
  id: string
  label?: string
  className?: string
  innerClassName?: string
  children: React.ReactNode
}

export const SectionReveal: React.FC<SectionRevealProps> = ({
  id,
  label,
  className = '',
  innerClassName = 'max-w-6xl mx-auto',
  children,
}) => {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const reduce = useReducedMotion() ?? false
  const { isRTL } = useLanguage()

  return (
    <RevealCtx.Provider value={{ reduce }}>
      <section ref={ref} id={id} className={className}>
        <div className={innerClassName}>
          {label ? (
            <div className="mb-8">
              <motion.span
                className="text-xs font-mono text-[#d4ff3f] uppercase tracking-widest block"
                initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: reduce ? 0 : 10 }}
                transition={{ duration: 0.45, ease: easeDecel }}
              >
                {label}
              </motion.span>
              <motion.div
                className="mt-3 h-px w-full bg-[var(--border)]"
                style={{
                  transformOrigin: isRTL ? 'right' : 'left',
                  willChange: inView && !reduce ? 'transform' : 'auto',
                }}
                initial={{ scaleX: reduce ? 1 : 0, opacity: reduce ? 0 : 1 }}
                animate={
                  inView
                    ? { scaleX: 1, opacity: 1 }
                    : { scaleX: reduce ? 1 : 0, opacity: reduce ? 0 : 1 }
                }
                transition={{ duration: reduce ? 0.35 : 0.6, ease: easeDecel, delay: reduce ? 0 : 0.05 }}
              />
            </div>
          ) : null}

          <motion.div
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={staggerContainer(0.14, 0.07)}
          >
            {children}
          </motion.div>
        </div>
      </section>
    </RevealCtx.Provider>
  )
}

interface StaggerProps {
  children: React.ReactNode
  className?: string
  stagger?: number
  as?: 'div' | 'form'
  onSubmit?: React.FormEventHandler<HTMLFormElement>
}

export const Stagger: React.FC<StaggerProps> = ({
  children,
  className,
  stagger = 0.07,
  as = 'div',
  onSubmit,
}) => {
  const variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger } },
  }

  if (as === 'form') {
    return (
      <motion.form className={className} variants={variants} onSubmit={onSubmit}>
        {children}
      </motion.form>
    )
  }

  return (
    <motion.div className={className} variants={variants}>
      {children}
    </motion.div>
  )
}

interface RevealItemProps {
  children: React.ReactNode
  className?: string
  as?: 'div' | 'p' | 'h2' | 'h3' | 'span'
}

export const RevealItem: React.FC<RevealItemProps> = ({
  children,
  className,
  as = 'div',
}) => {
  const { reduce } = useRevealMotion()
  const MotionTag = motion[as]
  return (
    <MotionTag className={className} variants={fadeUpVariants(reduce)}>
      {children}
    </MotionTag>
  )
}
