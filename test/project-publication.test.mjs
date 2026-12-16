import test from 'node:test';
import assert from 'node:assert/strict';
import { projectRows, selectedProjectRows, publicSourceUrl, publicProjectLinks } from '../src/lib/project-publication.mjs';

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

test('audience ordering keeps the clinical sequence and promotes only the authored learning lead', () => {
  const clinical = ['preflight-review', 'smartphrase-builder', 'hospital-break-coverage', 'bag_of_holding', 'project-atlas'];
  const projects = clinical.map((slug, index) => project(slug, { priority: index === 0 ? 0.5 : index, portfolioGroup: 'selected' }));
  projects.push(project('mathematical-expression-atlas', { priority: 5, portfolioGroup: 'selected', audiencePriority: { learning: 0 } }));
  projects.push(project('supporting-tool', { priority: 0, portfolioGroup: 'tools' }));
  const rows = projectRows(projects), before = structuredClone(rows);
  assert.deepEqual(selectedProjectRows(rows).map((row) => row.key), [...clinical, 'mathematical-expression-atlas']);
  assert.deepEqual(selectedProjectRows(rows, 'learning').map((row) => row.key), ['mathematical-expression-atlas', ...clinical]);
  assert.deepEqual(rows, before, 'Changing presentation cannot mutate project metadata or remove other groups');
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
