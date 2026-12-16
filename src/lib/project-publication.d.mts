import type { CollectionEntry } from 'astro:content';

type Project = CollectionEntry<'projects'>;
type Data = Project['data'];
type Group = 'selected' | 'research' | 'tools' | 'creative';
export interface RepositoryMetadata {
  full_name?: string;
  private?: boolean;
  language?: string | null;
  pushed_at?: string;
  archived?: boolean;
}
export interface ProjectRow {
  key: string;
  group: Group;
  priority: number;
  title: string;
  status: string;
  description: string;
  tags: string[];
  language: string;
  pushed: string;
  writeupUrl: string;
  githubUrl: string | null;
  demoUrl: string | null;
  demoLinkLabel: string;
  trialUrl: string | null;
  trialLabel: string | null;
  image: string | null;
  imageAlt: string;
}
export const projectGroups: { key: Group; title: string }[];
export function publishedProjects(projects: Project[]): Project[];
export function repositoryFor(data: Data): string | null;
export function publicSourceUrl(data: Data): string | null;
export function publicProjectLinks(data: Data): { label: string; url: string }[];
export function projectRows(projects: Project[], repositories?: RepositoryMetadata[]): ProjectRow[];
export const exampleCategories: Record<'clinical' | 'workflow' | 'learning', string>;
export function groupExamples<T extends { slug: string; category: keyof typeof exampleCategories }>(
  rows: ProjectRow[], examples: T[],
): { key: string; title: string; items: { example: T; project: ProjectRow }[] }[];
