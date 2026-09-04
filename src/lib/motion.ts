import type { Transition, Variants } from 'framer-motion'

/** Smooth deceleration — premium, never bouncy */
export const easeDecel = [0.16, 1, 0.3, 1] as const

export const TILT_SPRING = { stiffness: 150, damping: 15, mass: 0.4 }

export const hoverSpring: Transition = {
  type: 'spring',
  stiffness: 150,
  damping: 15,
  mass: 0.4,
}

export const tapTransition: Transition = {
  duration: 0.16,
  ease: easeDecel,
}

export function fadeUpVariants(reduce: boolean): Variants {
  return {
    hidden: { opacity: 0, y: reduce ? 0 : 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.35 : 0.65, ease: easeDecel },
    },
  }
}

export function staggerContainer(delayChildren = 0.12, stagger = 0.07): Variants {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  }
}
