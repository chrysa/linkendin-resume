import { useSyncExternalStore } from 'react';

/**
 * One answer to "should things move?", from the system setting and the site's accessibility panel.
 * CSS has its own rules; this is for the animations driven by code.
 */
const QUERY = '(prefers-reduced-motion: reduce)';
const listeners = new Set<() => void>();
let chosen = false;

export function setReducedMotion(value: boolean): void {
  chosen = value;
  listeners.forEach((notify) => notify());
}

export function prefersReducedMotion(): boolean {
  return chosen || Boolean(window.matchMedia?.(QUERY)?.matches);
}

function subscribe(notify: () => void): () => void {
  const system = window.matchMedia?.(QUERY);
  listeners.add(notify);
  system?.addEventListener?.('change', notify);
  return () => {
    listeners.delete(notify);
    system?.removeEventListener?.('change', notify);
  };
}

export function useReducedMotionPreference(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion);
}

export function scrollToElement(element: Element | null | undefined): void {
  element?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}
