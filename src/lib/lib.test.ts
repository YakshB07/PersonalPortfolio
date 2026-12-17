import { describe, expect, it } from 'vitest';
import { runCommand } from './terminal';
import { contact, experience, findProject, projects } from '../data/resume';

describe('runCommand', () => {
  it('prints identity for whoami', () => {
    const r = runCommand('whoami');
    expect(r.lines[0]).toBe('Yaksh Butani');
    expect(r.lines.join(' ')).toContain('Western University');
  });

  it('asks the UI to download the resume', () => {
    expect(runCommand('resume').action).toBe('download-resume');
  });

  it('is case and whitespace insensitive', () => {
    expect(runCommand('  CONTACT ').lines.join(' ')).toContain(contact.email);
  });

  it('prints one line per skill group', () => {
    expect(runCommand('skills').lines).toHaveLength(4);
  });

  it('handles clear, exit, empty, and unknown input', () => {
    expect(runCommand('clear').action).toBe('clear');
    expect(runCommand('exit').action).toBe('close');
    expect(runCommand('').lines).toEqual([]);
    expect(runCommand('sudo rm -rf').lines[0]).toContain('command not found');
  });
});

describe('resume data', () => {
  it('never claims the 35s cycle-time reduction', () => {
    expect(JSON.stringify(experience)).not.toMatch(/35\s?s|35 seconds/i);
  });

  it('has no standalone Spirol project (it lives in Experience)', () => {
    expect(findProject('spirol-cell')).toBeUndefined();
  });

  it('every related project id resolves', () => {
    for (const role of experience) {
      if (role.relatedProjectId) expect(findProject(role.relatedProjectId)).toBeDefined();
    }
  });

  it('lists robotics and controls projects before the rest', () => {
    const firstNonFeatured = projects.findIndex((p) => !p.featured);
    expect(projects.slice(firstNonFeatured).every((p) => !p.featured)).toBe(true);
    expect(projects.slice(0, 2).map((p) => p.id)).toEqual(['drone', 'plastic']);
  });
});
