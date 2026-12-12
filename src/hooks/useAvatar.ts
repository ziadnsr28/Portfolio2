import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mood,
  ALL_MOODS,
  MOOD_PRIORITY,
  SetMoodOptions,
  AvatarBehaviors,
} from '../types/avatar';

interface ActiveMoodSource {
  mood: Mood;
  priority: number;
  source: string;
  expiresAt?: number;
}

const FAST_SCROLL_SPEED_THRESHOLD = 18; // pixels per frame equivalent
const INACTIVITY_TIMEOUT_MS = 15000;
const BLINK_DURATION_MS = 140;
const HOVER_RELEASE_DELAY_MS = 600;
const WOW_DURATION_MS = 700;

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getInitialTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
}

export function useAvatar(
  containerRef: React.RefObject<HTMLElement | null>,
  behaviors: AvatarBehaviors = {}
) {
  const {
    enableBlink = true,
    enableGaze = true,
    enableHover = true,
    enableTrigger = true,
    enableFastScroll = true,
    enableInactivity = true,
    enableParallax = true,
  } = behaviors;

  // Active sources map: key = source name
  const sourcesRef = useRef<Map<string, ActiveMoodSource>>(
    new Map([
      ['base', { mood: 'idle', priority: MOOD_PRIORITY.base, source: 'base' }],
    ])
  );
  const timersRef = useRef<{ [key: string]: number | undefined }>({});
  const rafIdRef = useRef<number | null>(null);

  const [currentMood, setCurrentMood] = useState<Mood>('idle');
  const [currentSource, setCurrentSource] = useState<string>('base');
  const [currentPriority, setCurrentPriority] = useState<number>(MOOD_PRIORITY.base);
  const [parallax, setParallax] = useState<{ x: number; y: number; rotate: number }>({
    x: 0,
    y: 0,
    rotate: 0,
  });

  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(getInitialReducedMotion);
  const [isTouchDevice] = useState<boolean>(getInitialTouchDevice);

  // Recalculate highest priority mood
  const recalculateMood = useCallback(() => {
    let highest: ActiveMoodSource = {
      mood: 'idle',
      priority: MOOD_PRIORITY.base,
      source: 'base',
    };

    const now = Date.now();
    for (const [key, src] of sourcesRef.current.entries()) {
      if (src.expiresAt && src.expiresAt <= now) {
        sourcesRef.current.delete(key);
        continue;
      }
      if (src.priority > highest.priority) {
        highest = src;
      }
    }

    setCurrentMood(highest.mood);
    setCurrentSource(highest.source);
    setCurrentPriority(highest.priority);
  }, []);

  // Imperative setMood API
  const setMood = useCallback(
    (mood: Mood, options: SetMoodOptions = {}) => {
      const priority = options.priority ?? MOOD_PRIORITY.manual;
      const source = options.source ?? 'manual';
      const duration = options.duration;

      if (timersRef.current[source]) {
        window.clearTimeout(timersRef.current[source]);
        timersRef.current[source] = undefined;
      }

      const expiresAt = duration ? Date.now() + duration : undefined;
      sourcesRef.current.set(source, { mood, priority, source, expiresAt });
      recalculateMood();

      if (duration) {
        timersRef.current[source] = window.setTimeout(() => {
          sourcesRef.current.delete(source);
          recalculateMood();
        }, duration);
      }
    },
    [recalculateMood]
  );

  const clearMoodSource = useCallback(
    (source: string) => {
      if (timersRef.current[source]) {
        window.clearTimeout(timersRef.current[source]);
        timersRef.current[source] = undefined;
      }
      sourcesRef.current.delete(source);
      recalculateMood();
    },
    [recalculateMood]
  );

  // Environment checks (reduced motion listener)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  // 1. Behavior: Inactivity timer (15s)
  useEffect(() => {
    if (typeof window === 'undefined' || !enableInactivity) return;

    const timers = timersRef.current;

    const resetInactivity = () => {
      clearMoodSource('inactivity');
      if (timers.inactivity) {
        window.clearTimeout(timers.inactivity);
      }
      timers.inactivity = window.setTimeout(() => {
        sourcesRef.current.set('inactivity', {
          mood: 'sleepy',
          priority: MOOD_PRIORITY.sleepy,
          source: 'inactivity',
        });
        recalculateMood();
      }, INACTIVITY_TIMEOUT_MS);
    };

    resetInactivity();
    const events = ['mousemove', 'keydown', 'scroll', 'touchstart', 'pointerdown'];
    events.forEach((ev) => window.addEventListener(ev, resetInactivity, { passive: true }));

    return () => {
      if (timers.inactivity) {
        window.clearTimeout(timers.inactivity);
      }
      events.forEach((ev) => window.removeEventListener(ev, resetInactivity));
    };
  }, [enableInactivity, clearMoodSource, recalculateMood]);

  // 2. Behavior: Random blink between 2.5s and 5s
  useEffect(() => {
    if (typeof window === 'undefined' || !enableBlink || isReducedMotion) return;

    let timeoutId: number;
    let isMounted = true;
    const timers = timersRef.current;
    const sources = sourcesRef.current;

    const scheduleNextBlink = () => {
      const delay = Math.random() * 2500 + 2500; // 2500 - 5000 ms
      timeoutId = window.setTimeout(() => {
        if (!isMounted) return;

        // Only blink if base is idle
        const baseSrc = sources.get('base');
        if (baseSrc && baseSrc.mood === 'idle') {
          sources.set('blink', {
            mood: 'blink',
            priority: MOOD_PRIORITY.blink,
            source: 'blink',
            expiresAt: Date.now() + BLINK_DURATION_MS,
          });
          recalculateMood();

          timers.blink = window.setTimeout(() => {
            sources.delete('blink');
            recalculateMood();
            scheduleNextBlink();
          }, BLINK_DURATION_MS);
        } else {
          scheduleNextBlink();
        }
      }, delay);
    };

    scheduleNextBlink();

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
      if (timers.blink) window.clearTimeout(timers.blink);
      sources.delete('blink');
    };
  }, [enableBlink, isReducedMotion, recalculateMood]);

  // 3. Behavior: Pointer gaze and parallax with hysteresis
  useEffect(() => {
    if (typeof window === 'undefined' || !enableGaze || isTouchDevice) return;

    let currentDirection: 'center' | 'left' | 'right' = 'center';

    const handlePointerMove = (e: PointerEvent) => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);

      rafIdRef.current = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const avatarCenterX = rect.left + rect.width / 2;
        const avatarCenterY = rect.top + rect.height / 2;

        const deltaX = e.clientX - avatarCenterX;
        const deltaY = e.clientY - avatarCenterY;
        const vpWidth = window.innerWidth;

        // Parallax calculation
        if (enableParallax && !isReducedMotion) {
          const normX = Math.max(-1, Math.min(1, deltaX / (vpWidth / 2)));
          const normY = Math.max(-1, Math.min(1, deltaY / (window.innerHeight / 2)));
          setParallax({
            x: normX * 6, // max 6px translate
            y: normY * 6,
            rotate: normX * 2, // max 2deg rotate
          });
        }

        // Gaze with hysteresis: threshold at 25% of viewport width
        // Enter threshold: 0.25 * vpWidth, exit threshold: 0.20 * vpWidth
        const enterThreshold = vpWidth * 0.25;
        const exitThreshold = vpWidth * 0.20;

        let newDir = currentDirection;
        if (currentDirection === 'center') {
          if (deltaX < -enterThreshold) {
            newDir = 'left';
          } else if (deltaX > enterThreshold) {
            newDir = 'right';
          }
        } else if (currentDirection === 'left') {
          if (deltaX > -exitThreshold) {
            newDir = deltaX > enterThreshold ? 'right' : 'center';
          }
        } else if (currentDirection === 'right') {
          if (deltaX < exitThreshold) {
            newDir = deltaX < -enterThreshold ? 'left' : 'center';
          }
        }

        if (newDir !== currentDirection) {
          currentDirection = newDir;
          const gazeMood: Mood =
            newDir === 'left' ? 'look-left' : newDir === 'right' ? 'look-right' : 'idle';

          sourcesRef.current.set('base', {
            mood: gazeMood,
            priority: MOOD_PRIORITY.base,
            source: 'base',
          });
          recalculateMood();
        }
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [enableGaze, enableParallax, isReducedMotion, isTouchDevice, containerRef, recalculateMood]);

  // 4. Behavior: Hover on avatar (wink)
  const handleMouseEnter = useCallback(() => {
    if (!enableHover || isTouchDevice) return;
    if (timersRef.current.hover) {
      window.clearTimeout(timersRef.current.hover);
      timersRef.current.hover = undefined;
    }
    sourcesRef.current.set('hover', {
      mood: 'wink',
      priority: MOOD_PRIORITY.hover,
      source: 'hover',
    });
    recalculateMood();
  }, [enableHover, isTouchDevice, recalculateMood]);

  const handleMouseLeave = useCallback(() => {
    if (!enableHover || isTouchDevice) return;
    timersRef.current.hover = window.setTimeout(() => {
      sourcesRef.current.delete('hover');
      recalculateMood();
    }, HOVER_RELEASE_DELAY_MS);
  }, [enableHover, isTouchDevice, recalculateMood]);

  // Touch tap handling (tap on avatar -> wink)
  const handleClick = useCallback(() => {
    if (isTouchDevice) {
      setMood('wink', { duration: 800, priority: MOOD_PRIORITY.hover, source: 'touch-tap' });
    }
  }, [isTouchDevice, setMood]);

  // 5. Behavior: Trigger elements via delegation (data-avatar-mood="<mood>")
  useEffect(() => {
    if (typeof document === 'undefined' || !enableTrigger) return;

    const sources = sourcesRef.current;

    const handleTriggerEnter = (e: Event) => {
      const target =
        e.target instanceof Element
          ? (e.target.closest('[data-avatar-mood]') as HTMLElement | null)
          : null;
      if (!target) return;
      const requested = target.getAttribute('data-avatar-mood') as Mood;
      if (ALL_MOODS.includes(requested)) {
        sources.set('trigger', {
          mood: requested,
          priority: MOOD_PRIORITY.hover,
          source: 'trigger',
        });
        recalculateMood();
      }
    };

    const handleTriggerLeave = (e: Event) => {
      const target =
        e.target instanceof Element
          ? (e.target.closest('[data-avatar-mood]') as HTMLElement | null)
          : null;
      if (!target) return;
      sources.delete('trigger');
      recalculateMood();
    };

    document.addEventListener('mouseenter', handleTriggerEnter, true);
    document.addEventListener('mouseleave', handleTriggerLeave, true);
    document.addEventListener('focusin', handleTriggerEnter, true);
    document.addEventListener('focusout', handleTriggerLeave, true);

    return () => {
      document.removeEventListener('mouseenter', handleTriggerEnter, true);
      document.removeEventListener('mouseleave', handleTriggerLeave, true);
      document.removeEventListener('focusin', handleTriggerEnter, true);
      document.removeEventListener('focusout', handleTriggerLeave, true);
      sources.delete('trigger');
    };
  }, [enableTrigger, recalculateMood]);

  // 6. Behavior: Fast scroll reaction (wow for 700ms)
  useEffect(() => {
    if (typeof window === 'undefined' || !enableFastScroll || isReducedMotion) return;

    let lastScrollY = window.scrollY;
    let lastScrollTime = Date.now();

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const currentTime = Date.now();
      const timeDiff = Math.max(1, currentTime - lastScrollTime);
      const dist = Math.abs(currentScrollY - lastScrollY);
      const speed = (dist / timeDiff) * 16.6; // speed per 60fps frame

      lastScrollY = currentScrollY;
      lastScrollTime = currentTime;

      if (speed > FAST_SCROLL_SPEED_THRESHOLD) {
        setMood('wow', {
          duration: WOW_DURATION_MS,
          priority: MOOD_PRIORITY.wow,
          source: 'scroll-wow',
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [enableFastScroll, isReducedMotion, setMood]);

  // Clean up all timers on unmount
  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      Object.values(activeTimers).forEach((id) => {
        if (id) window.clearTimeout(id);
      });
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  return {
    currentMood,
    currentSource,
    currentPriority,
    setMood,
    clearMoodSource,
    parallax,
    isReducedMotion,
    isTouchDevice,
    handlers: {
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      onClick: handleClick,
    },
  };
}
