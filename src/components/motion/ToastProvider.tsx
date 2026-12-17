/**
 * ToastProvider: renders the toast stack. Several toasts compress into a pile with older ones peeking out
 * behind the newest; hover or keyboard focus expands the pile into a full list and pauses auto-dismiss.
 * New toasts slide and fade in, dismissed ones fade and shrink while the rest close the gap. The stack is
 * position: fixed, so it never shifts the page behind it.
 * Reuse: wrap the page in <ToastProvider>, then call useToast() from toast.ts.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CSS_EASE, DURATION, ms } from './tokens';
import { ToastContext, type ToastInput } from './toast';
import './motion.css';

interface ToastItem extends ToastInput {
  id: number;
  isLeaving: boolean;
}

const GAP = 10;
const PEEK = 10;
const MAX_VISIBLE = 3;
const DEFAULT_DURATION = 5000;

function useMounted(): boolean {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setIsMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  return isMounted;
}

interface ToastCardProps {
  item: ToastItem;
  index: number;
  offset: number;
  isExpanded: boolean;
  frontHeight: number;
  onDismiss: (id: number) => void;
  measure: (id: number, el: HTMLDivElement | null) => void;
}

function ToastCard({ item, index, offset, isExpanded, frontHeight, onDismiss, measure }: ToastCardProps) {
  const isMounted = useMounted();
  const isBehind = !isExpanded && index > 0;
  const hidden = !isExpanded && index >= MAX_VISIBLE;

  let transform = isExpanded ? `translateY(${-offset}px)` : `translateY(${-index * PEEK}px) scale(${1 - index * 0.05})`;
  if (!isMounted) transform = 'translateY(110%)';
  if (item.isLeaving) transform += ' scale(0.94)';

  return (
    <li
      className="absolute inset-x-0 bottom-0 origin-bottom transition-[transform,opacity]"
      style={{
        transform,
        opacity: !isMounted || item.isLeaving || hidden ? 0 : 1,
        zIndex: 100 - index,
        height: isBehind ? frontHeight : undefined,
        pointerEvents: item.isLeaving ? 'none' : undefined,
        transitionDuration: ms(DURATION.base),
        transitionTimingFunction: CSS_EASE.out,
      }}
    >
      <div
        ref={(el) => measure(item.id, el)}
        className="relative overflow-hidden border border-ink bg-paper-raised text-ink shadow-[0_16px_32px_-16px_rgb(0_0_0/0.4)]"
        style={{ height: isBehind ? frontHeight : undefined }}
      >
        <div
          className="flex items-start gap-3 p-4 pr-10 transition-opacity"
          style={{ opacity: isBehind ? 0 : 1, transitionDuration: ms(DURATION.fast) }}
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{item.title}</p>
            {item.description && <p className="mt-0.5 text-sm text-ink-soft">{item.description}</p>}
          </div>
          {item.action && (
            <button
              type="button"
              onClick={() => {
                item.action?.onClick();
                onDismiss(item.id);
              }}
              className="shrink-0 border border-ink px-2.5 py-1 text-xs font-semibold hover:bg-ink hover:text-paper"
            >
              {item.action.label}
            </button>
          )}
        </div>
        <button
          type="button"
          aria-label={`Dismiss: ${item.title}`}
          onClick={() => onDismiss(item.id)}
          className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center text-ink-faint hover:text-ink"
        >
          ✕
        </button>
        {/* Auto-dismiss timer. The animation ending is what dismisses the toast, so pausing it pauses the timer. */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-accent"
          style={{
            animation: `toast-progress ${item.duration ?? DEFAULT_DURATION}ms linear forwards`,
            animationPlayState: isExpanded || item.isLeaving ? 'paused' : 'running',
          }}
          onAnimationEnd={() => onDismiss(item.id)}
        />
      </div>
    </li>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [heights, setHeights] = useState<Record<number, number>>({});
  const nextId = useRef(1);
  const elements = useRef(new Map<number, HTMLDivElement>());

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, isLeaving: true } : t)));
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), DURATION.base * 1000);
  }, []);

  const toast = useCallback((input: ToastInput) => {
    const id = nextId.current++;
    setToasts((list) => [...list, { ...input, id, isLeaving: false }]);
    return id;
  }, []);

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  const measure = useCallback((id: number, el: HTMLDivElement | null) => {
    if (el) elements.current.set(id, el);
    else elements.current.delete(id);
  }, []);

  // Natural heights drive the expanded offsets. Measured only for the front card and expanded cards,
  // since cards behind the front are clamped to the front card's height while stacked.
  useLayoutEffect(() => {
    const next: Record<number, number> = {};
    for (const t of toasts) next[t.id] = elements.current.get(t.id)?.scrollHeight ?? heights[t.id] ?? 0;
    const changed = toasts.some((t) => next[t.id] !== heights[t.id]) || Object.keys(heights).length !== toasts.length;
    if (changed) setHeights(next);
  }, [toasts, isExpanded, heights]);

  // Newest first. Leaving toasts keep a slot so the others glide rather than jump when they go.
  const ordered = [...toasts].reverse();
  const live = ordered.filter((t) => !t.isLeaving);
  const frontHeight = live[0] ? heights[live[0].id] ?? 0 : 0;
  let running = 0;
  const offsets = ordered.map((t) => {
    const offset = running;
    if (!t.isLeaving) running += (heights[t.id] ?? 0) + GAP;
    return offset;
  });
  const listHeight = isExpanded ? Math.max(running - GAP, 0) : frontHeight + Math.min(live.length - 1, MAX_VISIBLE - 1) * PEEK;

  useEffect(() => {
    if (live.length === 0) setIsExpanded(false);
  }, [live.length]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <section
        aria-label="Notifications"
        className="fixed bottom-4 right-4 z-[120] w-[min(23rem,calc(100vw-2rem))]"
        onPointerEnter={() => live.length > 0 && setIsExpanded(true)}
        onPointerLeave={() => setIsExpanded(false)}
        onFocus={() => setIsExpanded(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsExpanded(false);
        }}
      >
        <ol className="relative" style={{ height: listHeight }} aria-live="polite">
          {ordered.map((t, i) => (
            <ToastCard
              key={t.id}
              item={t}
              index={t.isLeaving ? i : live.indexOf(t)}
              offset={offsets[i]}
              isExpanded={isExpanded}
              frontHeight={frontHeight}
              onDismiss={dismiss}
              measure={measure}
            />
          ))}
        </ol>
      </section>
    </ToastContext.Provider>
  );
}
