/**
 * LayeredAvatar.tsx
 *
 * Avatar Engine 2.0 — Hierarchical 2D/2.5D Character Rig
 * Step 03: coordinated behavior, expressions, greeting, and idle intelligence.
 */

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { gsap } from 'gsap';
import { useAvatarBehavior } from '../../hooks/useAvatarBehavior';
import {
  AvatarBehaviorApi,
  AvatarBehaviorSnapshot,
  FULL_BODY_OVERLAYS,
} from '../../types/avatarEngine';

const LAYER_PATHS = {
  torso: '/avatar/layers/torso.webp',
  headBase: '/avatar/layers/head-base.webp',
  pupils: '/avatar/layers/pupils.webp',
  eyelids: '/avatar/layers/eyelids.webp',
  mouthHappy: '/avatar/layers/mouth-happy.webp',
} as const;

const OVERLAY_PATHS: Record<(typeof FULL_BODY_OVERLAYS)[number], string> = {
  wow: '/avatar/wow.webp',
  wink: '/avatar/wink.webp',
  sleepy: '/avatar/sleepy.webp',
  shades: '/avatar/shades.webp',
  laptop: '/avatar/laptop.webp',
  wave: '/avatar/wave.webp',
};

const CANVAS_W = 921;
const CANVAS_H = 1152;

const BREATHING_PERIOD = 3.2;
const BREATHING_SCALE_Y = 0.005;
const BREATHING_TRANSLATE_Y = 2.5;

const HEAD_MAX_ROTATE_Y = 14.0;
const HEAD_MAX_ROTATE_X = 11.0;
const HEAD_MAX_ROTATE_Z = 3.5;
const HEAD_MAX_X = 12.0;
const HEAD_MAX_Y = 8.0;

const EYE_MAX_X = 7.5;
const EYE_MAX_Y = 5.0;

const BLINK_INTERVAL_MIN = 2500;
const BLINK_INTERVAL_MAX = 5200;
const BLINK_DURATION = 140;

export interface AvatarTrackingState {
  pointerX: number;
  pointerY: number;
  active: boolean;
  direction: string;
  applied: {
    headRotateY: number;
    headRotateX: number;
    headRotateZ: number;
    headX: number;
    headY: number;
    pupilX: number;
    pupilY: number;
  };
}

export interface LayeredAvatarHandle extends AvatarBehaviorApi {
  getBehaviorSnapshot: () => AvatarBehaviorSnapshot;
}

export interface LayeredAvatarProps {
  className?: string;
  size?: number | string;
  enableBreathing?: boolean;
  enableHeadMovement?: boolean;
  enableEyeTracking?: boolean;
  enableBlinking?: boolean;
  enableIdleBehaviors?: boolean;
  autoPlayGreeting?: boolean;
  reducedMotionMode?: 'auto' | 'force' | 'off';
  forcedDirection?: { x: number; y: number } | null;
  lockHead?: boolean;
  lockEyes?: boolean;
  zoomMode?: 'full' | 'eyes';
  onTrackingChange?: (state: AvatarTrackingState) => void;
  onBehaviorChange?: (state: AvatarBehaviorSnapshot) => void;
}

function getSystemReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const LayeredAvatar = forwardRef<LayeredAvatarHandle, LayeredAvatarProps>(
  function LayeredAvatar(
    {
      className = '',
      size = '100%',
      enableBreathing = true,
      enableHeadMovement = true,
      enableEyeTracking = true,
      enableBlinking = true,
      enableIdleBehaviors = true,
      autoPlayGreeting = true,
      reducedMotionMode = 'auto',
      forcedDirection = null,
      lockHead = false,
      lockEyes = false,
      zoomMode = 'full',
      onTrackingChange,
      onBehaviorChange,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const torsoRef = useRef<HTMLImageElement>(null);
    const headGroupRef = useRef<HTMLDivElement>(null);
    const pupilsRef = useRef<HTMLImageElement>(null);
    const idleTweenRef = useRef<gsap.core.Tween | null>(null);

    const [systemReducedMotion, setSystemReducedMotion] = useState(getSystemReducedMotion);
    const [isBlinking, setIsBlinking] = useState(false);
    const [failedLayers, setFailedLayers] = useState<Set<string>>(() => new Set());

    const isReducedMotion =
      reducedMotionMode === 'force' ||
      (reducedMotionMode === 'auto' && systemReducedMotion);

    const {
      snapshot,
      api,
      overlayExpression,
      mouthMorph,
      trackingAllowed,
      blinkAllowed,
      gazeBias,
      idleMicroMovement,
    } = useAvatarBehavior({
      autoPlayGreeting,
      enableIdleBehaviors,
      enableBlinking,
      enableBreathing,
      enableHeadTracking: enableHeadMovement,
      enableEyeTracking,
      reducedMotion: isReducedMotion,
    });

    const onTrackingChangeRef = useRef(onTrackingChange);
    const onBehaviorChangeRef = useRef(onBehaviorChange);
    const apiRef = useRef(api);
    const trackingAllowedRef = useRef(trackingAllowed);
    const gazeBiasRef = useRef(gazeBias);

    useEffect(() => {
      onTrackingChangeRef.current = onTrackingChange;
      onBehaviorChangeRef.current = onBehaviorChange;
      apiRef.current = api;
      trackingAllowedRef.current = trackingAllowed;
      gazeBiasRef.current = gazeBias;
    });

    useImperativeHandle(
      ref,
      () => ({
        ...api,
        getBehaviorSnapshot: () => api.getSnapshot(),
      }),
      [api]
    );

    useEffect(() => {
      onBehaviorChangeRef.current?.(snapshot);
    }, [snapshot]);

    useEffect(() => {
      if (typeof window === 'undefined') return;
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const handler = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }, []);

    const handleLayerError = useCallback((layerName: string) => {
      console.warn(`[LayeredAvatar] Failed to load layer: ${layerName}`);
      setFailedLayers((prev) => new Set(prev).add(layerName));
    }, []);

    useEffect(() => {
      FULL_BODY_OVERLAYS.forEach((mood) => {
        const img = new Image();
        img.src = OVERLAY_PATHS[mood];
      });
    }, []);

    // ─── 1. Breathing (torso only; skipped during full-body overlays) ───
    useEffect(() => {
      const torsoEl = torsoRef.current;
      if (!enableBreathing || isReducedMotion || !torsoEl || overlayExpression) return;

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
    }, [enableBreathing, isReducedMotion, overlayExpression]);

    // ─── 2. Head + eye tracking, coordinated with behavior ───
    useEffect(() => {
      const headEl = headGroupRef.current;
      const pupilsEl = pupilsRef.current;
      const container = containerRef.current;
      if (!container) return;

      const headRotYTo = headEl
        ? gsap.quickTo(headEl, 'rotationY', { duration: 0.38, ease: 'power2.out' })
        : null;
      const headRotXTo = headEl
        ? gsap.quickTo(headEl, 'rotationX', { duration: 0.38, ease: 'power2.out' })
        : null;
      const headRotZTo = headEl
        ? gsap.quickTo(headEl, 'rotationZ', { duration: 0.38, ease: 'power2.out' })
        : null;
      const headXTo = headEl
        ? gsap.quickTo(headEl, 'x', { duration: 0.38, ease: 'power2.out' })
        : null;
      const headYTo = headEl
        ? gsap.quickTo(headEl, 'y', { duration: 0.38, ease: 'power2.out' })
        : null;
      const pupilXTo = pupilsEl
        ? gsap.quickTo(pupilsEl, 'x', { duration: 0.18, ease: 'power2.out' })
        : null;
      const pupilYTo = pupilsEl
        ? gsap.quickTo(pupilsEl, 'y', { duration: 0.18, ease: 'power2.out' })
        : null;

      const computeDirectionName = (nx: number, ny: number): string => {
        const threshold = 0.22;
        const absX = Math.abs(nx);
        const absY = Math.abs(ny);
        if (absX < threshold && absY < threshold) return 'center (neutral)';
        let dir = '';
        if (ny < -threshold) dir += 'top-';
        else if (ny > threshold) dir += 'bottom-';
        if (nx < -threshold) dir += 'left';
        else if (nx > threshold) dir += 'right';
        return dir.replace(/-$/, '') || 'center (neutral)';
      };

      const applyTracking = (normX: number, normY: number, active: boolean) => {
        idleTweenRef.current?.kill();
        idleTweenRef.current = null;

        const bias = gazeBiasRef.current;
        const x = Math.max(-1, Math.min(1, normX + bias.x));
        const y = Math.max(-1, Math.min(1, normY + bias.y));

        const allowHead = enableHeadMovement && !lockHead && trackingAllowedRef.current && !isReducedMotion;
        const allowEyes = enableEyeTracking && !lockEyes && trackingAllowedRef.current && !isReducedMotion;

        const targetHeadRotY = allowHead ? x * HEAD_MAX_ROTATE_Y : 0;
        const targetHeadRotX = allowHead ? -y * HEAD_MAX_ROTATE_X : 0;
        const targetHeadRotZ = allowHead ? x * HEAD_MAX_ROTATE_Z : 0;
        const targetHeadX = allowHead ? x * HEAD_MAX_X : 0;
        const targetHeadY = allowHead ? y * HEAD_MAX_Y : 0;

        let targetPupilX = allowEyes ? x * EYE_MAX_X : 0;
        let targetPupilY = allowEyes ? y * EYE_MAX_Y : 0;
        const eyeRad = Math.hypot(targetPupilX / EYE_MAX_X, targetPupilY / EYE_MAX_Y);
        if (eyeRad > 1.0) {
          targetPupilX /= eyeRad;
          targetPupilY /= eyeRad;
        }

        if (headRotYTo) headRotYTo(targetHeadRotY);
        if (headRotXTo) headRotXTo(targetHeadRotX);
        if (headRotZTo) headRotZTo(targetHeadRotZ);
        if (headXTo) headXTo(targetHeadX);
        if (headYTo) headYTo(targetHeadY);
        if (pupilXTo) pupilXTo(targetPupilX);
        if (pupilYTo) pupilYTo(targetPupilY);

        onTrackingChangeRef.current?.({
          pointerX: x,
          pointerY: y,
          active,
          direction: computeDirectionName(x, y),
          applied: {
            headRotateY: targetHeadRotY,
            headRotateX: targetHeadRotX,
            headRotateZ: targetHeadRotZ,
            headX: targetHeadX,
            headY: targetHeadY,
            pupilX: targetPupilX,
            pupilY: targetPupilY,
          },
        });
      };

      if (isReducedMotion) {
        applyTracking(0, 0, false);
        return;
      }

      if (forcedDirection) {
        applyTracking(forcedDirection.x, forcedDirection.y, true);
        apiRef.current.notifyPointerActivity(true);
        return;
      }

      const handlePointerMove = (e: PointerEvent) => {
        if (!trackingAllowedRef.current) {
          apiRef.current.notifyPointerActivity(false);
          return;
        }

        const rect = container.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height * 0.42;
        const normX = Math.max(-1, Math.min(1, (e.clientX - centerX) / (window.innerWidth * 0.4)));
        const normY = Math.max(-1, Math.min(1, (e.clientY - centerY) / (window.innerHeight * 0.4)));

        applyTracking(normX, normY, true);
        apiRef.current.notifyPointerActivity(true);
      };

      const handlePointerLeave = () => {
        applyTracking(gazeBiasRef.current.x, gazeBiasRef.current.y, false);
        apiRef.current.notifyPointerActivity(false);
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('mouseleave', handlePointerLeave);

      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('mouseleave', handlePointerLeave);
      };
    }, [
      enableHeadMovement,
      enableEyeTracking,
      lockHead,
      lockEyes,
      forcedDirection,
      isReducedMotion,
      trackingAllowed,
    ]);

    // Neutralize pose when tracking is suspended (greeting / overlays).
    useEffect(() => {
      if (trackingAllowed && !overlayExpression) return;
      const headEl = headGroupRef.current;
      const pupilsEl = pupilsRef.current;
      idleTweenRef.current?.kill();
      if (headEl) {
        gsap.to(headEl, {
          rotationY: 0,
          rotationX: 0,
          rotationZ: 0,
          x: 0,
          y: 0,
          duration: isReducedMotion ? 0 : 0.35,
          ease: 'power2.out',
        });
      }
      if (pupilsEl) {
        gsap.to(pupilsEl, {
          x: 0,
          y: 0,
          duration: isReducedMotion ? 0 : 0.2,
          ease: 'power2.out',
        });
      }
    }, [trackingAllowed, overlayExpression, isReducedMotion]);

    // Apply idle gaze bias when pointer is not driving tracking.
    useEffect(() => {
      if (overlayExpression || isReducedMotion || !trackingAllowed) return;
      const headEl = headGroupRef.current;
      const pupilsEl = pupilsRef.current;
      if (!headEl || !pupilsEl) return;
      if (snapshot.trackingActive) return;

      const x = gazeBias.x;
      const y = gazeBias.y;
      gsap.to(headEl, {
        rotationY: x * HEAD_MAX_ROTATE_Y,
        rotationX: -y * HEAD_MAX_ROTATE_X,
        rotationZ: x * HEAD_MAX_ROTATE_Z,
        x: x * HEAD_MAX_X,
        y: y * HEAD_MAX_Y,
        duration: 0.55,
        ease: 'power2.out',
      });
      gsap.to(pupilsEl, {
        x: x * EYE_MAX_X,
        y: y * EYE_MAX_Y,
        duration: 0.28,
        ease: 'power2.out',
      });
    }, [
      gazeBias.x,
      gazeBias.y,
      overlayExpression,
      isReducedMotion,
      trackingAllowed,
      snapshot.trackingActive,
    ]);

    // Subtle idle head drift (killed as soon as tracking applies).
    useEffect(() => {
      const headEl = headGroupRef.current;
      if (!headEl || !idleMicroMovement || !enableHeadMovement || lockHead) return;

      let timeoutId = 0;
      let cancelled = false;

      const scheduleDrift = () => {
        timeoutId = window.setTimeout(() => {
          if (cancelled || !headEl) return;
          const nx = (Math.random() - 0.5) * 0.28;
          const ny = (Math.random() - 0.5) * 0.18;
          idleTweenRef.current?.kill();
          idleTweenRef.current = gsap.to(headEl, {
            rotationY: nx * HEAD_MAX_ROTATE_Y,
            rotationX: -ny * HEAD_MAX_ROTATE_X,
            rotationZ: nx * HEAD_MAX_ROTATE_Z,
            duration: 1.6,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: 1,
          });
          if (!cancelled) scheduleDrift();
        }, 5000 + Math.random() * 7000);
      };

      scheduleDrift();
      return () => {
        cancelled = true;
        window.clearTimeout(timeoutId);
        idleTweenRef.current?.kill();
        idleTweenRef.current = null;
      };
    }, [idleMicroMovement, enableHeadMovement, lockHead]);

    // ─── 3. Blinking (suppressed during overlays and greeting) ───
    useEffect(() => {
      if (!blinkAllowed || isReducedMotion) return;

      let timeoutId: number;
      let secondaryId: number | undefined;
      let isMounted = true;

      const triggerBlink = (onDone: () => void) => {
        setIsBlinking(true);
        timeoutId = window.setTimeout(() => {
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
            if (Math.random() < 0.15) {
              secondaryId = window.setTimeout(() => {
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
        if (secondaryId !== undefined) window.clearTimeout(secondaryId);
        setIsBlinking(false);
      };
    }, [blinkAllowed, isReducedMotion]);

    useEffect(() => {
      const headEl = headGroupRef.current;
      const pupilsEl = pupilsRef.current;
      const torsoEl = torsoRef.current;
      return () => {
        idleTweenRef.current?.kill();
        if (headEl) gsap.killTweensOf(headEl);
        if (pupilsEl) gsap.killTweensOf(pupilsEl);
        if (torsoEl) gsap.killTweensOf(torsoEl);
      };
    }, []);

    const isZoomedEyes = zoomMode === 'eyes';
    const overlayActive = overlayExpression !== null;
    const rigOpacity = overlayActive ? 0 : 1;
    const overlayFade = isReducedMotion ? 'none' : 'opacity 220ms ease-in-out';

    const containerStyle: React.CSSProperties = {
      width: typeof size === 'number' ? `${size}px` : size,
      aspectRatio: isZoomedEyes ? '170 / 90' : `${CANVAS_W} / ${CANVAS_H}`,
      position: 'relative',
      overflow: 'hidden',
      perspective: '1000px',
      transformStyle: 'preserve-3d',
    };

    const layerStyle: React.CSSProperties = {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      objectPosition: isZoomedEyes ? '49% 34%' : 'bottom center',
      transform: isZoomedEyes ? 'scale(3.5)' : 'none',
      transformOrigin: isZoomedEyes ? '49% 34%' : 'center center',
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
        onPointerEnter={() => api.notifyHover(true)}
        onPointerLeave={() => api.notifyHover(false)}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: rigOpacity,
            transition: overlayFade,
          }}
        >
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

          <div
            ref={headGroupRef}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              transformOrigin: '50% 47.3%',
              transformStyle: 'preserve-3d',
              willChange: enableHeadMovement && !isReducedMotion ? 'transform' : 'auto',
            }}
          >
            <img
              src={LAYER_PATHS.headBase}
              alt=""
              aria-hidden="true"
              style={{ ...layerStyle, zIndex: 21 }}
              width={CANVAS_W}
              height={CANVAS_H}
              loading="eager"
              onError={() => handleLayerError('headBase')}
            />
            <img
              ref={pupilsRef}
              src={LAYER_PATHS.pupils}
              alt=""
              aria-hidden="true"
              style={{
                ...layerStyle,
                zIndex: 25,
                willChange: enableEyeTracking && !isReducedMotion ? 'transform' : 'auto',
              }}
              width={CANVAS_W}
              height={CANVAS_H}
              loading="eager"
              onError={() => handleLayerError('pupils')}
            />
            <img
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
            <img
              src={LAYER_PATHS.mouthHappy}
              alt=""
              aria-hidden="true"
              style={{
                ...layerStyle,
                zIndex: 35,
                opacity: mouthMorph === 'happy' ? 1 : 0,
                transition: isReducedMotion ? 'none' : 'opacity 200ms ease-in-out',
              }}
              width={CANVAS_W}
              height={CANVAS_H}
              loading="eager"
              onError={() => handleLayerError('mouthHappy')}
            />
          </div>
        </div>

        {FULL_BODY_OVERLAYS.map((mood) => (
          <img
            key={mood}
            src={OVERLAY_PATHS[mood]}
            alt=""
            aria-hidden="true"
            style={{
              ...layerStyle,
              zIndex: 60,
              opacity: overlayExpression === mood ? 1 : 0,
              transition: overlayFade,
            }}
            width={CANVAS_W}
            height={CANVAS_H}
            loading="eager"
            onError={() => handleLayerError(mood)}
          />
        ))}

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
  }
);

export default LayeredAvatar;
