import { useState, useEffect, useRef, useCallback } from 'react';
import { Mood } from '../types/avatar';

export const INTRO_SESSION_KEY = 'ziad-portfolio-intro-played';

export type IntroScene =
  | 'darkness'   // 0.0s - 0.7s: dark, counter 0 -> 100
  | 'light'      // 0.7s - 1.5s: light reveals sleepy avatar
  | 'sleeping'   // 1.5s - 2.0s: sleepy with animated Zzz
  | 'waking'     // 2.0s - 2.5s: blink -> idle
  | 'surprise'   // 2.5s - 2.9s: wow
  | 'greeting'   // 2.9s - 3.3s: wave
  | 'completed'; // 3.3s+: reveal hero and remove overlay

function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) !== 'true';
  } catch {
    return false;
  }
}

export function useIntroController(onComplete?: () => void) {
  const [isPlaying, setIsPlaying] = useState<boolean>(shouldPlayIntro);
  const [currentScene, setCurrentScene] = useState<IntroScene>(() =>
    shouldPlayIntro() ? 'darkness' : 'completed'
  );
  const [currentMood, setCurrentMood] = useState<Mood>(() =>
    shouldPlayIntro() ? 'sleepy' : 'idle'
  );
  const [progress, setProgress] = useState<number>(0);

  const timersRef = useRef<number[]>([]);
  const hasWokenUpRef = useRef<boolean>(false);
  const isCompletedRef = useRef<boolean>(!shouldPlayIntro());

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const finishIntro = useCallback(() => {
    if (isCompletedRef.current) return;
    isCompletedRef.current = true;
    clearAllTimers();

    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
      } catch {
        // ignore
      }
    }

    setCurrentScene('completed');
    setCurrentMood('idle');
    setIsPlaying(false);
    onComplete?.();
  }, [clearAllTimers, onComplete]);

  const wakeUpEarly = useCallback(() => {
    if (hasWokenUpRef.current || isCompletedRef.current) return;
    if (currentScene !== 'darkness' && currentScene !== 'light' && currentScene !== 'sleeping') {
      return;
    }

    hasWokenUpRef.current = true;
    clearAllTimers();

    // Immediately trigger Scene 4: Waking
    setCurrentScene('waking');
    setCurrentMood('blink');

    const t1 = window.setTimeout(() => {
      setCurrentMood('idle');
    }, 180);

    // Scene 5: Surprise (wow)
    const t2 = window.setTimeout(() => {
      setCurrentScene('surprise');
      setCurrentMood('wow');
    }, 450);

    // Scene 6: Greeting (wave)
    const t3 = window.setTimeout(() => {
      setCurrentScene('greeting');
      setCurrentMood('wave');
    }, 850);

    // Scene 7: Reveal Hero
    const t4 = window.setTimeout(() => {
      finishIntro();
    }, 1450);

    timersRef.current.push(t1, t2, t3, t4);
  }, [currentScene, clearAllTimers, finishIntro]);

  // Initial timeline sequence
  useEffect(() => {
    if (!isPlaying || typeof window === 'undefined') return;

    // 1. Progress counter (000 to 100 in 650ms)
    const startTime = Date.now();
    const progressInterval = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / 650) * 100));
      setProgress(pct);
      if (pct >= 100) window.clearInterval(progressInterval);
    }, 30);

    // Scene 2: Light Awakening (at 700ms)
    const tLight = window.setTimeout(() => {
      setCurrentScene('light');
      setCurrentMood('sleepy');
    }, 700);

    // Scene 3: Sleeping with Zzz (at 1500ms)
    const tSleeping = window.setTimeout(() => {
      setCurrentScene('sleeping');
      setCurrentMood('sleepy');
    }, 1500);

    // Scene 4: Waking up (at 2000ms)
    const tWaking = window.setTimeout(() => {
      setCurrentScene('waking');
      setCurrentMood('blink');
      // Natural eye opening
      const tBlinkBack = window.setTimeout(() => {
        setCurrentMood('idle');
      }, 160);
      timersRef.current.push(tBlinkBack);
    }, 2000);

    // Scene 5: Surprise (at 2500ms)
    const tSurprise = window.setTimeout(() => {
      setCurrentScene('surprise');
      setCurrentMood('wow');
    }, 2500);

    // Scene 6: Greeting wave (at 2900ms)
    const tGreeting = window.setTimeout(() => {
      setCurrentScene('greeting');
      setCurrentMood('wave');
    }, 2900);

    // Scene 7: Hero Reveal (at 3350ms)
    const tHero = window.setTimeout(() => {
      finishIntro();
    }, 3350);

    // Maximum safety timeout (5 seconds)
    const tSafety = window.setTimeout(() => {
      finishIntro();
    }, 5000);

    timersRef.current.push(
      progressInterval,
      tLight,
      tSleeping,
      tWaking,
      tSurprise,
      tGreeting,
      tHero,
      tSafety
    );

    return () => {
      window.clearInterval(progressInterval);
      clearAllTimers();
    };
  }, [isPlaying, finishIntro, clearAllTimers]);

  // Activity listeners for early wake up during sleeping scenes
  useEffect(() => {
    if (!isPlaying || hasWokenUpRef.current) return;

    const handleActivity = () => {
      wakeUpEarly();
    };

    window.addEventListener('mousemove', handleActivity, { passive: true, once: true });
    window.addEventListener('keydown', handleActivity, { passive: true, once: true });
    window.addEventListener('touchstart', handleActivity, { passive: true, once: true });
    window.addEventListener('pointerdown', handleActivity, { passive: true, once: true });

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      window.removeEventListener('pointerdown', handleActivity);
    };
  }, [isPlaying, wakeUpEarly]);

  return {
    isPlaying,
    currentScene,
    currentMood,
    progress,
    skipIntro: finishIntro,
    wakeUpEarly,
  };
}
