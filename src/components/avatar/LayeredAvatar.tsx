/**
 * LayeredAvatar.tsx
 *
 * A hierarchical 2D character rig built from extracted avatar layers.
 * Provides continuous animations: breathing, eye tracking, blinking, hair physics.
 *
 * This is an ISOLATED component — does NOT replace the existing Avatar Engine.
 * Uses GSAP (already installed) for all continuous animations.
 */

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { gsap } from 'gsap';

// ─── Layer Z-ordering (bottom to top) ────────────────────────────
// 1. Torso (body, shoulders)
// 2. Head Base (skin, ears, hair back, jaw, eyes)
// 3. Eyelids (blink overlay)
// 4. Mouth morphs (happy overlay)

const LAYER_PATHS = {
  torso: '/avatar/layers/torso.webp',
  headBase: '/avatar/layers/head-base.webp',
  eyelids: '/avatar/layers/eyelids.webp',
  mouthHappy: '/avatar/layers/mouth-happy.webp',
} as const;

// Canvas dimensions matching all layers
const CANVAS_W = 921;
const CANVAS_H = 1152;

// ─── Animation Constants ─────────────────────────────────────────
const BREATHING_PERIOD = 3.2; // seconds
const BREATHING_SCALE_Y = 0.004; // subtle vertical expansion
const BREATHING_TRANSLATE_Y = 2; // px up/down

const HEAD_TRACK_MAX_PX = 8; // max head subtle offset (X)
const HEAD_TRACK_MAX_Y = 3.5; // max head subtle offset (Y)
const HEAD_TRACK_ROTATE = 1.8; // deg

const BLINK_INTERVAL_MIN = 2500; // ms
const BLINK_INTERVAL_MAX = 5000; // ms
const BLINK_DURATION = 140; // ms

// ─── Props ───────────────────────────────────────────────────────
export interface LayeredAvatarProps {
  className?: string;
  size?: number | string;
  enableBreathing?: boolean;
  enableBlinking?: boolean;
  enableHeadMovement?: boolean;
  enableHairPhysics?: boolean;
  /** Optional mood to show mouth morph overlay */
  mouthMorph?: 'neutral' | 'happy';
}

