/**
 * AvatarFan: a stacked group of avatars that fans out on hover or keyboard focus (tap on touch, tap again to
 * restack), with a small stagger and a name tooltip for the avatar under the pointer or focus.
 * Reuse: <AvatarFan label="On shift" people={[{ name: 'Priya Natarajan', color: '#2F6F5E' }]} />
 * Pass `src` on a person to show a photo instead of initials.
 */
import { useRef, useState, type PointerEvent } from 'react';
import { CSS_EASE, DURATION, ms } from './tokens';

export interface Person {
  name: string;
  color: string;
  src?: string;
}

interface AvatarFanProps {
  people: Person[];
  label: string;
  size?: number;
}

const STAGGER_MS = 35;
/** Visible slice of each avatar when stacked, as a share of its size. */
const STACKED = 0.38;
const FANNED = 1.15;

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function AvatarFan({ people, label, size = 44 }: AvatarFanProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  // Last input type, read synchronously: a touch tap also focuses the button, and focus must not open the fan then.
  const lastInput = useRef<string>('mouse');
  const n = people.length;
  const tooltipId = `${label.replace(/\W+/g, '-').toLowerCase()}-avatar-tip`;

  const close = () => {
    setIsOpen(false);
    setActive(null);
  };

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') setIsOpen(true);
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') close();
  };

  return (
    <div
      role="group"
      aria-label={`${label}: ${people.map((p) => p.name).join(', ')}`}
      className="relative"
      style={{ width: size + (n - 1) * size * STACKED, height: size }}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerDown={(e) => {
        lastInput.current = e.pointerType;
      }}
      onFocus={() => lastInput.current !== 'touch' && setIsOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
      onKeyDown={(e) => {
        lastInput.current = 'keyboard';
        if (e.key === 'Escape') close();
      }}
    >
      {people.map((person, i) => {
        const step = size * (isOpen ? FANNED : STACKED);
        const delay = (isOpen ? i : n - 1 - i) * STAGGER_MS;
        const isActive = isOpen && active === i;
        return (
          <button
            key={person.name}
            type="button"
            aria-label={person.name}
            aria-describedby={isActive ? tooltipId : undefined}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => {
              if (lastInput.current !== 'touch') return;
              if (isOpen) close();
              else {
                setIsOpen(true);
                setActive(i);
              }
            }}
            className="absolute left-0 top-0 rounded-full transition-transform"
            style={{
              width: size,
              height: size,
              zIndex: isActive ? n + 1 : n - i,
              transform: `translateX(${i * step}px) translateY(${isActive ? -3 : 0}px)`,
              transitionDuration: ms(DURATION.base),
              transitionTimingFunction: CSS_EASE.out,
              transitionDelay: `${delay}ms`,
            }}
          >
            <span
              className="flex h-full w-full items-center justify-center overflow-hidden rounded-full text-[0.8rem] font-semibold text-white ring-2 ring-paper"
              style={{ backgroundColor: person.color }}
            >
              {person.src ? <img src={person.src} alt="" className="h-full w-full object-cover" /> : initials(person.name)}
            </span>
            {isActive && (
              <span
                id={tooltipId}
                role="tooltip"
                className="animate-sheet-in pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap bg-ink px-2 py-1 text-xs font-medium text-paper"
              >
                {person.name}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
