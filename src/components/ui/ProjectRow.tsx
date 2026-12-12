import React, { useEffect, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from 'framer-motion'
import type { Project } from '../../data/projects'
import { useLanguage } from '../../hooks/useLanguage'
import { DURATIONS, gsap, GSAP_EASE, isFinePointer, prefersReducedMotion } from '../../lib/motion'
import { useMagnetic } from '../../lib/magnetic'

interface ProjectRowProps {
  project: Project
  index: number
}

const DesktopMotionCard: React.FC<{
  spacerRef: React.RefObject<HTMLDivElement | null>
  cardRef: React.RefObject<HTMLElement | null>
  index: number
  onMouseEnter: (e: React.MouseEvent<HTMLElement>) => void
  onMouseMove: (e: React.MouseEvent<HTMLElement>) => void
  children: React.ReactNode
}> = ({ spacerRef, cardRef, index, onMouseEnter, onMouseMove, children }) => {
  const { scrollYProgress } = useScroll({
    target: spacerRef,
    offset: ['start end', 'end start'],
  })
  const cardScale = useTransform(scrollYProgress, [0, 1], [1, 0.94])
  const cardOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.55])

  return (
    <motion.article
      ref={cardRef}
      onMouseEnter={onMouseEnter}
      onMouseMove={onMouseMove}
      style={
        {
          '--card-index': index,
          zIndex: index + 1,
          scale: cardScale,
          transformOrigin: 'top center',
        } as unknown as MotionStyle
      }
      className="v3-sticky-card v3-sticky-card-contain v3-spotlight-card v3-project-card-radius project-card min-h-0 p-4 lg:p-11"
    >
      <motion.div
        style={{ opacity: cardOpacity }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-10 items-center"
      >
        {children}
      </motion.div>
    </motion.article>
  )
}

