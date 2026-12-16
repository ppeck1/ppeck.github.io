import test from 'node:test';
import assert from 'node:assert/strict';
import { groupExamples, projectRows, publicSourceUrl, publicProjectLinks } from '../src/lib/project-publication.mjs';

const project = (slug, data = {}) => ({ slug, data: {
  title: slug, date: '2026-11-01', status: 'active', repo: `ppeck1/${slug}`, ...data,
} });

test('new repositories cannot become portfolio entries through metadata', () => {
  const rows = projectRows([project('chosen')], [
    { full_name: 'ppeck1/chosen', language: 'Python' },
    { full_name: 'ppeck1/unreviewed', language: 'Dart' },
  ]);
  assert.deepEqual(rows.map((row) => row.key), ['chosen']);
  assert.equal(rows[0].language, 'Python');
});

test('draft cases stay unpublished with present, missing, or private metadata', () => {
  for (const metadata of [[], [{ full_name: 'ppeck1/hidden' }], [{ full_name: 'ppeck1/hidden', private: true }]]) {
    assert.deepEqual(projectRows([project('hidden', { draft: true })], metadata), []);
  }
});

test('private and unspecified sources cannot produce links or social previews', () => {
  for (const sourceVisibility of ['private', 'none', undefined]) {
    const data = { repo: 'ppeck1/private-repo', github: 'https://github.com/ppeck1/private-repo', sourceVisibility };
    assert.equal(publicSourceUrl(data), null);
    const [row] = projectRows([project('private-case', data)]);
    assert.equal(row.githubUrl, null);
    assert.equal(row.image, null);
    assert.deepEqual(publicProjectLinks({ ...data, links: [
      { label: 'source', url: data.github }, { label: 'demo', url: '/demo/' },
    ] }), [{ label: 'demo', url: '/demo/' }]);
  }
});

test('public source links require an explicit declaration and valid repository', () => {
  assert.equal(publicSourceUrl({ sourceVisibility: 'public', repo: 'ppeck1/tool' }), 'https://github.com/ppeck1/tool');
  assert.equal(publicSourceUrl({ sourceVisibility: 'public', github: 'https://github.com/ppeck1/tool.git' }), 'https://github.com/ppeck1/tool');
  assert.equal(publicSourceUrl({ sourceVisibility: 'public', github: 'https://example.com/tool' }), null);
});

test('metadata loss does not change selected projects or their ordering', () => {
  const projects = [project('second', { priority: 2, portfolioGroup: 'selected' }), project('first', { priority: 1, portfolioGroup: 'selected' })];
  for (const metadata of [[], [{ full_name: 'ppeck1/second', archived: true }]]) {
    assert.deepEqual(projectRows(projects, metadata).map(({ key, group }) => [key, group]), [['first', 'selected'], ['second', 'selected']]);
  }
});

test('demo categories follow the authored subjects and keep the order inside each folder', () => {
  const examples = [
    { slug: 'planner', category: 'workflow' },
    { slug: 'handoff', category: 'clinical' },
    { slug: 'lesson', category: 'learning' },
    { slug: 'drafting', category: 'clinical' },
  ];
  const rows = projectRows([...examples.map(({ slug }) => project(slug)), project('archive-only')]);
  const before = structuredClone(rows);
  const groups = groupExamples(rows, examples);
  assert.deepEqual(groups.map(({ title, items }) => [title, items.map(({ project }) => project.key)]), [
    ['Clinical informatics', ['handoff', 'drafting']],
    ['Workflow tools', ['planner']],
    ['Learning design', ['lesson']],
  ]);
  assert.deepEqual(rows, before);
});

test('unpublished demos cannot create a link or an empty folder', () => {
  const rows = projectRows([project('archived-example'), project('hidden', { draft: true })]);
  assert.deepEqual(groupExamples(rows, [
    { slug: 'missing', category: 'workflow' }, { slug: 'hidden', category: 'clinical' },
  ]), []);
});

test('a trial action is explicit, separate from the full demo, and optional for other cards', () => {
  const trial = { label: 'Try a 30-second lesson.', url: 'https://ppeck.me/mathcards/#card/ratio-scale' };
  const [row] = projectRows([project('atlas', { trial, demo: 'https://ppeck.me/mathcards/' })]);
  assert.equal(row.trialLabel, trial.label);
  assert.equal(row.trialUrl, trial.url);
  assert.equal(row.demoUrl, 'https://ppeck.me/mathcards/');
  const [ordinary] = projectRows([project('ordinary')]);
  assert.equal(ordinary.trialUrl, null);
  assert.equal(ordinary.trialLabel, null);
});
