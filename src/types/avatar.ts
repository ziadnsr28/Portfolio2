export type Mood =
  | 'idle'
  | 'blink'
  | 'wink'
  | 'happy'
  | 'wow'
  | 'sleepy'
  | 'look-left'
  | 'look-right'
  | 'shades'
  | 'wave'
  | 'laptop';

export const ALL_MOODS: readonly Mood[] = [
  'idle',
  'blink',
  'wink',
  'happy',
  'wow',
  'sleepy',
  'look-left',
  'look-right',
  'shades',
  'wave',
  'laptop',
] as const;

/**
 * Mood Priorities: Higher wins.
 * - sleepy (10): Inactivity fallback after 15s idle
 * - base (20): Default idle or gaze direction (look-left / look-right)
 * - blink (30): Transient eye blink (140ms)
 * - hover (40): Direct avatar hover (wink) or delegated trigger elements
 * - wow (50): Fast scroll reaction (700ms)
 * - manual (60): Imperative setMood override
 */
export const MOOD_PRIORITY = {
  sleepy: 10,
  base: 20,
  blink: 30,
  hover: 40,
  wow: 50,
  manual: 60,
} as const;

export type MoodPriorityName = keyof typeof MOOD_PRIORITY;

export interface SetMoodOptions {
  duration?: number;
  priority?: number;
  source?: string;
}

export interface AvatarBehaviors {
  enableBlink?: boolean;
  enableGaze?: boolean;
  enableHover?: boolean;
  enableTrigger?: boolean;
  enableFastScroll?: boolean;
  enableInactivity?: boolean;
  enableParallax?: boolean;
}

export interface AvatarProps extends AvatarBehaviors {
  className?: string;
  size?: number | string;
  onMoodChange?: (mood: Mood, source: string, priority: number) => void;
}
