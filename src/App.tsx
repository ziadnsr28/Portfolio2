import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { Frame } from './components/layout/Frame'
import { Navbar } from './components/layout/Navbar'
import { RevealSection } from './components/layout/RevealSection'
import { Hero } from './components/sections/Hero'
import { Footer } from './components/layout/Footer'
import { WhatsAppButton } from './components/ui/WhatsAppButton'
import { IntroLoader } from './components/intro/IntroLoader'
import { ScrollProgress } from './components/ui/ScrollProgress'
import { NotFound } from './components/pages/NotFound'
import { emitLenisVelocity, gsap, isFinePointer, ScrollTrigger, shouldShowIntro } from './lib/motion'

// Lazy-loaded below-the-fold sections (zero main-thread competition with Hero & Intro)
const SkillsMarquee = lazy(() => import('./components/sections/SkillsMarquee'))
const About = lazy(() => import('./components/sections/About'))
const Statement = lazy(() => import('./components/sections/Statement'))
const Projects = lazy(() => import('./components/sections/Projects'))
const Services = lazy(() => import('./components/sections/Services'))
const Process = lazy(() => import('./components/sections/Process'))
const Experience = lazy(() => import('./components/sections/Experience'))
const Contact = lazy(() => import('./components/sections/Contact'))
const BackToTop = lazy(() =>
  import('./components/ui/BackToTop').then((m) => ({ default: m.BackToTop }))
)

export const App: React.FC = () => {
  const lenisRef = useRef<Lenis | null>(null)
  const introDoneRef = useRef<boolean>(!shouldShowIntro())
  const [belowFoldReady, setBelowFoldReady] = useState<boolean>(() => !shouldShowIntro())
  const [contentStage, setContentStage] = useState<number>(() =>
    shouldShowIntro() ? 0 : 4
  )

  const isNotFoundRoute =
    typeof window !== 'undefined' &&
    window.location.pathname !== '/' &&
    window.location.pathname !== '/index.html'

  const handleIntroComplete = useCallback(() => {
    introDoneRef.current = true
    setBelowFoldReady(true)
    setContentStage((stage) => Math.max(stage, 1))
    const lenis = lenisRef.current
    if (lenis) {
      lenis.start()
    }
    ScrollTrigger.refresh()
  }, [])

  // Splitting the below-fold work prevents React, GSAP and all section modules
  // from competing with the last frame of the intro. On repeat visits the stage
  // already starts at 4, so nothing is artificially delayed.
  useEffect(() => {
    if (!belowFoldReady) return

    const projectsTimer = window.setTimeout(() => setContentStage((stage) => Math.max(stage, 2)), 650)
    const middleTimer = window.setTimeout(() => setContentStage((stage) => Math.max(stage, 3)), 1300)
    const restTimer = window.setTimeout(() => setContentStage((stage) => Math.max(stage, 4)), 1950)

    return () => {
      window.clearTimeout(projectsTimer)
      window.clearTimeout(middleTimer)
      window.clearTimeout(restTimer)
    }
  }, [belowFoldReady])

  useEffect(() => {
    if (typeof window === 'undefined' || isNotFoundRoute) return

    const onWindowLoad = () => {
      ScrollTrigger.refresh()
    }
    window.addEventListener('load', onWindowLoad, { once: true })

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => {
        window.removeEventListener('load', onWindowLoad)
      }
    }

    // Single RAF loop: Lenis driven strictly by gsap.ticker (autoRaf: false)
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      autoRaf: false,
    })
    lenisRef.current = lenis

    if (!introDoneRef.current) {
      lenis.stop()
    }

    const desktopFine = isFinePointer()
    lenis.on('scroll', (e) => {
      ScrollTrigger.update()
      if (desktopFine) emitLenisVelocity(e.velocity)
    })

    const tick = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const handleAnchorClick = (e: MouseEvent) => {
      const target =
        e.target instanceof Element ? e.target.closest('a[href^="#"]') : null
      if (!(target instanceof HTMLAnchorElement)) return
      const hash = target.getAttribute('href')
      if (!hash || hash === '#') return

      setBelowFoldReady(true)
      requestAnimationFrame(() => {
        const el =
          hash === '#top' ? document.body : document.querySelector<HTMLElement>(hash)
        if (!el) return
        window.history.pushState(null, '', hash)
        lenis.scrollTo(hash === '#top' ? 0 : el, {
          offset: -16,
          duration: 1.1,
        })
      })
      e.preventDefault()
    }

    document.addEventListener('click', handleAnchorClick)

    return () => {
      document.removeEventListener('click', handleAnchorClick)
      window.removeEventListener('load', onWindowLoad)
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [isNotFoundRoute])

  if (isNotFoundRoute) {
    return (
      <Frame>
        <div className="v3-scope">
          <NotFound />
        </div>
      </Frame>
    )
  }

  return (
    <Frame>
      <IntroLoader onComplete={handleIntroComplete} />
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        {belowFoldReady && (
          <div className="v3-scope">
            <Suspense fallback={<div className="min-h-screen" />}>
              {contentStage >= 1 && (
                <>
                  <SkillsMarquee />
                  <RevealSection>
                    <About />
                  </RevealSection>
                  <Statement />
                </>
              )}
              {contentStage >= 2 && <Projects />}
              {contentStage >= 3 && (
                <>
                  <RevealSection>
                    <Services />
                  </RevealSection>
                  <Process />
                </>
              )}
              {contentStage >= 4 && (
                <>
                  <RevealSection>
                    <Experience />
                  </RevealSection>
                  <RevealSection>
                    <Contact />
                  </RevealSection>
                </>
              )}
            </Suspense>
          </div>
        )}
      </main>
      <Footer />
      {belowFoldReady && (
        <Suspense fallback={null}>
          <BackToTop />
        </Suspense>
      )}
      <WhatsAppButton />
    </Frame>
  )
}

export default App
