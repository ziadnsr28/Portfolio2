/**
 * Avatar Engine 2.0 — Step 03 behavior types.
 *
 * Priority (higher wins):
 *  100 critical          — stop/reset, unmount, reduced-motion lock
 *   80 intro_greeting    — scripted welcome; not interrupted by pointer
 *   70 return_to_idle    — safe unwind after a temporary behavior
 *   60 celebration       — brief positive flourish
 *   50 contextual        — section/interaction reactions
 *   40 hover_reaction    — direct avatar hover
 *   30 thinking          — relaxed attention after pointer settles
 *   20 tracking          — live pointer follow
 *   10 idle              — breathing, blinks, micro-gestures
 */

export type AvatarBehaviorState =
  | 'intro_greeting'
  | 'idle'
  | 'tracking'
  | 'hover_reaction'
  | 'contextual_reaction'
  | 'thinking'
  | 'celebration'
  | 'return_to_idle';

export const BEHAVIOR_PRIORITY: Record<AvatarBehaviorState | 'critical', number> = {
  idle: 10,
  tracking: 20,
  thinking: 30,
  hover_reaction: 40,
  contextual_reaction: 50,
  celebration: 60,
  return_to_idle: 70,
  intro_greeting: 80,
  critical: 100,
};

export type AvatarExpression =
  | 'idle'
  | 'happy'
  | 'wow'
  | 'wink'
  | 'sleepy'
  | 'shades'
  | 'laptop'
  | 'wave';

/** Expressions that require a full-body artwork overlay (no extracted face/arm layers). */
export const FULL_BODY_OVERLAYS = [
  'wow',
  'wink',
  'sleepy',
  'shades',
  'laptop',
  'wave',
] as const;

export type FullBodyOverlay = (typeof FULL_BODY_OVERLAYS)[number];

export type AvatarContextId =
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'contact'
  | 'cv'
  | 'experience';

export interface AvatarContextEvent {
  id: AvatarContextId;
  reason?: string;
}

export interface AvatarBehaviorSnapshot {
  state: AvatarBehaviorState;
  expression: AvatarExpression;
  activeAnimation: string;
  priority: number;
  trackingEnabled: boolean;
  trackingActive: boolean;
  temporaryBehavior: boolean;
  idleEnabled: boolean;
  blinkingEnabled: boolean;
  breathingEnabled: boolean;
  headTrackingEnabled: boolean;
  eyeTrackingEnabled: boolean;
  reducedMotion: boolean;
  gazeBiasX: number;
  gazeBiasY: number;
}

export interface AvatarBehaviorApi {
  playGreeting: () => void;
  stopAndReset: () => void;
  triggerExpression: (expression: AvatarExpression, durationMs?: number) => void;
  triggerContext: (id: AvatarContextId) => void;
  playCelebration: () => void;
  returnToIdle: () => void;
  notifyPointerActivity: (active: boolean) => void;
  notifyHover: (inside: boolean) => void;
  getSnapshot: () => AvatarBehaviorSnapshot;
}

export interface ContextReactionSpec {
  expression: AvatarExpression;
  durationMs: number;
  animation: string;
}

export const CONTEXT_REACTIONS: Record<AvatarContextId, ContextReactionSpec> = {
  hero: { expression: 'happy', durationMs: 1800, animation: 'context-hero-welcome' },
  about: { expression: 'happy', durationMs: 1600, animation: 'context-about-friendly' },
  skills: { expression: 'laptop', durationMs: 2400, animation: 'context-skills-laptop' },
  projects: { expression: 'wow', durationMs: 1400, animation: 'context-projects-interest' },
  contact: { expression: 'happy', durationMs: 1600, animation: 'context-contact-encourage' },
  cv: { expression: 'happy', durationMs: 1800, animation: 'context-cv-professional' },
  experience: { expression: 'idle', durationMs: 1400, animation: 'context-experience-attention' },
};