export const LayeredAvatar: React.FC<LayeredAvatarProps> = ({
  className = '',
  size = '100%',
  enableBreathing = true,
  enableBlinking = true,
  enableHeadMovement = true,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  enableHairPhysics: _enableHairPhysics = true,
  mouthMorph = 'neutral',
}) => {
  // Layer refs for GSAP animation targets
  const containerRef = useRef<HTMLDivElement>(null);
  const torsoRef = useRef<HTMLImageElement>(null);
  const headGroupRef = useRef<HTMLDivElement>(null);
  const eyelidsRef = useRef<HTMLImageElement>(null);
  const mouthHappyRef = useRef<HTMLImageElement>(null);

  // State
  const [isBlinking, setIsBlinking] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Track loaded images
  const [failedLayers, setFailedLayers] = useState<Set<string>>(() => new Set());

  const handleLayerError = useCallback((layerName: string) => {
    console.warn(`[LayeredAvatar] Failed to load layer: ${layerName}`);
    setFailedLayers(prev => new Set(prev).add(layerName));
  }, []);

  // ─── Reduced motion listener ────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // ─── 1. BREATHING ANIMATION ─────────────────────────────────
  useEffect(() => {
    const torsoEl = torsoRef.current;
    if (!enableBreathing || isReducedMotion || !torsoEl) return;

    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    tl.to(torsoEl, {
      scaleY: 1 + BREATHING_SCALE_Y,
      y: -BREATHING_TRANSLATE_Y,
      duration: BREATHING_PERIOD / 2,
      ease: 'sine.inOut',
      transformOrigin: 'center bottom',
    });

    return () => {
      tl.kill();
      gsap.set(torsoEl, { scaleY: 1, y: 0 });
    };
  }, [enableBreathing, isReducedMotion]);

  // ─── 2. HEAD MOVEMENT / PARALLAX (cursor tracking) ──────────
  useEffect(() => {
    const headEl = headGroupRef.current;
    if (!enableHeadMovement || isReducedMotion) return;
    if (typeof window === 'undefined' || !headEl) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!containerRef.current || !headEl) return;

      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.35;

      const normX = (e.clientX - centerX) / (window.innerWidth / 2);
      const normY = (e.clientY - centerY) / (window.innerHeight / 2);

      const clampedX = Math.max(-1, Math.min(1, normX));
      const clampedY = Math.max(-1, Math.min(1, normY));

      gsap.to(headEl, {
        x: clampedX * HEAD_TRACK_MAX_PX,
        y: clampedY * HEAD_TRACK_MAX_Y,
        rotation: clampedX * HEAD_TRACK_ROTATE,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: true,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      gsap.set(headEl, { x: 0, y: 0, rotation: 0 });
    };
  }, [enableHeadMovement, isReducedMotion]);

  // ─── 3. BLINKING (random interval) ─────────────────────────
  useEffect(() => {
    if (!enableBlinking || isReducedMotion) return;

    let timeoutId: number;
    let isMounted = true;

    const scheduleBlink = () => {
      const delay = BLINK_INTERVAL_MIN + Math.random() * (BLINK_INTERVAL_MAX - BLINK_INTERVAL_MIN);
      timeoutId = window.setTimeout(() => {
        if (!isMounted) return;

        setIsBlinking(true);
        window.setTimeout(() => {
          if (isMounted) {
            setIsBlinking(false);
            scheduleBlink();
          }
        }, BLINK_DURATION);
      }, delay);
    };

    scheduleBlink();

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [enableBlinking, isReducedMotion]);

  // ─── Render ─────────────────────────────────────────────────
  const containerStyle: React.CSSProperties = {
    width: typeof size === 'number' ? `${size}px` : size,
    aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
    position: 'relative',
    overflow: 'hidden',
  };

  const layerStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    objectPosition: 'bottom center',
    pointerEvents: 'none',
    userSelect: 'none',
  };

  return (
    <div
      ref={containerRef}
      className={`select-none ${className}`}
      style={containerStyle}
      role="img"
      aria-label="Animated cartoon avatar of Ziad"
    >
      {/* Layer 1: Torso & Body (Z: 10) */}
      <img
        ref={torsoRef}
        src={LAYER_PATHS.torso}
        alt=""
        aria-hidden="true"
        style={{ ...layerStyle, zIndex: 10 }}
        width={CANVAS_W}
        height={CANVAS_H}
        loading="eager"
        onError={() => handleLayerError('torso')}
      />

      {/* Layer 2-4: Head Group (moves together for head tracking) */}
      <div
        ref={headGroupRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 20,
          transformOrigin: 'center 60%', // pivot at neck area
          willChange: enableHeadMovement && !isReducedMotion ? 'transform' : 'auto',
        }}
      >
        {/* Layer 2: Head Base — skin, ears, jaw, eyes (Z: 20) */}
        <img
          src={LAYER_PATHS.headBase}
          alt=""
          aria-hidden="true"
          style={{ ...layerStyle, zIndex: 20 }}
          width={CANVAS_W}
          height={CANVAS_H}
          loading="eager"
          onError={() => handleLayerError('headBase')}
        />

        {/* Layer 3: Eyelids — blink overlay (Z: 30) */}
        <img
          ref={eyelidsRef}
          src={LAYER_PATHS.eyelids}
          alt=""
          aria-hidden="true"
          style={{
            ...layerStyle,
            zIndex: 30,
            opacity: isBlinking ? 1 : 0,
            transition: isReducedMotion ? 'none' : `opacity ${BLINK_DURATION / 2}ms ease-in-out`,
          }}
          width={CANVAS_W}
          height={CANVAS_H}
          loading="eager"
          onError={() => handleLayerError('eyelids')}
        />

        {/* Layer 4: Mouth Morph — happy overlay (Z: 35) */}
        <img
          ref={mouthHappyRef}
          src={LAYER_PATHS.mouthHappy}
          alt=""
          aria-hidden="true"
          style={{
            ...layerStyle,
            zIndex: 35,
            opacity: mouthMorph === 'happy' ? 1 : 0,
            transition: 'opacity 200ms ease-in-out',
          }}
          width={CANVAS_W}
          height={CANVAS_H}
          loading="eager"
          onError={() => handleLayerError('mouthHappy')}
        />
      </div>

      {/* Debug: show failed layers */}
      {failedLayers.size > 0 && (
        <div
          style={{
            position: 'absolute',
            bottom: 4,
            left: 4,
            zIndex: 100,
            background: 'rgba(255,0,0,0.7)',
            color: 'white',
            fontSize: 10,
            padding: '2px 6px',
            borderRadius: 4,
            fontFamily: 'monospace',
          }}
        >
          Missing: {Array.from(failedLayers).join(', ')}
        </div>
      )}
    </div>
  );
};

export default LayeredAvatar;

