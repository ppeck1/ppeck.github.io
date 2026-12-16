import type { CollectionEntry } from 'astro:content';
import Preflight from './Preflight.astro';
import SmartPhrase from './SmartPhrase.astro';
import ProjectAtlas from './ProjectAtlas.astro';
import ResumeTailor from './ResumeTailor.astro';
import MathAtlas from './MathAtlas.astro';

// Only entries with a published project page appear in the worklist.
export interface Example {
  slug: CollectionEntry<'projects'>['slug'];
  name: string;
  note: CollectionEntry<'blog'>['slug'];
  context: string;
  heading: string;
  demo: typeof ProjectAtlas;
}

export const examples: Example[] = [
  {
    slug: 'preflight-review',
    name: 'Preflight',
    note: 'can-leo-fly-on-saturday',
    context: 'Fictional case',
    heading: 'Can Leo fly on Saturday?',
    demo: Preflight,
  },
  {
    slug: 'smartphrase-builder',
    name: 'SmartPhrase Builder',
    note: 'the-smartphrase-lesson-many-nurses-never-get',
    context: 'Sample draft',
    heading: 'Build a reusable follow-up note',
    demo: SmartPhrase,
  },
  {
    slug: 'project-atlas',
    name: 'Project Atlas',
    note: 'connecting-local-first-project-system-chatgpt-mcp',
    context: 'Sample workspace',
    heading: 'What can move forward?',
    demo: ProjectAtlas,
  },
  {
    slug: 'resume-tailor',
    name: 'Resume Tailor',
    note: 'building-resume-tailor',
    context: 'Practice application',
    heading: 'Tailor a résumé to a posting',
    demo: ResumeTailor,
  },
  {
    slug: 'mathematical-expression-atlas',
    name: 'Mathematical Expression Atlas',
    note: 'math-as-description',
    context: 'Visual lesson',
    heading: 'One crate, two averages',
    demo: MathAtlas,
  },
];
