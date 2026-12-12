/**
 * Portfolio → Avatar contextual event bus.
 *
 * Production sections are not wired in Step 03. The test bench (and a
 * future integration) can call `notifyAvatarContext` without importing the rig.
 */

import type { AvatarContextEvent } from '../types/avatarEngine';

type ContextListener = (event: AvatarContextEvent) => void;

const listeners = new Set<ContextListener>();

export function notifyAvatarContext(event: AvatarContextEvent): void {
  listeners.forEach((listener) => listener(event));
}

export function subscribeAvatarContext(listener: ContextListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
