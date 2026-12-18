import { projects } from '../data/resume';
import { CaseStudyCard } from './CaseStudyCard';
import { SectionHeader } from './ui/SectionHeader';

interface ProjectsProps {
  onOpenProject: (id: string) => void;
}

export default function Projects({ onOpenProject }: ProjectsProps) {
  const [lead, ...rest] = projects;

  return (
    <section id="projects" aria-labelledby="projects-heading" className="border-y border-ink/15 bg-paper-deep/60 py-14 md:py-20">
      <div className="sheet">
        <SectionHeader title="Projects" headingId="projects-heading" />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:sticky lg:top-20 lg:col-span-7 lg:self-start">
            <CaseStudyCard project={lead} onOpen={onOpenProject} isLead />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {rest.map((project) => (
              <CaseStudyCard key={project.id} project={project} onOpen={onOpenProject} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
