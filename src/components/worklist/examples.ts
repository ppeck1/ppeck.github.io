import type { CollectionEntry } from 'astro:content';

// Only entries that also have a published project page can appear in the worklist.
// The order here follows the public résumé. Each example uses fixed sample data.
export interface Example {
  slug: CollectionEntry<'projects'>['slug'];
  name: string;
  note: CollectionEntry<'blog'>['slug'];
  context: string;
  heading: string;
  intro?: string;
  steps?: {
    fields: [label: string, value: string][];
    question?: string;
    detail: string;
    action: string;
  }[];
}

export const examples: Example[] = [
  {
    slug: 'preflight-review',
    name: 'Preflight',
    note: 'can-leo-fly-on-saturday',
    context: 'Fictional case',
    heading: 'Can Leo fly on Saturday?',
    steps: [
      {
        fields: [
          ['Nurse recommendation', 'Hold for review'],
          ['Flight surgeon’s decision', 'Awaiting review'],
        ],
        question: 'What’s still open?',
        detail:
          'Leo told the nurse he hasn’t seen his cardiologist yet. The reviewer is waiting for a follow-up note.',
        action: 'Reveal decision →',
      },
      {
        fields: [
          ['Nurse recommendation', 'Hold for review'],
          ['Flight surgeon’s decision', 'Deferred'],
        ],
        detail:
          'The flight surgeon wants more information. The chart keeps the nurse’s recommendation separate from the surgeon’s decision.',
        action: 'Add new evidence →',
      },
      {
        fields: [
          ['New record', 'Cardiology follow-up note'],
          ['Review status', 'Reopened for review'],
        ],
        detail:
          'The note calls for an assessment. Its result won’t be available before Saturday. The earlier decision is still in the history.',
        action: 'View history →',
      },
      {
        fields: [
          ['01 · Nurse handoff', 'Hold for review'],
          ['02 · Flight surgeon’s decision', 'Deferred'],
          ['03 · Follow-up note received', 'Review reopened'],
        ],
        detail:
          'Each entry preserves what the reviewer knew at the time. Continue in the full simulation to see the next record.',
        action: 'Start over',
      },
    ],
  },
  {
    slug: 'smartphrase-builder',
    name: 'SmartPhrase Builder',
    note: 'the-smartphrase-lesson-many-nurses-never-get',
    context: 'Sample draft',
    heading: 'What carries over?',
    intro:
      'A follow-up interval can carry over from the last visit. Replace it with a field the writer fills in each time.',
    steps: [
      {
        fields: [['.FOLLOWUP', 'Hello @NAME@,\nPlease return in 4 weeks.']],
        detail: 'The sample still contains a fixed interval.',
        action: 'Insert wildcard',
      },
      {
        fields: [['.FOLLOWUP', 'Hello @NAME@,\nPlease return in *** weeks.']],
        detail:
          'The wildcard leaves the interval open for manual completion. The draft still needs testing in Epic.',
        action: 'Restore example',
      },
    ],
  },
  {
    slug: 'project-atlas',
    name: 'Project Atlas',
    note: 'connecting-local-first-project-system-chatgpt-mcp',
    context: 'Sample record',
    heading: 'When did the work change?',
    intro: 'A connector checks the project again. Watch which timestamp moves.',
    steps: [
      {
        fields: [
          ['Changed', '09:00 · Draft submitted'],
          ['Fetched', '09:01 · Connector read'],
        ],
        detail: 'The first read happened one minute after the change.',
        action: 'Refresh record',
      },
      {
        fields: [
          ['Changed', '09:00 · Draft submitted'],
          ['Fetched', '09:15 · Connector read'],
        ],
        detail: 'The connector checked again. The draft is unchanged.',
        action: 'Approve & refresh',
      },
      {
        fields: [
          ['Changed', '09:30 · Draft approved'],
          ['Fetched', '09:31 · Connector read'],
        ],
        detail: 'A reviewer approved the draft. The next read picked up that change.',
        action: 'Start over',
      },
    ],
  },
  {
    slug: 'resume-tailor',
    name: 'Resume Tailor',
    note: 'building-resume-tailor',
    context: 'Sample preview',
    heading: 'Which version did you approve?',
    steps: [
      {
        fields: [['Preview A', 'Created shared Epic templates.']],
        detail: 'Review the wording before export.',
        action: 'Approve preview A',
      },
      {
        fields: [['Preview A · Approved', 'Created shared Epic templates.']],
        detail: 'Preview A is approved. Try adding the team size.',
        action: 'Edit wording',
      },
      {
        fields: [
          [
            'Preview B · Review required',
            'Created shared Epic templates and setup guides for a team of 30+ clinicians.',
          ],
        ],
        detail: 'The wording changed. Preview B needs a fresh approval before export.',
        action: 'Approve preview B',
      },
      {
        fields: [
          [
            'Preview B · Approved',
            'Created shared Epic templates and setup guides for a team of 30+ clinicians.',
          ],
        ],
        detail: 'Preview B is approved. The reviewed wording and export match.',
        action: 'Start over',
      },
    ],
  },
  {
    slug: 'mathematical-expression-atlas',
    name: 'Mathematical Expression Atlas',
    note: 'math-as-description',
    context: 'Visual lesson',
    heading: 'Ratio & Scale',
    intro: 'Scale both rows by the same amount. The number of blocks changes while the ratio stays 2 to 3.',
  },
];
