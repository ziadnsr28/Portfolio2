import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { subscribeAvatarContext } from '../lib/avatarContextBus';
import {
  AvatarBehaviorApi,
  AvatarBehaviorSnapshot,
  AvatarBehaviorState,
  AvatarContextId,
  AvatarExpression,
  BEHAVIOR_PRIORITY,
  CONTEXT_REACTIONS,
  FULL_BODY_OVERLAYS,
} from '../types/avatarEngine';

const GREETING_SMILE_MS = 420;
const GREETING_WAVE_MS = 1100;
const GREETING_HOLD_MS = 700;
const RETURN_MS = 280;
const POINTER_SETTLE_MS = 2200;
const THINKING_AFTER_MS = 5000;
const SLEEPY_AFTER_MS = 14000;
const HOVER_WINK_MS = 700;
const HOVER_COOLDOWN_MS = 9000;
const IDLE_SMILE_MIN = 10000;
const IDLE_SMILE_MAX = 22000;
const IDLE_SMILE_HOLD = 1400;
const LOOK_AWAY_MIN = 7000;
const LOOK_AWAY_MAX = 16000;
const LOOK_AWAY_HOLD = 900;
const SNAPSHOT_THROTTLE_MS = 80;

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function isOverlay(expression: AvatarExpression): boolean {
  return (FULL_BODY_OVERLAYS as readonly AvatarExpression[]).includes(expression);
}

export interface UseAvatarBehaviorOptions {
  autoPlayGreeting: boolean;
  enableIdleBehaviors: boolean;
  enableBlinking: boolean;
  enableBreathing: boolean;
  enableHeadTracking: boolean;
  enableEyeTracking: boolean;
  reducedMotion: boolean;
}

interface InternalBehavior {
  state: AvatarBehaviorState;
  expression: AvatarExpression;
  animation: string;
  trackingAllowed: boolean;
  interruptFloor: number;
  temporary: boolean;
  gazeBiasX: number;
  gazeBiasY: number;
}

const IDLE_BEHAVIOR: InternalBehavior = {
  state: 'idle',
  expression: 'idle',
  animation: 'idle',
  trackingAllowed: true,
  interruptFloor: BEHAVIOR_PRIORITY.idle,
  temporary: false,
  gazeBiasX: 0,
  gazeBiasY: 0,
};