const ProjectRowInner: React.FC<ProjectRowProps> = ({ project, index }) => {
  const { language } = useLanguage()
  const isArabic = language === 'ar'
  const reduce = useReducedMotion() ?? false
  const desktopFine = isFinePointer()
  const projectNumber = String(index + 1).padStart(2, '0')

  const cardRef = useRef<HTMLElement>(null)
  const spacerRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLAnchorElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const liveBtnRef = useRef<HTMLAnchorElement>(null)

  const spotlightRafRef = useRef<number>(0)
  const cardRectRef = useRef<{ left: number; top: number } | null>(null)
  const frameRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null)
  const scrollDeltaRef = useRef<number>(0)
  const tiltQuickRef = useRef<{
    rx: gsap.QuickToFunc
    ry: gsap.QuickToFunc
  } | null>(null)

  useMagnetic(liveBtnRef, Boolean(project.liveUrl))

  const useDesktopScrollMotion = desktopFine && !reduce

  const canHover = () => isFinePointer() && !prefersReducedMotion()

  useEffect(() => {
    return () => {
      if (spotlightRafRef.current) cancelAnimationFrame(spotlightRafRef.current)
    }
  }, [])

  // Single consolidated entrance timeline (parallax removed cleanly for steady 60fps scroll)
  useEffect(() => {
    const card = cardRef.current
    const title = titleRef.current
    const desc = descRef.current
    const frame = frameRef.current
    if (!card) return

    const reduceMotion = prefersReducedMotion()
    const isDesktop = isFinePointer()

    const ctx = gsap.context(() => {
      if (reduceMotion) {
        if (title) {
          gsap.fromTo(
            title,
            { opacity: 0 },
            {
              opacity: 1,
              duration: DURATIONS.micro,
              ease: GSAP_EASE.expoOut,
              scrollTrigger: { trigger: card, start: 'top 86%', once: true },
            }
          )
        }
        return
      }

      const tl = gsap.timeline({
        scrollTrigger: { trigger: card, start: 'top 86%', once: true },
      })

      if (title) {
        tl.fromTo(
          title,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: DURATIONS.standard, ease: GSAP_EASE.expoOut, clearProps: 'transform' },
          0
        )
      }

      if (desc) {
        tl.fromTo(
          desc,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: DURATIONS.standard, ease: GSAP_EASE.expoOut, clearProps: 'transform' },
          0.08
        )
      }

      if (frame) {
        tl.fromTo(
          frame,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: DURATIONS.standard, ease: GSAP_EASE.expoOut, clearProps: 'transform' },
          0.04
        )
      }

      if (isDesktop && frame) {
        gsap.set(frame, { transformPerspective: 1000 })
        tiltQuickRef.current = {
          rx: gsap.quickTo(frame, 'rotateX', { duration: 0.4, ease: GSAP_EASE.power3Out }),
          ry: gsap.quickTo(frame, 'rotateY', { duration: 0.4, ease: GSAP_EASE.power3Out }),
        }
      }
    }, cardRef)

    return () => {
      tiltQuickRef.current = null
      ctx.revert()
    }
  }, [language])

  // On touch devices, auto-scroll tall screenshot down once when card enters view
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (isFinePointer()) return
    if (prefersReducedMotion()) return

    const el = cardRef.current
    if (!el) return

    let timerId = 0
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry?.isIntersecting) return
        observer.disconnect()

        timerId = window.setTimeout(() => {
          const viewportEl = viewportRef.current
          const imgEl = imgRef.current
          if (!viewportEl || !imgEl) return
          const delta = Math.max(0, imgEl.offsetHeight - viewportEl.offsetHeight)
          if (delta > 4) {
            imgEl.style.transition = 'transform 7s ease-in-out'
            imgEl.style.transform = `translate3d(0, -${delta}px, 0)`
          }
        }, 450)
      },
      { threshold: 0.4 }
    )

    observer.observe(el)
    return () => {
      observer.disconnect()
      window.clearTimeout(timerId)
    }
  }, [])

  const handleCardEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHover()) return
    const rect = e.currentTarget.getBoundingClientRect()
    cardRectRef.current = { left: rect.left, top: rect.top }
  }

  const handleCardSpotlight = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHover()) return
    const el = e.currentTarget
    if (!cardRectRef.current) {
      const rect = el.getBoundingClientRect()
      cardRectRef.current = { left: rect.left, top: rect.top }
    }
    const mx = e.clientX - cardRectRef.current.left
    const my = e.clientY - cardRectRef.current.top
    if (spotlightRafRef.current) return
    spotlightRafRef.current = requestAnimationFrame(() => {
      spotlightRafRef.current = 0
      el.style.setProperty('--mx', `${mx}px`)
      el.style.setProperty('--my', `${my}px`)
    })
  }

  const handleFrameEnter = () => {
    if (!canHover()) return
    if (frameRef.current) {
      const rect = frameRef.current.getBoundingClientRect()
      frameRectRef.current = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      }
    }
    const viewportEl = viewportRef.current
    const imgEl = imgRef.current
    if (!viewportEl || !imgEl) return
    scrollDeltaRef.current = Math.max(0, imgEl.offsetHeight - viewportEl.offsetHeight)
    if (scrollDeltaRef.current > 4) {
      imgEl.style.transition = 'transform 6s ease-in-out'
      imgEl.style.transform = `translate3d(0, -${scrollDeltaRef.current}px, 0)`
    }
  }

  const handleFrameMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHover() || !frameRectRef.current || !tiltQuickRef.current) return
    const rect = frameRectRef.current
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    const rx = Math.max(-4, Math.min(4, -ny * 8))
    const ry = Math.max(-4, Math.min(4, nx * 8))
    tiltQuickRef.current.rx(rx)
    tiltQuickRef.current.ry(ry)
  }

  const handleFrameLeave = () => {
    frameRectRef.current = null
    if (tiltQuickRef.current) {
      tiltQuickRef.current.rx(0)
      tiltQuickRef.current.ry(0)
    }
    if (imgRef.current) {
      imgRef.current.style.transition = 'transform 0.9s ease-out'
      imgRef.current.style.transform = 'translate3d(0, 0, 0)'
    }
  }

  const cleanHost = project.liveUrl
    ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : `${project.id}.dev`

  const cardBody = (
    <>
      {/* Content Column */}
      <div className="order-2 lg:order-1 lg:col-span-5 space-y-2.5 lg:space-y-5 min-w-0">
        <div className="flex items-center justify-between gap-2 text-[10px] lg:text-[11px] font-bold uppercase tracking-[0.16em] lg:tracking-[0.18em]">
          <span className="text-[var(--v3-accent)] shrink-0">{projectNumber}</span>
          <span className="text-[var(--v3-muted)] truncate">{project.category[language]}</span>
        </div>

        <h3
          ref={titleRef}
          className={`text-[var(--v3-text)] tracking-tight leading-[0.95] text-[11vw] sm:text-[6vw] lg:text-[clamp(2.1rem,3.8vw,3.3rem)] ${
            isArabic ? 'font-arabic font-black leading-[1.12]' : 'font-display uppercase'
          }`}
        >
          {project.title}
        </h3>

        <p
          ref={descRef}
          className="text-[13px] lg:text-[15px] leading-snug lg:leading-relaxed text-[var(--v3-muted)] line-clamp-2 lg:line-clamp-none"
        >
          {project.description[language]}
        </p>

        {/* Stack Tags */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar lg:flex-wrap gap-1.5 lg:gap-2 pb-0.5 lg:pb-0">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="shrink-0 px-2.5 py-0.5 lg:px-3 lg:py-1 text-[10px] lg:text-[11px] font-semibold text-[var(--v3-muted)] bg-[var(--v3-card-elevated)] border border-[var(--v3-line)] v3-rounded-pill"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Pill Action Buttons */}
        <div className="flex flex-nowrap items-center gap-2.5 lg:gap-3 pt-1 lg:pt-2">
          {project.liveUrl && (
            <a
              ref={liveBtnRef}
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="v3-pill-btn v3-pill-btn-primary !h-[40px] !px-4 !text-[13px] lg:!h-[48px] lg:!px-[26px] lg:!text-[14px]"
            >
              <span>{isArabic ? 'معاينة حية' : 'Live demo'}</span>
              <span aria-hidden="true" className="rtl:inline-block rtl:-scale-x-100">
                ↗
              </span>
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="v3-pill-btn v3-pill-btn-outline !h-[40px] !px-4 !text-[13px] lg:!h-[48px] lg:!px-[26px] lg:!text-[14px]"
            >
              <span>{isArabic ? 'الكود المصدري' : 'Source'}</span>
            </a>
          )}
        </div>
      </div>

      {/* Browser Frame */}
      <div className="order-1 lg:order-2 lg:col-span-7 min-w-0">
        <div
          ref={frameRef}
          onMouseEnter={handleFrameEnter}
          onMouseMove={handleFrameMove}
          onMouseLeave={handleFrameLeave}
        >
          <div className="bg-[var(--v3-card-elevated)] border border-[var(--v3-line)] v3-rounded-frame overflow-hidden">
            <div className="px-3 lg:px-4 py-1.5 lg:py-2.5 border-b border-[var(--v3-line)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 lg:w-2.5 lg:h-2.5 bg-[var(--v3-line)] v3-rounded-dot inline-block" />
                <span className="w-2 h-2 lg:w-2.5 lg:h-2.5 bg-[var(--v3-line)] v3-rounded-dot inline-block" />
                <span className="w-2 h-2 lg:w-2.5 lg:h-2.5 bg-[var(--v3-line)] v3-rounded-dot inline-block" />
              </div>
              <div
                dir="ltr"
                className="flex-1 max-w-[340px] mx-auto px-2.5 py-0.5 lg:px-3 lg:py-1 bg-[var(--v3-bg)]/60 border border-[var(--v3-line)] v3-rounded-pill text-center text-[10px] lg:text-[11px] font-semibold text-[var(--v3-muted)] truncate"
              >
                {cleanHost}
              </div>
              <span className="w-4 lg:w-8 shrink-0" aria-hidden="true" />
            </div>

            <a
              ref={viewportRef}
              href={project.liveUrl || project.githubUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="block relative aspect-[16/10] w-full overflow-hidden bg-[var(--v3-bg)]"
            >
              <img
                ref={imgRef}
                src={project.image}
                srcSet={project.imageSrcSet}
                sizes="(max-width: 1023px) 92vw, 56vw"
                alt={`${project.title} preview`}
                width={project.imageWidth ?? 1600}
                height={project.imageHeight ?? 1000}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                decoding="async"
                className="w-full h-auto min-h-full object-cover object-top block"
              />
            </a>
          </div>
        </div>
      </div>
    </>
  )

  return (
    <>
      {useDesktopScrollMotion ? (
        <DesktopMotionCard
          spacerRef={spacerRef}
          cardRef={cardRef}
          index={index}
          onMouseEnter={handleCardEnter}
          onMouseMove={handleCardSpotlight}
        >
          {cardBody}
        </DesktopMotionCard>
      ) : (
        <article
          ref={cardRef}
          style={
            {
              '--card-index': index,
              zIndex: index + 1,
            } as React.CSSProperties
          }
          className="v3-sticky-card v3-sticky-card-contain v3-spotlight-card v3-project-card-radius project-card min-h-0 p-4 lg:p-11"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-10 items-center">
            {cardBody}
          </div>
        </article>
      )}
      <div
        ref={spacerRef}
        aria-hidden="true"
        className="h-[38vh] lg:h-16 last:h-0 pointer-events-none"
      />
    </>
  )
}

export const ProjectRow = React.memo(ProjectRowInner)
export default ProjectRow
