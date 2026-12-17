/**
 * CheckmarkDraw: success mark. The circle stroke closes first, then the tick draws itself.
 * Both strokes use pathLength=1 so the dash maths is the same at any size. With reduced motion it simply appears.
 * Reuse: <CheckmarkDraw play={status === 'success'} label="Ticket created" />. Set `play` false to reset.
 */
import { useEffect, useState } from 'react';
import { CSS_EASE, ms } from './tokens';

interface CheckmarkDrawProps {
  play: boolean;
  label: string;
  size?: number;
  className?: string;
}

const CIRCLE_S = 0.55;
const TICK_S = 0.32;
/** The tick starts just before the circle closes, so the two read as one gesture. */
const TICK_DELAY_S = CIRCLE_S - 0.08;

export function CheckmarkDraw({ play, label, size = 56, className = 'text-accent' }: CheckmarkDrawProps) {
  // Paint one frame undrawn before drawing, so it animates even when it mounts with play already true.
  const [isDrawn, setIsDrawn] = useState(false);
  useEffect(() => {
    if (!play) {
      setIsDrawn(false);
      return;
    }
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => setIsDrawn(true));
    });
    return () => cancelAnimationFrame(raf);
  }, [play]);

  const stroke = (duration: number, delay: number, ease: string) => ({
    strokeDasharray: 1,
    strokeDashoffset: isDrawn ? 0 : 1,
    // No transition on reset, so it snaps back to empty ready for the next success.
    transition: isDrawn ? `stroke-dashoffset ${ms(duration)} ${ease} ${ms(delay)}` : 'none',
  });

  return (
    <svg
      viewBox="0 0 52 52"
      width={size}
      height={size}
      role={play ? 'img' : undefined}
      aria-label={play ? label : undefined}
      aria-hidden={play ? undefined : true}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Rotated so the circle starts and ends at 12 o'clock. A hand-drawn feel: slow start, quick middle, soft landing. */}
      <circle cx="26" cy="26" r="23" pathLength={1} transform="rotate(-90 26 26)" style={stroke(CIRCLE_S, 0, CSS_EASE.inOut)} />
      <path d="M15.5 27.5 L22.5 34.5 L37 19" pathLength={1} style={stroke(TICK_S, TICK_DELAY_S, CSS_EASE.out)} />
    </svg>
  );
}
