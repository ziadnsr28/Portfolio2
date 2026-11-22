/**
 * LayeredAvatar.tsx
 *
 * Avatar Engine 2.0 — Hierarchical 2D Character Rig
 *
 * Features:
 * - Anatomically clean layer boundaries: zero seams, zero horizontal gaps, zero artifacts.
 * - Stable, continuous 2D mouse tracking using GSAP quickTo (8 directions + smooth neutral return).
 * - Multi-axis head & neck parallax with natural pivot point at (460px, 520px).
 * - Natural breathing loop with subtle torso expansion and secondary motion.
 * - Organic blinking cycle with randomized timing and occasional double-blinks.
 * - Smooth mouth morph transitions (neutral <-> happy).
 * - Full reduced-motion compliance and resource cleanup.
 */

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { gsap } from 'gsap';

// ─── Layer Paths ────────────────────────────────────────────────
const LAYER_PATHS = {
  torso: '/avatar/layers/torso.webp',
  headBase: '/avatar/layers/head-base.webp',
  eyelids: '/avatar/layers/eyelids.webp',
  mouthHappy: '/avatar/layers/mouth-happy.webp',
} as const;

// Canvas native dimensions
const CANVAS_W = 921;
const CANVAS_H = 1152;

// ─── Animation Calibration Constants ────────────────────────────
// Idle breathing
const BREATHING_PERIOD = 3.2; // seconds
const BREATHING_SCALE_Y = 0.005; // 0.5% vertical chest expansion
const BREATHING_TRANSLATE_Y = 2.5; // px

// Mouse tracking ranges (expressive yet anatomically anchored at neck)
const TRACK_MAX_X = 6.5; // px head X translation
const TRACK_MAX_Y = 4.5; // px head Y translation
const TRACK_MAX_ROTATE = 3.2; // degrees head rotation
const TRACK_PERSPECTIVE_Y = 0.01; // subtle perspective scale when looking up/down

// Blinking timing
const BLINK_INTERVAL_MIN = 2500; // ms
const BLINK_INTERVAL_MAX = 5200; // ms
const BLINK_DURATION = 140; // ms

// ─── Component Props ────────────────────────────────────────────
export interface LayeredAvatarProps {
  className?: string;
  size?: number | string;
  enableBreathing?: boolean;
  enableHeadMovement?: boolean;
  enableBlinking?: boolean;
  /** Optional mood for mouth morph */
  mouthMorph?: 'neutral' | 'happy';
  /** Callback notifying pointer tracking updates */
  onTrackingChange?: (trackingState: { x: number; y: number; active: boolean; direction: string }) => void;
}

