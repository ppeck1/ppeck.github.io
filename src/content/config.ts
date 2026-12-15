import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    bannerLabel: z.string().optional(),
  }),
});

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    sourceVisibility: z.enum(['public', 'private', 'none']).default('none'),
    portfolioGroup: z.enum(['selected', 'research', 'tools', 'creative']).default('tools'),
    github: z.string().optional(),
    // GitHub repo shorthand (`ppeck1/<name>`) linking this entry to a repo for
    // build-time metadata sync; when absent, derived from the `github` URL.
    repo: z.string().optional(),
    // Legacy content flag retained for existing project records.
    // portfolioGroup is the explicit presentation decision.
    pinned: z.boolean().default(false),
    demo: z.string().optional(),
    demoLabel: z.string().optional(),
    demoLinkLabel: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    featured: z.boolean().default(false),
    priority: z.number().default(100),
    audiencePriority: z.object({
      clinical: z.number().optional(),
      learning: z.number().optional(),
    }).optional(),
    trial: z.object({
      label: z.string().min(1),
      url: z.string().url().startsWith('https://'),
    }).optional(),
    links: z.array(z.object({
      label: z.string(),
      url: z.string(),
    })).default([]),
    status: z.enum(['active', 'completed', 'archived']).default('active'),
  }),
});

export const collections = { blog, projects };