export function useAvatarBehavior(
  options: UseAvatarBehaviorOptions
): {
  snapshot: AvatarBehaviorSnapshot;
  api: AvatarBehaviorApi;
  overlayExpression: AvatarExpression | null;
  mouthMorph: 'neutral' | 'happy';
  trackingAllowed: boolean;
  blinkAllowed: boolean;
  gazeBias: { x: number; y: number };
  idleMicroMovement: boolean;
} {
  const optionsRef = useRef(options);
  const behaviorRef = useRef<InternalBehavior>({ ...IDLE_BEHAVIOR });
  const timersRef = useRef<number[]>([]);
  const pointerActiveRef = useRef(false);
  const lastHoverWinkAtRef = useRef(0);
  const lastPointerAtRef = useRef(0);
  const snapshotRafRef = useRef<number | null>(null);
  const lastSnapshotPushRef = useRef(0);

  const [snapshot, setSnapshot] = useState<AvatarBehaviorSnapshot>(() =>
    buildSnapshot(IDLE_BEHAVIOR, options, false)
  );

  useEffect(() => {
    optionsRef.current = options;
  });

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, delay: number): number => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((item) => item !== id);
      fn();
    }, delay);
    timersRef.current.push(id);
    return id;
  }, []);

  const pushSnapshot = useCallback(
    (immediate = false) => {
      const publish = () => {
        lastSnapshotPushRef.current = performance.now();
        setSnapshot(
          buildSnapshot(behaviorRef.current, optionsRef.current, pointerActiveRef.current)
        );
      };

      if (immediate) {
        if (snapshotRafRef.current !== null) {
          cancelAnimationFrame(snapshotRafRef.current);
          snapshotRafRef.current = null;
        }
        publish();
        return;
      }

      const now = performance.now();
      if (now - lastSnapshotPushRef.current < SNAPSHOT_THROTTLE_MS) {
        if (snapshotRafRef.current === null) {
          snapshotRafRef.current = requestAnimationFrame(() => {
            snapshotRafRef.current = null;
            publish();
          });
        }
        return;
      }
      publish();
    },
    []
  );

  const applyBehavior = useCallback(
    (next: InternalBehavior, immediateSnapshot = true) => {
      behaviorRef.current = next;
      pushSnapshot(immediateSnapshot);
    },
    [pushSnapshot]
  );

  const settleAfterTemporary = useCallback(() => {
    applyBehavior({
      state: 'return_to_idle',
      expression: 'idle',
      animation: 'return-to-idle',
      trackingAllowed: true,
      interruptFloor: BEHAVIOR_PRIORITY.return_to_idle,
      temporary: true,
      gazeBiasX: 0,
      gazeBiasY: 0,
    });

    schedule(() => {
      const pointerActive = pointerActiveRef.current;
      const trackingOn =
        optionsRef.current.enableHeadTracking || optionsRef.current.enableEyeTracking;

      if (pointerActive && trackingOn && !optionsRef.current.reducedMotion) {
        applyBehavior({
          state: 'tracking',
          expression: 'idle',
          animation: 'pointer-tracking',
          trackingAllowed: true,
          interruptFloor: BEHAVIOR_PRIORITY.tracking,
          temporary: false,
          gazeBiasX: 0,
          gazeBiasY: 0,
        });
      } else {
        applyBehavior({ ...IDLE_BEHAVIOR });
      }
    }, RETURN_MS);
  }, [applyBehavior, schedule]);

  const canInterruptWith = useCallback((incomingPriority: number): boolean => {
    return incomingPriority >= behaviorRef.current.interruptFloor;
  }, []);

  const playGreeting = useCallback(() => {
    if (optionsRef.current.reducedMotion) {
      applyBehavior({
        state: 'intro_greeting',
        expression: 'happy',
        animation: 'greeting-reduced',
        trackingAllowed: false,
        interruptFloor: BEHAVIOR_PRIORITY.intro_greeting,
        temporary: true,
        gazeBiasX: 0,
        gazeBiasY: 0,
      });
      schedule(settleAfterTemporary, 240);
      return;
    }

    clearTimers();
    applyBehavior({
      state: 'intro_greeting',
      expression: 'happy',
      animation: 'greeting-smile',
      trackingAllowed: false,
      interruptFloor: BEHAVIOR_PRIORITY.intro_greeting,
      temporary: true,
      gazeBiasX: 0,
      gazeBiasY: 0,
    });

    schedule(() => {
      applyBehavior({
        state: 'intro_greeting',
        expression: 'wave',
        animation: 'greeting-wave',
        trackingAllowed: false,
        interruptFloor: BEHAVIOR_PRIORITY.intro_greeting,
        temporary: true,
        gazeBiasX: 0,
        gazeBiasY: 0,
      });
    }, GREETING_SMILE_MS);

    schedule(() => {
      applyBehavior({
        state: 'intro_greeting',
        expression: 'happy',
        animation: 'greeting-hold-smile',
        trackingAllowed: false,
        interruptFloor: BEHAVIOR_PRIORITY.intro_greeting,
        temporary: true,
        gazeBiasX: 0,
        gazeBiasY: 0,
      });
    }, GREETING_SMILE_MS + GREETING_WAVE_MS);

    schedule(
      settleAfterTemporary,
      GREETING_SMILE_MS + GREETING_WAVE_MS + GREETING_HOLD_MS
    );
  }, [applyBehavior, clearTimers, schedule, settleAfterTemporary]);

  const stopAndReset = useCallback(() => {
    clearTimers();
    pointerActiveRef.current = false;
    applyBehavior({ ...IDLE_BEHAVIOR, animation: 'reset' });
  }, [applyBehavior, clearTimers]);

  const triggerExpression = useCallback(
    (expression: AvatarExpression, durationMs = 1600) => {
      const priority = BEHAVIOR_PRIORITY.hover_reaction + 5;
      if (!canInterruptWith(priority)) return;

      clearTimers();
      applyBehavior({
        state: 'hover_reaction',
        expression,
        animation: `expression-${expression}`,
        trackingAllowed: !isOverlay(expression) && expression !== 'wave',
        interruptFloor: priority,
        temporary: true,
        gazeBiasX: 0,
        gazeBiasY: 0,
      });
      schedule(settleAfterTemporary, Math.max(400, durationMs));
    },
    [applyBehavior, canInterruptWith, clearTimers, schedule, settleAfterTemporary]
  );

  const triggerContext = useCallback(
    (id: AvatarContextId) => {
      const spec = CONTEXT_REACTIONS[id];
      const priority = BEHAVIOR_PRIORITY.contextual_reaction;
      if (!canInterruptWith(priority)) return;

      clearTimers();
      applyBehavior({
        state: id === 'experience' || id === 'skills' ? 'thinking' : 'contextual_reaction',
        expression: spec.expression,
        animation: spec.animation,
        trackingAllowed: !isOverlay(spec.expression),
        interruptFloor: priority,
        temporary: true,
        gazeBiasX: id === 'experience' ? 0.12 : 0,
        gazeBiasY: id === 'experience' ? 0.18 : 0,
      });
      schedule(settleAfterTemporary, spec.durationMs);
    },
    [applyBehavior, canInterruptWith, clearTimers, schedule, settleAfterTemporary]
  );

  const playCelebration = useCallback(() => {
    const priority = BEHAVIOR_PRIORITY.celebration;
    if (!canInterruptWith(priority)) return;
    clearTimers();
    applyBehavior({
      state: 'celebration',
      expression: 'happy',
      animation: 'celebration-smile',
      trackingAllowed: true,
      interruptFloor: priority,
      temporary: true,
      gazeBiasX: 0,
      gazeBiasY: 0,
    });
    schedule(() => {
      applyBehavior({
        state: 'celebration',
        expression: 'wink',
        animation: 'celebration-wink',
        trackingAllowed: false,
        interruptFloor: priority,
        temporary: true,
        gazeBiasX: 0,
        gazeBiasY: 0,
      });
    }, 700);
    schedule(settleAfterTemporary, 1400);
  }, [applyBehavior, canInterruptWith, clearTimers, schedule, settleAfterTemporary]);

  const returnToIdle = useCallback(() => {
    if (!canInterruptWith(BEHAVIOR_PRIORITY.return_to_idle)) {
      if (behaviorRef.current.state === 'intro_greeting') return;
    }
    clearTimers();
    settleAfterTemporary();
  }, [canInterruptWith, clearTimers, settleAfterTemporary]);

  const notifyPointerActivity = useCallback(
    (active: boolean) => {
      pointerActiveRef.current = active;
      if (active) lastPointerAtRef.current = performance.now();

      const current = behaviorRef.current;
      if (!current.trackingAllowed) {
        pushSnapshot(false);
        return;
      }
      if (optionsRef.current.reducedMotion) {
        pushSnapshot(false);
        return;
      }

      if (active && current.state !== 'tracking' && current.state !== 'hover_reaction') {
        const currentPriority = BEHAVIOR_PRIORITY[current.state];
        if (!canInterruptWith(BEHAVIOR_PRIORITY.tracking)) return;
        if (current.temporary && currentPriority > BEHAVIOR_PRIORITY.tracking) return;

        applyBehavior({
          state: 'tracking',
          expression: current.expression === 'sleepy' ? 'idle' : current.expression,
          animation: 'pointer-tracking',
          trackingAllowed: true,
          interruptFloor: BEHAVIOR_PRIORITY.tracking,
          temporary: false,
          gazeBiasX: 0,
          gazeBiasY: 0,
        });
      }
    },
    [applyBehavior, canInterruptWith, pushSnapshot]
  );

  const notifyHover = useCallback(
    (inside: boolean) => {
      if (!inside) return;
      if (optionsRef.current.reducedMotion) return;
      if (!optionsRef.current.enableIdleBehaviors) return;

      const now = performance.now();
      if (now - lastHoverWinkAtRef.current < HOVER_COOLDOWN_MS) return;
      if (!canInterruptWith(BEHAVIOR_PRIORITY.hover_reaction)) return;
      if (behaviorRef.current.temporary && behaviorRef.current.state === 'intro_greeting') {
        return;
      }

      lastHoverWinkAtRef.current = now;
      clearTimers();
      applyBehavior({
        state: 'hover_reaction',
        expression: 'wink',
        animation: 'hover-wink',
        trackingAllowed: false,
        interruptFloor: BEHAVIOR_PRIORITY.hover_reaction,
        temporary: true,
        gazeBiasX: 0,
        gazeBiasY: 0,
      });
      schedule(settleAfterTemporary, HOVER_WINK_MS);
    },
    [applyBehavior, canInterruptWith, clearTimers, schedule, settleAfterTemporary]
  );

  const getSnapshot = useCallback(
    () => buildSnapshot(behaviorRef.current, optionsRef.current, pointerActiveRef.current),
    []
  );

  const api: AvatarBehaviorApi = useMemo(
    () => ({
      playGreeting,
      stopAndReset,
      triggerExpression,
      triggerContext,
      playCelebration,
      returnToIdle,
      notifyPointerActivity,
      notifyHover,
      getSnapshot,
    }),
    [
      playGreeting,
      stopAndReset,
      triggerExpression,
      triggerContext,
      playCelebration,
      returnToIdle,
      notifyPointerActivity,
      notifyHover,
      getSnapshot,
    ]
  );

  // Auto greeting on mount. Re-renders do not retrigger; remount does.
  const autoPlayedRef = useRef(false);
  useEffect(() => {
    if (!options.autoPlayGreeting || autoPlayedRef.current) return;
    autoPlayedRef.current = true;
    playGreeting();
  }, [options.autoPlayGreeting, playGreeting]);

  // Contextual event bus
  useEffect(() => {
    return subscribeAvatarContext((event) => {
      triggerContext(event.id);
    });
  }, [triggerContext]);

  // Pointer settle → thinking → sleepy, plus idle flavor scheduling
  useEffect(() => {
    if (options.reducedMotion) return;

    const intervalId = window.setInterval(() => {
      const opts = optionsRef.current;
      const current = behaviorRef.current;
      const elapsed = performance.now() - lastPointerAtRef.current;
      const pointerActive = pointerActiveRef.current;

      if (!current.trackingAllowed) return;
      if (current.temporary && current.state !== 'thinking') return;

      if (!pointerActive && current.state === 'tracking' && elapsed > POINTER_SETTLE_MS) {
        if (canInterruptWith(BEHAVIOR_PRIORITY.idle)) {
          applyBehavior({ ...IDLE_BEHAVIOR, animation: 'settle-idle' });
        }
        return;
      }

      if (!opts.enableIdleBehaviors) return;

      if (
        !pointerActive &&
        (current.state === 'idle' || current.state === 'thinking') &&
        elapsed > SLEEPY_AFTER_MS
      ) {
        if (current.expression !== 'sleepy' && canInterruptWith(BEHAVIOR_PRIORITY.thinking)) {
          applyBehavior({
            state: 'thinking',
            expression: 'sleepy',
            animation: 'idle-sleepy',
            trackingAllowed: true,
            interruptFloor: BEHAVIOR_PRIORITY.thinking,
            temporary: false,
            gazeBiasX: 0.05,
            gazeBiasY: 0.22,
          });
        }
        return;
      }

      if (
        !pointerActive &&
        current.state === 'idle' &&
        elapsed > THINKING_AFTER_MS &&
        current.expression !== 'sleepy'
      ) {
        if (canInterruptWith(BEHAVIOR_PRIORITY.thinking)) {
          applyBehavior({
            state: 'thinking',
            expression: 'idle',
            animation: 'idle-thinking',
            trackingAllowed: true,
            interruptFloor: BEHAVIOR_PRIORITY.thinking,
            temporary: false,
            gazeBiasX: 0.08,
            gazeBiasY: 0.1,
          });
        }
      }
    }, 400);

    return () => window.clearInterval(intervalId);
  }, [applyBehavior, canInterruptWith, options.reducedMotion]);

  // Occasional idle smile / look-away (varied intervals, never while scripted)
  useEffect(() => {
    if (options.reducedMotion || !options.enableIdleBehaviors) return;

    let cancelled = false;
    let smileTimer = 0;
    let lookTimer = 0;

    const armSmile = () => {
      smileTimer = window.setTimeout(() => {
        if (cancelled) return;
        const current = behaviorRef.current;
        const canFlavor =
          !current.temporary &&
          (current.state === 'idle' || current.state === 'tracking') &&
          current.expression === 'idle';
        if (canFlavor) {
          applyBehavior({
            ...current,
            expression: 'happy',
            animation: 'idle-smile',
            temporary: true,
            interruptFloor: Math.max(current.interruptFloor, BEHAVIOR_PRIORITY.idle),
          });
          schedule(() => {
            const latest = behaviorRef.current;
            if (latest.animation === 'idle-smile') {
              applyBehavior({
                ...latest,
                expression: 'idle',
                animation: latest.state === 'tracking' ? 'pointer-tracking' : 'idle',
                temporary: false,
                interruptFloor: BEHAVIOR_PRIORITY[latest.state],
              });
            }
          }, IDLE_SMILE_HOLD);
        }
        if (!cancelled) armSmile();
      }, randomBetween(IDLE_SMILE_MIN, IDLE_SMILE_MAX));
    };

    const armLook = () => {
      lookTimer = window.setTimeout(() => {
        if (cancelled) return;
        const current = behaviorRef.current;
        const canLook =
          !current.temporary &&
          current.state === 'idle' &&
          current.expression === 'idle' &&
          !pointerActiveRef.current;
        if (canLook) {
          const dir = Math.random() < 0.5 ? -1 : 1;
          applyBehavior({
            ...current,
            animation: 'idle-look-away',
            gazeBiasX: dir * (0.45 + Math.random() * 0.35),
            gazeBiasY: (Math.random() - 0.5) * 0.25,
            temporary: true,
            interruptFloor: BEHAVIOR_PRIORITY.idle,
          });
          schedule(() => {
            const latest = behaviorRef.current;
            if (latest.animation === 'idle-look-away') {
              applyBehavior({
                ...IDLE_BEHAVIOR,
                animation: 'idle-look-return',
              });
            }
          }, LOOK_AWAY_HOLD);
        }
        if (!cancelled) armLook();
      }, randomBetween(LOOK_AWAY_MIN, LOOK_AWAY_MAX));
    };

    armSmile();
    armLook();

    return () => {
      cancelled = true;
      window.clearTimeout(smileTimer);
      window.clearTimeout(lookTimer);
    };
  }, [applyBehavior, options.enableIdleBehaviors, options.reducedMotion, schedule]);

  useEffect(() => {
    const timers = timersRef;
    const raf = snapshotRafRef;
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, []);

  // Keep snapshot flags in sync when option toggles change.
  useEffect(() => {
    pushSnapshot(true);
  }, [
    options.enableIdleBehaviors,
    options.enableBlinking,
    options.enableBreathing,
    options.enableHeadTracking,
    options.enableEyeTracking,
    options.reducedMotion,
    pushSnapshot,
  ]);

  const expression = snapshot.expression;
  const overlayExpression = isOverlay(expression) ? expression : null;
  const mouthMorph: 'neutral' | 'happy' =
    expression === 'happy' && !overlayExpression ? 'happy' : 'neutral';
  const trackingAllowed = snapshot.trackingEnabled && !overlayExpression;
  const blinkAllowed =
    options.enableBlinking &&
    !overlayExpression &&
    snapshot.state !== 'intro_greeting';
  const idleMicroMovement =
    options.enableIdleBehaviors &&
    !options.reducedMotion &&
    !overlayExpression &&
    (snapshot.state === 'idle' || snapshot.state === 'thinking') &&
    !snapshot.trackingActive;

  return {
    snapshot,
    api,
    overlayExpression,
    mouthMorph,
    trackingAllowed,
    blinkAllowed,
    gazeBias: {
      x: snapshot.gazeBiasX,
      y: snapshot.gazeBiasY,
    },
    idleMicroMovement,
  };
}

function buildSnapshot(
  behavior: InternalBehavior,
  options: UseAvatarBehaviorOptions,
  pointerActive: boolean
): AvatarBehaviorSnapshot {
  return {
    state: behavior.state,
    expression: behavior.expression,
    activeAnimation: behavior.animation,
    priority: BEHAVIOR_PRIORITY[behavior.state],
    trackingEnabled: behavior.trackingAllowed,
    trackingActive: pointerActive && behavior.trackingAllowed,
    temporaryBehavior: behavior.temporary,
    idleEnabled: options.enableIdleBehaviors,
    blinkingEnabled: options.enableBlinking,
    breathingEnabled: options.enableBreathing,
    headTrackingEnabled: options.enableHeadTracking,
    eyeTrackingEnabled: options.enableEyeTracking,
    reducedMotion: options.reducedMotion,
    gazeBiasX: behavior.gazeBiasX,
    gazeBiasY: behavior.gazeBiasY,
  };
}
