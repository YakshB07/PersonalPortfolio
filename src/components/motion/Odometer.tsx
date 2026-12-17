/**
 * Odometer: each digit rolls vertically into place like a mechanical counter.
 * Formatting is Intl.NumberFormat, so commas, decimals, currency symbols and minus signs come for free.
 * Columns are keyed from the right, so only digits whose value changes actually roll. Digits are tabular,
 * so the width never jumps mid-roll. Screen readers get the formatted value as plain text.
 * Reuse: <Odometer value={2184} /> or <Odometer value={-1204.5} format={{ style: 'currency', currency: 'CAD' }} />
 */
import { CSS_EASE, DURATION, ms } from './tokens';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
/** Row height in em. A little over 1 so glyph tops and bottoms never clip. */
const ROW = 1.15;

interface OdometerProps {
  value: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
  className?: string;
}

function DigitColumn({ digit }: { digit: number }) {
  return (
    <span className="inline-block overflow-hidden" style={{ height: `${ROW}em` }}>
      <span
        className="flex flex-col transition-transform"
        style={{
          transform: `translateY(-${digit * ROW}em)`,
          transitionDuration: ms(DURATION.slow),
          transitionTimingFunction: CSS_EASE.out,
        }}
      >
        {DIGITS.map((d) => (
          <span key={d} style={{ height: `${ROW}em` }}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export function Odometer({ value, format, locale = 'en-CA', className = '' }: OdometerProps) {
  const text = new Intl.NumberFormat(locale, format).format(value);
  const chars = [...text];

  return (
    <span className={`inline-flex tabular-nums ${className}`} style={{ lineHeight: ROW }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((ch, i) => {
          const fromRight = chars.length - i;
          return /\d/.test(ch) ? (
            <DigitColumn key={`d${fromRight}`} digit={Number(ch)} />
          ) : (
            <span key={`s${fromRight}${ch}`}>{ch}</span>
          );
        })}
      </span>
    </span>
  );
}
