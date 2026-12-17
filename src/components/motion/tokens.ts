/**
 * Shared motion tokens, so every transition in src/components/motion feels like one system.
 * GSAP takes seconds and named eases; CSS takes ms and the matching cubic-bezier curves.
 * Springs (`spring`) are for physical things (drop, settle, snap back); `out` is for reveals.
 */
import { REDUCED_MOTION, useMediaQuery } from '../../hooks/useMediaQuery';

export const DURATION = { fast: 0.18, base: 0.32, slow: 0.6 } as const;

export const EASE = {
  out: 'power4.out',
  inOut: 'power2.inOut',
  spring: 'back.out(1.5)',
} as const;

/** CSS twins of EASE, same curves. */
export const CSS_EASE = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

export const ms = (seconds: number) => `${Math.round(seconds * 1000)}ms`;

export function useReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION);
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION).matches;
}
