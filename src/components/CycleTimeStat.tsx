import { useLayoutEffect, useRef } from 'react';
import { heroStat } from '../data/resume';
import { gsap, MOTION_OK } from '../lib/gsap';

/** Spirol inspection cell throughput callout. The bar fills once per real cycle (~2s), on loop. */
export default function CycleTimeStat() {
  const figureRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(figureRef.current, {
        opacity: 0,
        y: 16,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: figureRef.current, start: 'top 85%', once: true },
      });
      gsap.fromTo(
        barRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: heroStat.value,
          ease: 'none',
          repeat: -1,
          repeatDelay: 0.3,
          scrollTrigger: { trigger: figureRef.current, start: 'top 85%', toggleActions: 'play pause resume pause' },
        },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <figure ref={figureRef} className="border border-ink bg-paper p-5 sm:p-6">
      <figcaption className="label">Inspection cell throughput</figcaption>

      <p className="sr-only">
        About {heroStat.value}
        {heroStat.unit} {heroStat.label}, {heroStat.sub}.
      </p>
      <div aria-hidden="true" className="mt-2 flex items-end gap-3 leading-none">
        <span className="text-7xl font-semibold tracking-tight text-accent sm:text-8xl">
          ~{heroStat.value}
          {heroStat.unit}
        </span>
        <span className="mb-2 text-lg text-ink-soft sm:mb-3">{heroStat.label}</span>
      </div>

      {/* One fill = one part cycle. Static full bar when motion is reduced. */}
      <div aria-hidden="true" className="mt-4 h-2 w-full bg-ink/15">
        <div ref={barRef} className="h-full origin-left bg-accent" />
      </div>

      <p aria-hidden="true" className="mt-4 text-sm font-semibold text-accent-ink">
        {heroStat.sub}
      </p>
    </figure>
  );
}
