import React, { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { shouldShowIntro, V3_INTRO_SESSION_KEY } from '../../lib/motion'
import { gsap } from '../../lib/motion'

const EXPO_OUT = [0.16, 1, 0.3, 1] as const
const IN_OUT_EXPO = [0.76, 0, 0.24, 1] as const

type IntroAct =
  | 'act1_dot'
  | 'act1_stretch'
  | 'act2_name'
  | 'act3_clear'
  | 'act3_logo'
  | 'act4_travel'
  | 'act5_reveal'
  | 'done'

interface IntroLoaderProps {
  onPanelsOpen?: () => void
  onComplete?: () => void
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.src = src
    const finish = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve()).catch(() => resolve())
      } else {
        resolve()
      }
    }
    if (img.complete && img.naturalWidth > 0) {
      finish()
      return
    }
    img.onload = finish
    img.onerror = () => resolve()
  })
}

export const IntroLoader: React.FC<IntroLoaderProps> = ({
  onPanelsOpen,
  onComplete,
}) => {
  const [visible, setVisible] = useState<boolean>(shouldShowIntro)
  const [act, setAct] = useState<IntroAct>('act1_dot')
  const [showSkip, setShowSkip] = useState<boolean>(false)
  const [travelState, setTravelState] = useState<{
    x: number
    y: number
    scale: number
    opacity: number
  }>({ x: 0, y: 0, scale: 1, opacity: 1 })

  const lockupRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const progressLineRef = useRef<HTMLDivElement>(null)
  const overflowSnapshotRef = useRef<{ html: string; body: string }>({
    html: '',
    body: '',
  })
  const finishedRef = useRef(false)
  const skippedRef = useRef(false)
  const onPanelsOpenRef = useRef(onPanelsOpen)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onPanelsOpenRef.current = onPanelsOpen
    onCompleteRef.current = onComplete
  }, [onPanelsOpen, onComplete])

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    try {
      sessionStorage.setItem(V3_INTRO_SESSION_KEY, 'true')
    } catch {
      // ignore storage errors
    }
    document.documentElement.classList.remove('v3-intro-active')
    document.documentElement.style.overflow = overflowSnapshotRef.current.html
    document.body.style.overflow = overflowSnapshotRef.current.body
    setAct('done')
    setVisible(false)
    onCompleteRef.current?.()
  }, [])

  const handleSkip = useCallback(() => {
    if (skippedRef.current || finishedRef.current) return
    skippedRef.current = true
    document.documentElement.classList.remove('v3-intro-active')
    onPanelsOpenRef.current?.()
    setAct('act5_reveal')
    window.setTimeout(() => {
      finishIntro()
    }, 520)
  }, [finishIntro])

  useEffect(() => {
    if (!visible) {
      document.documentElement.classList.remove('v3-intro-active')
      onPanelsOpenRef.current?.()
      onCompleteRef.current?.()
      return
    }

    const isMobile = window.innerWidth < 768
    const scaleT = isMobile ? 6500 / 7500 : 1
    const ms = (v: number) => Math.round(v * scaleT)

    const tStretch = ms(550)
    const tAct2 = ms(1600)
    const tAct3Clear = ms(3600)
    const tAct3Logo = ms(3920)
    const tAct3End = ms(5400)
    const travelDuration = ms(950)
    const revealDuration = ms(980)

    overflowSnapshotRef.current = {
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow,
    }

    document.documentElement.classList.add('v3-intro-active')
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    let assetsReady = false
    let loadedSteps = 0
    const totalSteps = 2

    const bumpReady = () => {
      loadedSteps += 1
      if (loadedSteps >= totalSteps) {
        assetsReady = true
      }
    }

    const fontsTask =
      document.fonts?.ready
        ? document.fonts.ready.then(bumpReady).catch(bumpReady)
        : Promise.resolve().then(bumpReady)
    const heroTask = preloadImage('/avatar.webp').then(bumpReady)
    void Promise.all([fontsTask, heroTask]).then(() => {
      assetsReady = true
    })

    const timers: number[] = []
    const after = (delay: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        if (!skippedRef.current && !finishedRef.current) fn()
      }, delay)
      timers.push(id)
    }

    after(1500, () => setShowSkip(true))
    after(tStretch, () => setAct('act1_stretch'))
    after(tAct2, () => setAct('act2_name'))
    after(tAct3Clear, () => setAct('act3_clear'))
    after(tAct3Logo, () => setAct('act3_logo'))

    let act4Started = false
    let lastShownPct = -1
    const startTime = performance.now()

    const writeProgress = (pct: number) => {
      if (pct !== lastShownPct) {
        lastShownPct = pct
        if (counterRef.current) {
          counterRef.current.textContent = String(pct).padStart(3, '0')
        }
      }
      if (progressLineRef.current) {
        progressLineRef.current.style.transform = `scaleX(${pct / 100})`
      }
    }

    // Share GSAP's ticker with Lenis instead of starting a second rAF loop.
    const tick = () => {
      if (skippedRef.current || finishedRef.current) return

      const elapsed = performance.now() - startTime
      const realRatio = loadedSteps / totalSteps
      const timeRatio = Math.min(1, elapsed / tAct3End)

      const rawPct = Math.min(timeRatio, 0.25 + realRatio * 0.75) * 100
      const nextPct = assetsReady && elapsed >= tAct3End ? 100 : Math.min(99, Math.round(rawPct))
      writeProgress(nextPct)

      if (elapsed >= tAct3End && assetsReady && !act4Started) {
        act4Started = true
        writeProgress(100)

        const navLogo = document.querySelector(
          'header a[aria-label="Ziad Elmezayen"] svg'
        )
        const lockupEl = lockupRef.current

        if (navLogo && lockupEl) {
          const targetRect = navLogo.getBoundingClientRect()
          const srcRect = lockupEl.getBoundingClientRect()
          if (targetRect.width > 0 && srcRect.width > 0) {
            const targetCx = targetRect.left + targetRect.width / 2
            const targetCy = targetRect.top + targetRect.height / 2
            const srcCx = srcRect.left + srcRect.width / 2
            const srcCy = srcRect.top + srcRect.height / 2
            const scale = Math.min(1, targetRect.height / srcRect.height)
            setTravelState({
              x: targetCx - srcCx,
              y: targetCy - srcCy,
              scale,
              opacity: 1,
            })
          } else {
            setTravelState({ x: 0, y: -24, scale: 0.7, opacity: 0 })
          }
        } else {
          setTravelState({ x: 0, y: -24, scale: 0.7, opacity: 0 })
        }

        setAct('act4_travel')

        after(travelDuration, () => {
          document.documentElement.classList.remove('v3-intro-active')
          onPanelsOpenRef.current?.()
          setAct('act5_reveal')

          after(revealDuration, () => {
            finishIntro()
          })
        })
        return
      }

    }

    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      timers.forEach((id) => window.clearTimeout(id))
      document.documentElement.classList.remove('v3-intro-active')
      document.documentElement.style.overflow = overflowSnapshotRef.current.html
      document.body.style.overflow = overflowSnapshotRef.current.body
    }
  }, [visible, finishIntro])

  if (!visible) return null

  const isSplitting = act === 'act5_reveal' || act === 'done'
  const showChrome = act !== 'act4_travel' && !isSplitting
  const showAct1Line = act === 'act1_dot' || act === 'act1_stretch'
  const showAct2 = act === 'act2_name' || act === 'act3_clear'
  const showAct3Logo = act === 'act3_logo' || act === 'act4_travel'

  const actNumber =
    showAct1Line
      ? '1'
      : showAct2
        ? act === 'act3_clear'
          ? '3'
          : '2'
        : act === 'act3_logo'
          ? '3'
          : act === 'act4_travel'
            ? '4'
            : '5'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio introduction"
      data-intro-act={actNumber}
      data-intro-phase={act}
      dir="ltr"
      className="fixed inset-0 z-[100000] pointer-events-auto select-none overflow-hidden"
    >
      {/* Top Split Backdrop Panel */}
      <motion.div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-1/2 bg-[var(--bg)]"
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '-100%' : '0%' }}
        transition={{ duration: 1, ease: IN_OUT_EXPO }}
      />

      {/* Bottom Split Backdrop Panel */}
      <motion.div
        aria-hidden="true"
        className="absolute bottom-0 inset-x-0 h-1/2 bg-[var(--bg)]"
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '100%' : '0%' }}
        transition={{ duration: 1, ease: IN_OUT_EXPO }}
      />

      {/* Persistent Chrome (Ref-driven counter & 1px line for zero per-frame React re-renders) */}
      <motion.div
        className="relative z-30 pointer-events-none"
        animate={{ opacity: showChrome ? 1 : 0 }}
        transition={{ duration: 0.35, ease: EXPO_OUT }}
      >
        <span className="fixed top-6 left-6 sm:left-10 font-manrope text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">
          Portfolio — 2026
        </span>
        <span className="fixed top-6 right-6 sm:right-10 font-manrope text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">
          Cairo, EG
        </span>

        <span
          ref={counterRef}
          aria-live="off"
          className="fixed bottom-4 left-6 sm:left-10 font-display leading-[0.85] tabular-nums text-[var(--text)] tracking-tight"
          style={{ fontSize: 'clamp(42px, 7vw, 108px)' }}
        >
          000
        </span>

        <div className="fixed bottom-0 inset-x-0 h-[1px] bg-[var(--border)]">
          <div
            ref={progressLineRef}
            className="h-full bg-[var(--accent)] origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </motion.div>

      {/* Bottom-right Skip Button (appears after 1.5s) */}
      {showChrome && showSkip && (
        <motion.button
          type="button"
          onClick={handleSkip}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: EXPO_OUT }}
          className="fixed bottom-6 right-6 sm:right-10 z-[100010] font-manrope text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer pointer-events-auto px-2 py-1"
        >
          Skip
        </motion.button>
      )}

      {/* ACT 1: 10px Blue Dot -> Stretches into 36vw Horizontal Blue Line */}
      {showAct1Line && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          {act === 'act1_dot' ? (
            <motion.span
              aria-hidden="true"
              className="rounded-pill v3-intro-dot block w-[10px] h-[10px] bg-[var(--accent)]"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: EXPO_OUT }}
            />
          ) : (
            <motion.div
              aria-hidden="true"
              className="h-[1px] bg-[var(--accent)] origin-center w-[62vw] md:w-[36vw]"
              initial={{ scaleX: 0.025 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.95, ease: EXPO_OUT }}
            />
          )}
        </div>
      )}

      {/* ACT 2 & ACT 3 (clear): ZIAD above + ELMEZAYEN below 36vw line + Subtitles */}
      {showAct2 && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none px-4">
          <div className="overflow-hidden mb-3 sm:mb-4">
            <motion.span
              className="block font-display uppercase leading-[0.86] text-[var(--text)] tracking-tight text-[16vw] md:text-[11vw]"
              initial={{ y: '110%' }}
              animate={{ y: act === 'act3_clear' ? '-115%' : '0%' }}
              transition={{
                duration: act === 'act3_clear' ? 0.3 : 1.15,
                ease: EXPO_OUT,
              }}
            >
              ZIAD
            </motion.span>
          </div>

          <motion.div
            aria-hidden="true"
            className="h-[1px] bg-[var(--accent)] origin-center w-[62vw] md:w-[36vw]"
            initial={{ scaleX: 1, opacity: 1 }}
            animate={
              act === 'act3_clear'
                ? { scaleX: 0, opacity: 0 }
                : { scaleX: 1, opacity: 1 }
            }
            transition={{ duration: 0.28, ease: EXPO_OUT }}
          />

          <div className="overflow-hidden mt-3 sm:mt-4">
            <motion.span
              className="block font-display uppercase leading-[0.86] text-[var(--text)] tracking-tight text-[15vw] md:text-[11vw]"
              initial={{ y: '110%' }}
              animate={{ y: act === 'act3_clear' ? '-115%' : '0%' }}
              transition={{
                duration: act === 'act3_clear' ? 0.3 : 1.15,
                delay: act === 'act3_clear' ? 0.04 : 0.15,
                ease: EXPO_OUT,
              }}
            >
              ELMEZAYEN
            </motion.span>
          </div>

          <motion.div
            className="mt-6 sm:mt-8 flex flex-col items-center gap-1.5 text-center"
            initial={{ opacity: 0, y: 12 }}
            animate={
              act === 'act3_clear'
                ? { opacity: 0, y: -10 }
                : { opacity: 1, y: 0 }
            }
            transition={{
              duration: act === 'act3_clear' ? 0.24 : 0.65,
              delay: act === 'act3_clear' ? 0 : 0.45,
              ease: EXPO_OUT,
            }}
          >
            <span className="font-manrope text-xs sm:text-sm font-bold uppercase tracking-[0.24em] text-[var(--accent)]">
              Front-End Developer
            </span>
            <motion.span
              className="font-manrope text-xs sm:text-sm font-medium tracking-[0.14em] text-[var(--muted)]"
              initial={{ opacity: 0 }}
              animate={
                act === 'act3_clear' ? { opacity: 0 } : { opacity: 1 }
              }
              transition={{
                duration: act === 'act3_clear' ? 0.2 : 0.6,
                delay: act === 'act3_clear' ? 0 : 0.7,
                ease: EXPO_OUT,
              }}
            >
              React · TypeScript · Next.js
            </motion.span>
          </motion.div>
        </div>
      )}

      {/* ACT 3 & ACT 4: Center Logo Lockup */}
      {showAct3Logo && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-4">
          <motion.div
            ref={lockupRef}
            className="flex flex-col items-center"
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={
              act === 'act4_travel'
                ? {
                    x: travelState.x,
                    y: travelState.y,
                    scale: travelState.scale,
                    opacity: travelState.opacity,
                  }
                : { x: 0, y: 0, scale: 1, opacity: 1 }
            }
            transition={{
              duration: 0.9,
              ease: IN_OUT_EXPO,
            }}
          >
            <div className="relative font-display uppercase leading-[0.88] select-none text-[20vw] md:text-[14vw]">
              <motion.span
                aria-hidden="true"
                className="block text-transparent"
                style={{
                  WebkitTextStroke: '1.5px var(--accent)',
                  WebkitTextFillColor: 'transparent',
                }}
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.85, ease: EXPO_OUT }}
              >
                ZIAD
              </motion.span>
              <motion.span
                className="absolute inset-0 block text-[var(--accent)]"
                initial={{ clipPath: 'inset(100% 0 0 0)' }}
                animate={{ clipPath: 'inset(0% 0 0 0)' }}
                transition={{ duration: 0.8, delay: 0.25, ease: EXPO_OUT }}
              >
                ZIAD
              </motion.span>
            </div>

            <motion.span
              className="mt-2 font-manrope font-extrabold uppercase text-[var(--text)] leading-none whitespace-nowrap pl-[0.55em] origin-center"
              style={{ fontSize: 'clamp(12px, 2.1vw, 26px)', letterSpacing: '0.55em' }}
              initial={{ opacity: 0, scaleX: 0.78 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.9, delay: 0.15, ease: EXPO_OUT }}
            >
              ELMEZAYEN
            </motion.span>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default IntroLoader
