import { useEffect, useState } from 'react';
import { contact, profile, RESUME_PDF } from '../data/resume';
import { CheckmarkDraw } from './motion/CheckmarkDraw';
import { SectionHeader } from './ui/SectionHeader';

const RESET_MS = 2500;

/** Copies the email; the checkmark draws to confirm. Clipboard can be blocked, so failure says so. */
function CopyEmail() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const id = window.setTimeout(() => setStatus('idle'), RESET_MS);
    return () => window.clearTimeout(id);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <div className="mt-4 flex min-h-[44px] items-center gap-3">
      <button type="button" onClick={copy} className="btn-ghost min-w-[9.5rem]">
        {status === 'copied' ? (
          <>
            <span aria-hidden="true" className="flex">
              <CheckmarkDraw play label="Copied" size={20} className="text-accent-ink" />
            </span>
            Copied
          </>
        ) : (
          'Copy email'
        )}
      </button>
      <span role="status" className="text-sm text-ink-soft">
        {status === 'copied' && <span className="sr-only">Email address copied to clipboard.</span>}
        {status === 'failed' && "Couldn't copy. Select the address above instead."}
      </span>
    </div>
  );
}

export default function Contact() {
  return (
    <>
      <section id="contact" aria-labelledby="contact-heading" className="sheet py-14 md:py-20">
        <SectionHeader title="Contact" headingId="contact-heading" />

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="max-w-lg text-lg text-ink-soft">{profile.availability}</p>
            <a
              href={`mailto:${contact.email}`}
              className="mt-6 inline-block break-all text-2xl font-semibold text-accent-ink underline decoration-2 underline-offset-[6px] hover:text-ink sm:text-4xl"
            >
              {contact.email}
            </a>
            <CopyEmail />
            <p className="mt-4 font-mono text-sm">
              <a href={contact.phoneHref} className="hover:text-accent-ink">
                {contact.phone}
              </a>
            </p>
          </div>

          <ul className="grid gap-2 self-end sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <li>
              <a href={`mailto:${contact.email}`} className="btn-primary w-full">
                Email me
              </a>
            </li>
            <li>
              <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
                LinkedIn ↗
              </a>
            </li>
            <li>
              <a href={contact.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
                GitHub ↗
              </a>
            </li>
            <li>
              <a href={RESUME_PDF} download className="btn-ghost w-full">
                Download resume
              </a>
            </li>
          </ul>
        </div>
      </section>

      <footer className="border-t border-ink pb-24 pt-6 md:pb-8">
        <div className="sheet flex flex-wrap justify-between gap-2 font-mono text-xs text-ink-soft">
          <p>© 2026 {profile.name}</p>
          <p className="hidden md:block">
            Press <kbd className="border border-ink/40 px-1">`</kbd> for a terminal
          </p>
        </div>
      </footer>
    </>
  );
}
