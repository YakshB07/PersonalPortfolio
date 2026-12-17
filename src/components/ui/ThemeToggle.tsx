/**
 * ThemeToggle with an ink-wipe: the new theme spreads out from the toggle as a circle (View Transitions API).
 * Browsers without the API, or visitors with reduced motion, get an instant switch. The saved preference and
 * the meta theme-color are always written, so a reload lands on exactly the theme you see.
 * Reuse: drop <ThemeToggle /> anywhere; the initial class is set by the inline script in index.html.
 */
import { useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { CSS_EASE, DURATION, ms, prefersReducedMotion } from '../motion/tokens';
import '../motion/motion.css';

const THEME_COLOR = { light: '#F4F1EA', dark: '#161512' };

// The <html> class is the single source of truth, so every toggle on the page stays in sync.
function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}
const readIsDark = () => document.documentElement.classList.contains('dark');

function applyTheme(isDark: boolean) {
  document.documentElement.classList.toggle('dark', isDark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? THEME_COLOR.dark : THEME_COLOR.light);
  try {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  } catch {
    // Storage blocked (private mode); the theme still applies for this visit.
  }
}

const ICON_PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

interface IconProps {
  className: string;
  style?: CSSProperties;
}

function SunIcon({ className, style }: IconProps) {
  return (
    <svg {...ICON_PROPS} className={className} style={style}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className, style }: IconProps) {
  return (
    <svg {...ICON_PROPS} className={className} style={style}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

/** Two icons stacked in one slot; the outgoing one rotates and fades while the incoming one turns in. */
function MorphIcon({ isDark }: { isDark: boolean }) {
  const base = 'absolute inset-0 h-3.5 w-3.5 transition-[transform,opacity]';
  const style = { transitionDuration: ms(DURATION.base), transitionTimingFunction: CSS_EASE.out };
  return (
    <span className="relative h-3.5 w-3.5">
      <SunIcon style={style} className={`${base} ${isDark ? '-rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
      <MoonIcon style={style} className={`${base} ${isDark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-50 opacity-0'}`} />
    </span>
  );
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribeTheme, readIsDark);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggle = () => {
    const next = !isDark;
    const commit = () => applyTheme(next);
    const button = buttonRef.current;
    if (!document.startViewTransition || !button || prefersReducedMotion()) {
      commit();
      return;
    }

    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    // Radius to the farthest viewport corner, so the circle always covers the whole screen.
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    document
      .startViewTransition(commit)
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: DURATION.slow * 1000, easing: CSS_EASE.out, pseudoElement: '::view-transition-new(root)' },
        );
      })
      .catch(() => {
        // Transition skipped (e.g. tab hidden); commit already ran, so the theme is correct.
      });
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle}
      className="relative inline-flex h-8 w-[3.75rem] shrink-0 items-center justify-between rounded-full border border-ink/30 px-2 text-ink-faint transition-colors hover:border-ink"
    >
      <SunIcon className="h-3.5 w-3.5" />
      <MoonIcon className="h-3.5 w-3.5" />
      <span
        aria-hidden="true"
        className={`absolute top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-ink text-paper transition-[left] ease-out ${
          isDark ? 'left-[calc(100%-1.75rem)]' : 'left-[3px]'
        }`}
        style={{ transitionDuration: ms(DURATION.base) }}
      >
        <MorphIcon isDark={isDark} />
      </span>
    </button>
  );
}
