import { useLayoutEffect, useRef } from 'react';
import type { CaseStudy, Project } from '../data/resume';
import { gsap, MOTION_OK } from '../lib/gsap';
import { TechChips } from './ui/TechChips';

interface CaseStudyCardProps {
  project: Project;
  onOpen: (id: string) => void;
  isLead?: boolean;
}

function ResultBody({ cs, numberRef }: { cs: CaseStudy; numberRef: React.RefObject<HTMLSpanElement> }) {
  if (!cs.figure) return <p className="mt-1 font-medium text-accent-ink">{cs.result}</p>;
  const { value, suffix, label, note } = cs.figure;
  return (
    <>
      <p className="sr-only">{cs.result}</p>
      <div aria-hidden="true" className="mt-1 flex items-baseline gap-3">
        <span className="text-5xl font-semibold leading-none tracking-tight text-accent">
          <span ref={numberRef} className="inline-block min-w-[2ch] text-right tabular-nums">
            {value}
          </span>
          {suffix}
        </span>
        <span className="text-sm text-ink-soft">{label}</span>
      </div>
      <p aria-hidden="true" className="mt-2 text-ink-soft">
        {note}
      </p>
    </>
  );
}

/** Whole card is clickable via the stretched button. */
export function CaseStudyCard({ project, onOpen, isLead = false }: CaseStudyCardProps) {
  const rowsRef = useRef<HTMLDListElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const cs = project.caseStudy;
  const figureValue = cs?.figure?.value;

  // Rules draw in like pen strokes, then each row's text settles; the result figure counts up.
  useLayoutEffect(() => {
    const rows = rowsRef.current;
    if (!rows) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: rows, start: 'top 82%', once: true } });
      tl.from(rows.querySelectorAll('[data-rule]'), {
        scaleX: 0,
        duration: 0.7,
        ease: 'power2.inOut',
        stagger: 0.15,
      }).from(
        rows.querySelectorAll('[data-row-body]'),
        { opacity: 0, y: 10, duration: 0.5, ease: 'power2.out', stagger: 0.15 },
        0.25,
      );

      if (figureValue !== undefined && numberRef.current) {
        const counter = { value: 0 };
        const render = () => {
          if (numberRef.current) numberRef.current.textContent = String(Math.round(counter.value));
        };
        render();
        tl.to(counter, { value: figureValue, duration: 1.4, ease: 'power3.out', onUpdate: render }, 0.6);
        return () => {
          counter.value = figureValue;
          render();
        };
      }
    });
    return () => mm.revert();
  }, [figureValue]);

  const rows = cs
    ? [
        { term: 'Problem', body: <p className="mt-1">{cs.problem}</p> },
        { term: 'What I built', body: <p className="mt-1">{cs.built}</p> },
        { term: 'Result', body: <ResultBody cs={cs} numberRef={numberRef} /> },
      ]
    : [];

  return (
    <article className="group relative flex h-full flex-col border border-ink/40 bg-paper transition-colors duration-200 hover:border-ink">
      {project.thumb && (
        <div className="relative overflow-hidden border-b border-ink">
          <img
            src={project.thumb}
            alt=""
            width={800}
            height={500}
            loading="lazy"
            decoding="async"
            className="aspect-[16/9] w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
      )}

      <div className={isLead ? 'flex flex-1 flex-col p-6 md:p-8' : 'flex flex-1 flex-col p-6'}>
        <p className="label">{project.tag}</p>
        <h3 className={`mt-2 font-semibold tracking-tight ${isLead ? 'text-3xl md:text-4xl' : 'text-2xl md:text-[1.75rem]'}`}>
          {project.title}
        </h3>

        {cs && (
          <dl ref={rowsRef} className={`mt-6 text-[0.95rem] leading-snug ${isLead ? 'md:text-base' : ''}`}>
            {rows.map(({ term, body }) => (
              <div key={term} className="relative py-3.5">
                <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-ink/25" />
                <div data-row-body>
                  <dt className="label">{term}</dt>
                  <dd>{body}</dd>
                </div>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-auto pt-4">
          <TechChips items={project.tech} />
          <button
            type="button"
            onClick={() => onOpen(project.id)}
            className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-accent-ink underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline"
          >
            Open case study
            <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
            <span className="sr-only">: {project.title}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
