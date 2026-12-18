import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Production computes the hash once. Astro keeps modules in memory during local
// review, so edits to the PDF need a fresh hash even when the server stays up.
const hashResume = () => createHash('sha256')
  .update(readFileSync('public/assets/resume.pdf'))
  .digest('hex').slice(0, 12);
const buildVersion = import.meta.env.PROD ? hashResume() : undefined;

export const profile = {
  name: 'Paul Peck, RN',
  path: '/clinical-informatics/',
  shareImage: '/assets/paul-peck-clinical-informatics.png',
  shareAlt: 'Paul Peck, RN — Clinical Informatics & Workflow Design. E-MyR beside a moonlit hospital campus.',
  headline: 'Clinical Informatics & Workflow Design',
  city: 'Worthington, Ohio',
  email: 'paultpeck@gmail.com',
  github: 'https://github.com/ppeck1',
  linkedin: 'https://www.linkedin.com/in/paul-peck-759737211/',
  get resume() {
    return `/assets/resume.pdf?v=${buildVersion ?? hashResume()}`;
  },
  get resumePreviews() {
    const version = buildVersion ?? hashResume();
    return [1, 2].map(page => `/assets/resume/page-${page}.webp?v=${version}`);
  },
  portrait: '/assets/portrait.webp',
} as const;

export function author(site: URL | undefined) {
  return {
    '@type': 'Person',
    '@id': new URL('/#paul-peck', site).href,
    name: 'Paul Peck',
    honorificSuffix: 'RN',
    url: new URL(profile.path, site).href,
    image: new URL(profile.portrait, site).href,
    jobTitle: 'Registered Nurse',
    knowsAbout: ['Clinical informatics', 'Telephone triage', 'Epic documentation', 'Clinical workflow design'],
    sameAs: [profile.linkedin, profile.github],
  };
}
