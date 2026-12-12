import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import type { Transition, Variants } from 'framer-motion'

gsap.registerPlugin(ScrollTrigger, SplitText)

export { gsap, ScrollTrigger, SplitText }

// Shared Motion System Tokens (single source of truth)
export const expoOut = [0.16, 1, 0.3, 1] as const
export const inOutExpo = [0.76, 0, 0.24, 1] as const

export const GSAP_EASE = {
  expoOut: 'expo.out',
  inOutExpo: 'expo.inOut',
  power3Out: 'power3.out',
  power2Out: 'power2.out',
} as const

export const DURATIONS = {
  micro: 0.3,
  standard: 0.8,
  reveal: 1.2,
} as const

export const STAGGER = {
  tight: 0.06,
  cards: 0.08,
  lines: 0.1,
} as const

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function isFinePointer(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

export const V3_INTRO_SESSION_KEY = 'ziad-v3-intro-played'

export function shouldShowIntro(): boolean {
  if (typeof window === 'undefined') return false
  if (prefersReducedMotion()) return false
  try {
    return sessionStorage.getItem(V3_INTRO_SESSION_KEY) !== 'true'
  } catch {
    return false
  }
}

// Lenis scroll velocity bus (single RAF loop lives in App.tsx)
type VelocityListener = (velocity: number) => void
const velocityListeners = new Set<VelocityListener>()

export function emitLenisVelocity(velocity: number): void {
  velocityListeners.forEach((fn) => fn(velocity))
}

export function subscribeLenisVelocity(listener: VelocityListener): () => void {
  velocityListeners.add(listener)
  return () => {
    velocityListeners.delete(listener)
  }
}

// Backwards-compatible exports for untouched components (BackToTop, SectionReveal)
export const easeDecel = expoOut

export const TILT_SPRING = { stiffness: 150, damping: 15, mass: 0.4 }

export const hoverSpring: Transition = {
  type: 'spring',
  stiffness: 150,
  damping: 15,
  mass: 0.4,
}

export const tapTransition: Transition = {
  duration: 0.16,
  ease: expoOut,
}

export function fadeUpVariants(reduce: boolean): Variants {
  return {
    hidden: { opacity: 0, y: reduce ? 0 : 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? DURATIONS.micro : DURATIONS.standard, ease: expoOut },
    },
  }
}

export function staggerContainer(delayChildren = 0.12, stagger: number = STAGGER.cards): Variants {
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
