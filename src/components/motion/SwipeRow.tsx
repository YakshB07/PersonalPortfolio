/**
 * SwipeRow: drag a row left (mouse, pen or touch) to reveal its actions. The action buttons stretch and scale
 * in as the row moves. Release past the threshold to run the first action; a shorter drag springs back.
 * Keyboard and screen-reader users get the same actions as real buttons: Tab into them and the row slides open.
 * Reuse: <SwipeRow label="Fault on Station B" actions={[{ label: 'Archive', tone: 'neutral', onAction },
 *          { label: 'Delete', tone: 'danger', onAction }]}>…row content…</SwipeRow>
 */
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { DURATION, EASE, useReducedMotion } from './tokens';

export interface SwipeAction {
  label: string;
  tone: 'neutral' | 'danger';
  onAction: () => void;
}

interface SwipeRowProps {
  label: string;
  actions: SwipeAction[];
  children: ReactNode;
}

const ACTION_WIDTH = 84;
/** Share of the row width that must be swiped to commit the first action on release. */
const COMMIT_AT = 0.45;
/** Horizontal travel (px) before a touch counts as a swipe rather than a scroll or tap. */
const SLOP = 8;

const TONE = {
  neutral: 'bg-ink text-paper',
  danger: 'bg-[#B42318] text-white',
};

export function SwipeRow({ label, actions, children }: SwipeRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const buttons = useRef<HTMLButtonElement[]>([]);
  const pos = useRef({ x: 0 });
  const drag = useRef<{ startX: number; startY: number; baseX: number; isSwiping: boolean } | null>(null);
  const reduced = useReducedMotion();
  const openWidth = ACTION_WIDTH * actions.length;

  /** Draw every piece for a given offset: content slides, the tray grows, buttons scale and fade in. */
  const render = (x: number) => {
    const reveal = Math.max(0, -x);
    const progress = Math.min(1, reveal / openWidth);
    const width = rowRef.current?.offsetWidth ?? 0;
    const pastCommit = reveal > width * COMMIT_AT;
    gsap.set(contentRef.current, { x });
    if (trayRef.current) trayRef.current.style.width = `${reveal}px`;
    buttons.current.forEach((btn, i) => {
      btn.style.opacity = String(progress);
      btn.style.transform = `scale(${0.6 + 0.4 * progress})`;
      // Past the commit point the first action takes the whole tray, so it is clear what release will do.
      btn.style.flexGrow = pastCommit ? (i === 0 ? '1' : '0') : '1';
    });
  };

  const animateTo = (x: number, ease: string, onComplete?: () => void) => {
    gsap.to(pos.current, {
      x,
      duration: reduced ? 0 : DURATION.base,
      ease,
      onUpdate: () => render(pos.current.x),
      onComplete,
    });
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    gsap.killTweensOf(pos.current);
    drag.current = { startX: e.clientX, startY: e.clientY, baseX: pos.current.x, isSwiping: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.isSwiping) {
      if (Math.abs(dy) > SLOP && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null; // vertical: let the page scroll
        return;
      }
      if (Math.abs(dx) < SLOP) return;
      d.isSwiping = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const width = rowRef.current?.offsetWidth ?? 0;
    let x = Math.min(0, d.baseX + dx);
    // Rubber-band past 90% of the row so it never detaches from the finger completely.
    const limit = -width * 0.9;
    if (x < limit) x = limit + (x - limit) * 0.25;
    pos.current.x = x;
    render(x);
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.isSwiping) return;
    const width = rowRef.current?.offsetWidth ?? 0;
    if (-pos.current.x > width * COMMIT_AT) {
      animateTo(-width, EASE.out, actions[0].onAction);
    } else {
      animateTo(0, EASE.spring);
    }
  };

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label={label}
      className="relative overflow-hidden"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) animateTo(0, EASE.spring);
      }}
    >
      <div ref={trayRef} className="absolute inset-y-0 right-0 flex overflow-hidden" style={{ width: 0 }}>
        {actions.map((action, i) => (
          <button
            key={action.label}
            ref={(el) => {
              if (el) buttons.current[i] = el;
            }}
            type="button"
            onFocus={() => animateTo(-openWidth, EASE.out)}
            onClick={() => animateTo(-(rowRef.current?.offsetWidth ?? 0), EASE.out, action.onAction)}
            className={`flex min-w-0 flex-1 basis-0 items-center justify-center text-sm font-semibold transition-[flex-grow] duration-200 focus-visible:-outline-offset-4 ${TONE[action.tone]}`}
            style={{ opacity: 0 }}
          >
            {action.label}
          </button>
        ))}
      </div>
      <div
        ref={contentRef}
        className="relative cursor-grab touch-pan-y select-none bg-paper-raised active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null;
          animateTo(0, EASE.spring);
        }}
      >
        {children}
      </div>
    </div>
  );
}
