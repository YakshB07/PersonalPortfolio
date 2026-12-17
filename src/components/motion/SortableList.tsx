/**
 * SortableList: reorder cards by dragging the grip (mouse or touch). The picked card lifts (scale + deeper,
 * softer shadow), the others part to show the drop gap, and on release everything settles with a spring.
 * Keyboard: focus a grip, Space/Enter to lift, ↑/↓ to move, Space/Enter to drop, Esc to cancel.
 * Every step is announced to screen readers.
 * Reuse: <SortableList label="Checklist" items={tasks} getKey={t => t.id} getLabel={t => t.title}
 *          onReorder={setTasks} renderItem={t => <TaskBody task={t} />} />
 * shortcut: drop slots are measured once per drag and assume rows of similar height; for very uneven rows, measure per move.
 */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { DURATION, EASE, useReducedMotion } from './tokens';

gsap.registerPlugin(Flip);

interface SortableListProps<T> {
  items: T[];
  label: string;
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  onReorder: (next: T[]) => void;
  renderItem: (item: T) => ReactNode;
}

interface DragSession {
  key: string;
  from: number;
  target: number;
  startY: number;
  centers: number[];
  slot: number;
}

interface Lifted {
  key: string;
  mode: 'pointer' | 'keyboard';
  startIndex: number;
}

function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function GripIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      {[3, 8, 13].flatMap((y) => [5, 11].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}
    </svg>
  );
}

