import { education } from '../data/resume';
import { SectionHeader } from './ui/SectionHeader';

export default function Education() {
  return (
    // No bottom padding: Experience follows on the same background and brings its own.
    <section id="education" aria-labelledby="education-heading" className="sheet pt-14 md:pt-20">
      <SectionHeader title="Education" headingId="education-heading" />
      <div className="flex flex-col gap-6 md:flex-row md:justify-between md:[align-items:last_baseline]">
        <div>
          <p className="text-2xl font-semibold md:text-3xl">{education.school}</p>
          <p className="mt-1 text-lg text-ink-soft">{education.degree}</p>
        </div>
        <dl className="flex gap-12 font-mono text-sm">
          <div>
            <dt className="label">Graduation</dt>
            <dd className="mt-1">{education.graduation}</dd>
          </div>
          <div>
            <dt className="label">Location</dt>
            <dd className="mt-1">{education.location}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
