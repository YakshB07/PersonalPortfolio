/**
 * DecodeText: a headline scrambles through random glyphs, then resolves left to right (~750ms), once,
 * when it first scrolls into view. The real text is always in the DOM underneath, so screen readers
 * and copy/paste get the actual words; the scramble is an aria-hidden overlay.
 * Reuse: <DecodeText as="h2" text="Cell 3 is back online" className="text-4xl font-semibold" />
 * To replay it, change its `key`.
 */
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './tokens';

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=?/';
const TOTAL_MS = 750;
/** Share of the run spent fully scrambled before the first letter locks in. */
const LEAD = 0.25;
/** Glyphs re-roll at most this often, so the scramble reads as texture, not strobe. */
const FRAME_MS = 45;

interface DecodeTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
}

function scramble(text: string, progress: number): string {
  return [...text]
    .map((ch, i) => {
      if (ch === ' ' || progress >= LEAD + (1 - LEAD) * (i / text.length)) return ch;
      return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    })
    .join('');
}

export function DecodeText({ text, as: Tag = 'h2', id, className = '' }: DecodeTextProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  // null = finished (or reduced motion): show the real text. '' = waiting to enter the viewport.
  const [overlay, setOverlay] = useState<string | null>(reduced ? null : '');

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) {
      setOverlay(null);
      return;
    }
    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        let lastFrame = 0;
        const tick = (now: number) => {
          const progress = (now - start) / TOTAL_MS;
          if (progress >= 1) {
            setOverlay(null);
            return;
          }
          if (now - lastFrame >= FRAME_MS) {
            lastFrame = now;
            setOverlay(scramble(text, progress));
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, reduced]);

  return (
    <Tag ref={ref} id={id} className={`relative ${className}`}>
      <span className={overlay === null ? '' : 'opacity-0'}>{text}</span>
      {overlay !== null && (
        <span aria-hidden="true" className="absolute inset-0">
          {overlay}
        </span>
      )}
    </Tag>
  );
}
