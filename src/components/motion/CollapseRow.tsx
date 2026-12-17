/**
 * CollapseRow: folds a list row away (height and opacity together) so the rows below glide up instead of
 * jumping, and unfolds a restored row back into its slot. With reduced motion it is a quick fade.
 * Reuse (list of <ul>/<ol>):
 *   {rows.map(r => (
 *     <CollapseRow key={r.id} isExiting={r.id === deletingId} shouldAppear={r.id === restoredId} onExited={() => remove(r.id)}>
 *       …row…
 *     </CollapseRow>
 *   ))}
 * Put the space between rows inside the row (padding), not as margin or `gap`, so the fold leaves no gap behind.
 */
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { DURATION, EASE, useReducedMotion } from './tokens';

interface CollapseRowProps {
  isExiting: boolean;
  shouldAppear?: boolean;
  onExited: () => void;
  children: ReactNode;
}

export function CollapseRow({ isExiting, shouldAppear = false, onExited, children }: CollapseRowProps) {
  const ref = useRef<HTMLLIElement>(null);
  const reduced = useReducedMotion();
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;

  // Mount-only: a restored row unfolds from nothing back to its natural height.
  useLayoutEffect(() => {
    if (!shouldAppear || !ref.current) return;
    const from = reduced ? { opacity: 0 } : { height: 0, opacity: 0 };
    gsap.from(ref.current, { ...from, duration: reduced ? DURATION.fast : DURATION.base, ease: EASE.out, clearProps: 'height,opacity' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on mount by design
  }, []);

  useEffect(() => {
    if (!isExiting || !ref.current) return;
    const tween = reduced
      ? gsap.to(ref.current, { opacity: 0, duration: DURATION.fast, onComplete: () => onExitedRef.current() })
      : gsap.to(ref.current, { height: 0, opacity: 0, duration: DURATION.base, ease: EASE.inOut, onComplete: () => onExitedRef.current() });
    return () => {
      tween.kill();
    };
  }, [isExiting, reduced]);

  return (
    <li ref={ref} className="overflow-hidden" aria-hidden={isExiting || undefined}>
      {children}
    </li>
  );
}