export const LayeredAvatar: React.FC<LayeredAvatarProps> = ({
  className = '',
  size = '100%',
  enableBreathing = true,
  enableHeadMovement = true,
  enableBlinking = true,
  mouthMorph = 'neutral',
  onTrackingChange,
}) => {
  // DOM element references
  const containerRef = useRef<HTMLDivElement>(null);
  const torsoRef = useRef<HTMLImageElement>(null);
  const headGroupRef = useRef<HTMLDivElement>(null);
  const eyelidsRef = useRef<HTMLImageElement>(null);
  const mouthHappyRef = useRef<HTMLImageElement>(null);

  // States
  const [isBlinking, setIsBlinking] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [failedLayers, setFailedLayers] = useState<Set<string>>(() => new Set());

  // Listen for reduced motion changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleLayerError = useCallback((layerName: string) => {
    console.warn(`[LayeredAvatar] Failed to load layer: ${layerName}`);
    setFailedLayers(prev => new Set(prev).add(layerName));
  }, []);

  // ─── 1. NATURAL IDLE BREATHING ────────────────────────────────
  useEffect(() => {
    const torsoEl = torsoRef.current;
    if (!enableBreathing || isReducedMotion || !torsoEl) return;

    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    tl.to(torsoEl, {
      scaleY: 1 + BREATHING_SCALE_Y,
      y: -BREATHING_TRANSLATE_Y,
      duration: BREATHING_PERIOD / 2,
      ease: 'sine.inOut',
      transformOrigin: '50% 100%',
    });

    return () => {
      tl.kill();
      gsap.set(torsoEl, { scaleY: 1, y: 0 });
    };
  }, [enableBreathing, isReducedMotion]);

  // ─── 2. STABLE, HIGH-PERFORMANCE MOUSE TRACKING (quickTo) ──────
  useEffect(() => {
    const headEl = headGroupRef.current;
    const container = containerRef.current;

    if (!enableHeadMovement || isReducedMotion || !headEl || !container) return;

    // Use GSAP quickTo for zero-accumulation, smooth 60fps interpolation
    const headXTo = gsap.quickTo(headEl, 'x', { duration: 0.35, ease: 'power2.out' });
    const headYTo = gsap.quickTo(headEl, 'y', { duration: 0.35, ease: 'power2.out' });
    const headRotTo = gsap.quickTo(headEl, 'rotation', { duration: 0.35, ease: 'power2.out' });
    const headScaleTo = gsap.quickTo(headEl, 'scale', { duration: 0.35, ease: 'power2.out' });

    const computeDirectionName = (nx: number, ny: number): string => {
      const threshold = 0.25;
      const absX = Math.abs(nx);
      const absY = Math.abs(ny);

      if (absX < threshold && absY < threshold) return 'center';

      let dir = '';
      if (ny < -threshold) dir += 'top-';
      else if (ny > threshold) dir += 'bottom-';

      if (nx < -threshold) dir += 'left';
      else if (nx > threshold) dir += 'right';

      return dir.replace(/-$/, '') || 'center';
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.42; // eye/head level

      // Normalized coordinates relative to avatar center (-1 to +1)
      const normX = Math.max(-1, Math.min(1, (e.clientX - centerX) / (window.innerWidth * 0.4)));
      const normY = Math.max(-1, Math.min(1, (e.clientY - centerY) / (window.innerHeight * 0.4)));

      // Apply quickTo targets (natural neck rotation + subtle elevation)
      headXTo(normX * TRACK_MAX_X);
      headYTo(normY * TRACK_MAX_Y);
      headRotTo(normX * TRACK_MAX_ROTATE);
      headScaleTo(1 - normY * TRACK_PERSPECTIVE_Y);

      onTrackingChange?.({
        x: normX,
        y: normY,
        active: true,
        direction: computeDirectionName(normX, normY),
      });
    };

    const handlePointerLeave = () => {
      // Smoothly return to neutral
      headXTo(0);
      headYTo(0);
      headRotTo(0);
      headScaleTo(1);

      onTrackingChange?.({
        x: 0,
        y: 0,
        active: false,
        direction: 'center (neutral)',
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      gsap.set(headEl, { x: 0, y: 0, rotation: 0, scale: 1 });
    };
  }, [enableHeadMovement, isReducedMotion, onTrackingChange]);

  // ─── 3. ORGANIC BLINKING CYCLE (Random + Double Blinks) ───────
  useEffect(() => {
    if (!enableBlinking || isReducedMotion) return;

    let timeoutId: number;
    let isMounted = true;

    const triggerBlink = (onDone: () => void) => {
      setIsBlinking(true);
      window.setTimeout(() => {
        if (!isMounted) return;
        setIsBlinking(false);
        onDone();
      }, BLINK_DURATION);
    };

    const scheduleNextBlink = () => {
      const delay = BLINK_INTERVAL_MIN + Math.random() * (BLINK_INTERVAL_MAX - BLINK_INTERVAL_MIN);
      timeoutId = window.setTimeout(() => {
        if (!isMounted) return;

        triggerBlink(() => {
          // 15% probability of a quick double-blink (natural human ocular reflex)
          if (Math.random() < 0.15) {
            window.setTimeout(() => {
              if (!isMounted) return;
              triggerBlink(scheduleNextBlink);
            }, 90);
          } else {
            scheduleNextBlink();
          }
        });
      }, delay);
    };

    scheduleNextBlink();

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [enableBlinking, isReducedMotion]);

  // ─── STYLES & RENDERING ───────────────────────────────────────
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
      aria-label="Interactive layered cartoon avatar of Ziad"
    >
      {/* LAYER 1: Torso, shoulders, arms, chest & dark collar underlay (Z: 10) */}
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

      {/* LAYER 2: Head Group — pivots at neck (460px, 520px) (Z: 20) */}
      <div
        ref={headGroupRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 20,
          transformOrigin: '50% 45.14%', // exactly (460px, 520px) on 921x1152 canvas
          willChange: enableHeadMovement && !isReducedMotion ? 'transform' : 'auto',
        }}
      >
        {/* Layer 2a: Head Base — Hair, forehead, eyes, ears, jaw, beard */}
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

        {/* Layer 2b: Eyelids overlay for 140ms blinks */}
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

        {/* Layer 2c: Mouth Morph overlay (Happy Smile) */}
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

      {/* Debug: missing asset warning */}
      {failedLayers.size > 0 && (
        <div
          style={{
            position: 'absolute',
            bottom: 4,
            left: 4,
            zIndex: 100,
            background: 'rgba(239, 68, 68, 0.9)',
            color: '#fff',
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
