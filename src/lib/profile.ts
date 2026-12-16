import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Compute this once during the Astro build. The PDF and both preview pages
// get a fresh cache key together, while /assets/resume.pdf stays bookmarkable.
const resumeVersion = createHash('sha256')
  .update(readFileSync('public/assets/resume.pdf'))
  .digest('hex').slice(0, 12);

export const profile = {
  name: 'Paul Peck, RN',
  headline: 'Clinical Informatics & Workflow Design',
  city: 'Worthington, Ohio',
  email: 'paultpeck@gmail.com',
  github: 'https://github.com/ppeck1',
  linkedin: 'https://www.linkedin.com/in/paul-peck-759737211/',
  resume: `/assets/resume.pdf?v=${resumeVersion}`,
  resumePreviews: [
    `/assets/resume/page-1.webp?v=${resumeVersion}`,
    `/assets/resume/page-2.webp?v=${resumeVersion}`,
  ],
  portrait: '/assets/portrait.webp',
} as const;
