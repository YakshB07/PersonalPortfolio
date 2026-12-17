/**
 * DepthCarousel: the centre card stays full size and sharp; neighbours shrink, dim and blur slightly.
 * Moving animates scale, blur and opacity together. Arrows, dots, ←/→ keys (focus the carousel) and
 * swipe/drag all move it; clicking a side card brings it to the centre. Side cards are `inert`, so assistive
 * tech only ever reaches the active card, and each change is announced.
 * Reuse: <DepthCarousel label="Cells" items={cells} getKey={c => c.id} getTitle={c => c.name}
 *          renderItem={c => <CellCard cell={c} />} className="h-80" />
 */
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { CSS_EASE, ms } from './tokens';

interface DepthCarouselProps<T> {
  items: T[];
  label: string;
  getKey: (item: T) => string;
  getTitle: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Sets the stage height, e.g. "h-80". Cards are absolutely positioned inside it. */
  className?: string;
}

const MOVE_S = 0.45;
const SWIPE_PX = 50;
const VISIBLE_SIDE = 2;

export function DepthCarousel<T>({ items, label, getKey, getTitle, renderItem, className = 'h-80' }: DepthCarouselProps<T>) {
  const [index, setIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ startX: number; dx: number } | null>(null);
  const n = items.length;

  const go = (next: number) => setIndex(Math.max(0, Math.min(n - 1, next)));

  const setDrag = (px: number, isDragging: boolean) => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty('--drag', `${px}px`);
    stage.dataset.dragging = String(isDragging);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { startX: e.clientX, dx: 0 };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    d.dx = e.clientX - d.startX;
    if (Math.abs(d.dx) > 4 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    // Ease off at the ends so there is nothing to drag into.
    const atEdge = (index === 0 && d.dx > 0) || (index === n - 1 && d.dx < 0);
    setDrag(atEdge ? d.dx * 0.3 : d.dx, true);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDrag(0, false);
    if (!d) return;
    if (Math.abs(d.dx) > SWIPE_PX) {
      go(index + (d.dx < 0 ? 1 : -1));
      return;
    }
    // A tap: if it landed on a side card, bring that card to the centre.
    const rect = activeRef.current?.getBoundingClientRect();
    if (!rect || Math.abs(d.dx) > 4) return;
    if (e.clientX < rect.left) go(index - 1);
    else if (e.clientX > rect.right) go(index + 1);
  };

  const active = items[index];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          go(index - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          go(index + 1);
        }
      }}
      className="outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ink"
    >
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {active ? `${getTitle(active)}, ${index + 1} of ${n}` : ''}
      </p>

      <div
        ref={stageRef}
        data-dragging="false"
        className={`group relative touch-pan-y select-none overflow-hidden ${className}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null;
          setDrag(0, false);
        }}
      >
        {items.map((item, i) => {
          const offset = i - index;
          const distance = Math.abs(offset);
          const isActive = offset === 0;
          return (
            <div
              key={getKey(item)}
              ref={(el) => {
                if (!el) return;
                el.inert = !isActive;
                if (isActive) activeRef.current = el;
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${getTitle(item)}, ${i + 1} of ${n}`}
              className="absolute left-1/2 top-1/2 w-[min(19rem,72%)] transition-[transform,opacity,filter] group-data-[dragging=true]:transition-none"
              style={{
                transform: `translate(calc(-50% + ${offset * 78}% + var(--drag, 0px)), -50%) scale(${1 - 0.14 * Math.min(distance, VISIBLE_SIDE)})`,
                opacity: distance > VISIBLE_SIDE ? 0 : 1 - 0.35 * distance,
                filter: isActive ? 'none' : `blur(${Math.min(distance, VISIBLE_SIDE) * 1.5}px)`,
                zIndex: 10 - distance,
                transitionDuration: ms(MOVE_S),
                transitionTimingFunction: CSS_EASE.out,
              }}
            >
              {renderItem(item)}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label="Previous slide"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className="flex h-10 w-10 items-center justify-center border border-ink text-lg hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-30"
        >
          ←
        </button>
        <div className="flex items-center gap-1">
          {items.map((item, i) => (
            <button
              key={getKey(item)}
              type="button"
              aria-label={`Go to ${getTitle(item)}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
              className="group/dot flex h-8 w-6 items-center justify-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                  i === index ? 'w-5 bg-accent' : 'w-1.5 bg-ink/30 group-hover/dot:bg-ink/60'
                }`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="Next slide"
          disabled={index === n - 1}
          onClick={() => go(index + 1)}
          className="flex h-10 w-10 items-center justify-center border border-ink text-lg hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-30"
        >
          →
        </button>
      </div>
    </div>
  );
}