export function SortableList<T>({ items, label, getKey, getLabel, onReorder, renderItem }: SortableListProps<T>) {
  const rows = useRef(new Map<string, HTMLLIElement>());
  const grips = useRef(new Map<string, HTMLButtonElement>());
  const session = useRef<DragSession | null>(null);
  const pendingFlip = useRef<Flip.FlipState | null>(null);
  const [lifted, setLifted] = useState<Lifted | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const reduced = useReducedMotion();
  const instructionsId = `${label.replace(/\W+/g, '-').toLowerCase()}-sort-help`;

  const rowEls = () => items.map((item) => rows.current.get(getKey(item))).filter((el): el is HTMLLIElement => Boolean(el));

  // After any reorder, animate from where things were drawn to where they now sit.
  useLayoutEffect(() => {
    const state = pendingFlip.current;
    if (!state) return;
    pendingFlip.current = null;
    Flip.from(state, { duration: reduced ? 0 : DURATION.base + 0.1, ease: EASE.spring, scale: true });
    if (lifted?.mode === 'keyboard') grips.current.get(lifted.key)?.focus();
  });

  const reorder = (from: number, to: number) => {
    pendingFlip.current = Flip.getState(rowEls());
    onReorder(moveItem(items, from, to));
  };

  /* ---------------------------------------------------------------- pointer */

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, key: string) => {
    if (e.button !== 0 || lifted) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const els = rowEls();
    const rects = els.map((el) => el.getBoundingClientRect());
    const from = items.findIndex((item) => getKey(item) === key);
    session.current = {
      key,
      from,
      target: from,
      startY: e.clientY,
      centers: rects.map((r) => r.top + r.height / 2),
      slot: rects.length > 1 ? rects[1].top - rects[0].top : rects[0].height,
    };
    setLifted({ key, mode: 'pointer', startIndex: from });
    if (!reduced) gsap.to(els[from], { scale: 1.03, duration: DURATION.fast, ease: EASE.out });
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const s = session.current;
    if (!s) return;
    const els = rowEls();
    const dy = e.clientY - s.startY;
    gsap.set(els[s.from], { y: dy });

    const center = s.centers[s.from] + dy;
    const target = s.centers.reduce((best, c, i) => (Math.abs(c - center) < Math.abs(s.centers[best] - center) ? i : best), 0);
    if (target === s.target) return;
    s.target = target;
    els.forEach((el, i) => {
      if (i === s.from) return;
      const shift = s.from < target && i > s.from && i <= target ? -s.slot : s.from > target && i < s.from && i >= target ? s.slot : 0;
      gsap.to(el, { y: shift, duration: reduced ? 0 : DURATION.base, ease: EASE.out });
    });
  };

  const endPointerDrag = (cancelled: boolean) => {
    const s = session.current;
    if (!s) return;
    session.current = null;
    const els = rowEls();
    gsap.killTweensOf(els);
    const to = cancelled ? s.from : s.target;
    pendingFlip.current = Flip.getState(els);
    gsap.set(els, { clearProps: 'transform' });
    setLifted(null);
    onReorder(moveItem(items, s.from, to));
    const name = getLabel(items[s.from]);
    setAnnouncement(cancelled ? `${name} returned to its place.` : `${name} dropped at position ${to + 1} of ${items.length}.`);
  };

  /* --------------------------------------------------------------- keyboard */

  const onGripKeyDown = (e: KeyboardEvent<HTMLButtonElement>, key: string, index: number) => {
    const name = getLabel(items[index]);
    const isLifted = lifted?.mode === 'keyboard' && lifted.key === key;

    if (!isLifted) {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      setLifted({ key, mode: 'keyboard', startIndex: index });
      setAnnouncement(`${name} lifted. Position ${index + 1} of ${items.length}. Use the arrow keys to move, Space to drop, Escape to cancel.`);
      return;
    }

    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const to = Math.min(items.length - 1, Math.max(0, index + (e.key === 'ArrowUp' ? -1 : 1)));
      if (to === index) return;
      reorder(index, to);
      setAnnouncement(`${name} moved to position ${to + 1} of ${items.length}.`);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setLifted(null);
      setAnnouncement(`${name} dropped at position ${index + 1} of ${items.length}.`);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (index !== lifted.startIndex) reorder(index, lifted.startIndex);
      setLifted(null);
      setAnnouncement(`Move cancelled. ${name} is back at position ${lifted.startIndex + 1}.`);
    }
  };

  return (
    <div>
      <p id={instructionsId} className="sr-only">
        Press Space or Enter on a grip to lift a card, use the arrow keys to move it, then Space or Enter to drop it. Escape cancels.
      </p>
      <p className="sr-only" aria-live="assertive">
        {announcement}
      </p>
      <ol aria-label={label} className="space-y-2">
        {items.map((item, index) => {
          const key = getKey(item);
          const isLifted = lifted?.key === key;
          return (
            <li
              key={key}
              ref={(el) => {
                if (el) rows.current.set(key, el);
                else rows.current.delete(key);
              }}
              className={`relative flex items-center gap-3 border bg-paper-raised px-3 py-3 transition-[box-shadow,border-color] duration-200 ${
                isLifted
                  ? 'z-10 border-accent-ink shadow-[0_22px_40px_-14px_rgb(0_0_0/0.35)]'
                  : 'border-ink/20 shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
              }`}
            >
              <button
                type="button"
                ref={(el) => {
                  if (el) grips.current.set(key, el);
                  else grips.current.delete(key);
                }}
                aria-label={`Reorder ${getLabel(item)}`}
                aria-describedby={instructionsId}
                aria-pressed={isLifted}
                onPointerDown={(e) => onPointerDown(e, key)}
                onPointerMove={onPointerMove}
                onPointerUp={() => endPointerDrag(false)}
                onPointerCancel={() => endPointerDrag(true)}
                onKeyDown={(e) => onGripKeyDown(e, key, index)}
                onBlur={() => lifted?.mode === 'keyboard' && lifted.key === key && !pendingFlip.current && setLifted(null)}
                className={`flex h-10 w-8 shrink-0 touch-none items-center justify-center text-ink-faint hover:text-ink ${
                  isLifted ? 'cursor-grabbing text-accent-ink' : 'cursor-grab'
                }`}
              >
                <GripIcon />
              </button>
              <div className="min-w-0 flex-1">{renderItem(item)}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
