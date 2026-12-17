interface SectionHeaderProps {
  title: string;
  headingId: string;
  /** Optional note on the right, e.g. a date. */
  note?: string;
}

export function SectionHeader({ title, headingId, note }: SectionHeaderProps) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t border-ink/30 pt-4 md:mb-14">
      <h2 id={headingId} className="text-3xl font-semibold tracking-tight md:text-5xl">
        {title}
      </h2>
      {note && <p className="label">{note}</p>}
    </header>
  );
}
