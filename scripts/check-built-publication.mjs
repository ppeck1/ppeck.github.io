import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(file) : entry.name.endsWith('.html') ? [file] : [];
  }))).flat();
}

const privateSources = ['coheron', 'hearth-media-center', 'photoshop-focus-stack-wizard'];
const files = await htmlFiles('dist');
const resume = await readFile('public/assets/resume.pdf');
const version = createHash('sha256').update(resume).digest('hex').slice(0, 12);
const resumeHref = `/assets/resume.pdf?v=${version}`;
assert.ok(resume.equals(await readFile('dist/assets/resume.pdf')), 'Built résumé must match the public PDF');
assert.ok(resume.equals(await readFile('assets/resume.pdf')), 'Legacy résumé must match the public PDF');
for (const file of files) {
  const html = await readFile(file, 'utf8');
  if (html.includes('id="workstation"')) {
    const links = [...html.matchAll(/href="([^"]*resume\.pdf[^"]*)"/gi)].map(match => match[1]);
    const expected = html.includes('id="resume-pages"')
      ? [resumeHref, resumeHref, resumeHref, resumeHref, resumeHref + '#page=1', resumeHref + '#page=2']
      : [resumeHref];
    assert.deepEqual(links.sort(), expected.sort(), `Check all résumé links and page targets in ${file}`);
  }
  for (const name of privateSources) {
    assert.ok(!new RegExp(`https://github\\.com/ppeck1/${name}(?=[/\\s"'<>?#]|$)`, 'i').test(html), `Private source URL in ${file}`);
  }
  assert.ok(!html.includes(':contentReference['), `Unresolved authoring citation in ${file}`);
}
await assert.rejects(access('dist/projects/coheron/index.html'), 'Draft Coheron case must not be generated');
const home = await readFile('dist/index.html', 'utf8');
assert.ok(!home.includes('every public repo'));
assert.ok(!home.includes('not yet filed on this chart'));
assert.ok(!home.includes('github.com/ppeck1/hearth-media-center'));
const selected = home.split('id="pinned-heading"')[1]?.split('</section>')[0] ?? '';
function caseLinks(section) {
  return [...new Set([...section.matchAll(/href="\/projects\/([^/"]+)\/"/g)].map((match) => match[1]))];
}
assert.deepEqual(
  caseLinks(selected),
  ['preflight-review', 'smartphrase-builder', 'project-atlas', 'resume-tailor', 'mathematical-expression-atlas'],
  'The five interactive examples should match the public résumé in order'
);
const archive = home.split('id="group-archive"')[1]?.split('</section>')[0] ?? '';
for (const slug of ['hospital-break-coverage', 'bag_of_holding']) {
  assert.ok(caseLinks(archive).includes(slug), `Keep ${slug} in the project archive`);
}
for (const link of caseLinks(home)) {
  await access(`dist/projects/${link}/index.html`);
  assert.equal(home.split(`id="project-${link}"`).length - 1, 1, `One destination for ${link}`);
}
assert.ok(home.includes('/assets/portrait.webp'), 'Missing workstation portrait');
await access('dist/assets/portrait.webp');
for (const page of [1, 2]) {
  const file = `/assets/resume/page-${page}.webp`;
  assert.ok(home.includes(`src="${file}?v=${version}"`), `Unversioned or missing résumé preview ${page}`);
  assert.ok((await readFile('public' + file)).equals(await readFile('dist' + file)), `Stale résumé preview ${page}`);
}
assert.equal(home.split('id="project-preflight-review"').length - 1, 1, 'Preflight should appear in just one project group');
assert.ok(selected.includes('href="/demo/preflight-review/#leo"'), 'Selected Work should open the bundled handoff directly');
const folders = [
  ['clinical', 'Clinical informatics', ['preflight-review', 'smartphrase-builder']],
  ['workflow', 'Workflow tools', ['project-atlas', 'resume-tailor']],
  ['learning', 'Learning design', ['mathematical-expression-atlas']],
];
for (const [key, title, slugs] of folders) {
  const desktop = selected.split(`data-category="${key}"`)[1]?.split('</div>')[0] ?? '';
  const compact = selected.split(`<optgroup label="${title}"`)[1]?.split('</optgroup>')[0] ?? '';
  assert.ok(desktop.includes(title), `Missing worklist folder for ${title}`);
  assert.deepEqual([...desktop.matchAll(/href="#project-([^"]+)"/g)].map(m => m[1]), slugs, `Desktop · ${title}`);
  assert.deepEqual([...compact.matchAll(/value="project-([^"]+)"/g)].map(m => m[1]), slugs, `Mobile · ${title}`);
}
assert.ok(!selected.includes('data-project-audience'), 'The old ordering buttons must stay retired');
assert.ok(selected.includes('href="https://ppeck.me/mathcards/#card/ratio-scale"'), 'Math Atlas trial must open the actual first lesson');
assert.ok(selected.includes('Try a 30-second lesson.'));
const math = await readFile('dist/projects/mathematical-expression-atlas/index.html', 'utf8');
assert.ok(math.includes('href="https://ppeck.me/mathcards/#card/ratio-scale"'), 'The case study also offers the short lesson');
const focal = await readFile('dist/projects/focal-loom/index.html', 'utf8');
assert.ok(!focal.includes('codeRepository'), 'Private-source case must omit source structured data');
assert.ok(focal.includes('mantis-before-after.jpg'));

const atlasProjectPath = '/projects/productivity-methods-atlas/';
const atlasBlogPath = '/blog/building-the-productivity-methods-atlas/';
const atlasDemoPath = '/demo/productivity-methods-atlas/';
const atlasProject = await readFile(`dist${atlasProjectPath}index.html`, 'utf8');
const atlasBlog = await readFile(`dist${atlasBlogPath}index.html`, 'utf8');
const atlasDemo = await readFile(`dist${atlasDemoPath}index.html`, 'utf8');
assert.ok(atlasProject.includes(`href="${atlasBlogPath}"`), 'Atlas project must link to the field note');
assert.ok(atlasBlog.includes(`href="${atlasProjectPath}"`), 'Atlas field note must link to the project');
for (const page of [atlasProject, atlasBlog]) {
  assert.ok(page.includes(`href="${atlasDemoPath}"`), 'Atlas writeups must open the standalone demo');
  for (const fragment of ['playground-cynefin-ooda', 'visual-cognitive-load-redesign', 'playground-value-stream-lean']) {
    assert.ok(page.includes(`href="${atlasDemoPath}#${fragment}"`), `Atlas writeup is missing ${fragment}`);
    assert.ok(atlasDemo.includes(`href="#${fragment}"`), `Atlas demo Overview is missing ${fragment}`);
  }
}
const preflightPath = '/projects/preflight-review/';
const storyPath = '/blog/can-leo-fly-on-saturday/';
const demoPath = '/demo/preflight-review/';
const [preflight, story, feed] = await Promise.all([
  readFile(`dist${preflightPath}index.html`, 'utf8'),
  readFile(`dist${storyPath}index.html`, 'utf8'),
  readFile('dist/blog/rss.xml', 'utf8'),
]);
assert.ok(home.includes(`href="${preflightPath}"`) && home.includes(`href="${storyPath.slice(0,-1)}"`));
assert.ok(feed.includes(storyPath), 'Publish the Preflight article in the notes feed');
assert.ok(!preflight.includes('codeRepository'), 'Preflight keeps its source private');
for (const html of [home, preflight, story]) {
  assert.ok(html.includes('id="workstation"') && html.includes('id="chart-content"'), 'The chart window should surround all page types');
}
assert.ok(preflight.includes(`href="${storyPath}"`) && story.includes(`href="${preflightPath}"`));
assert.ok(preflight.includes(`src="${demoPath}"`) && story.includes(`href="${demoPath}#leo"`));
for (const asset of ['nurse-handoff.png', 'nurse-handoff-mobile.png', 'horizon.webp']) {
  const path = `/assets/blog/preflight/${asset}`;
  assert.ok(story.includes(path), `Article must use ${asset}`);
  await access(`dist${path}`);
}
await access(`dist${demoPath}index.html`);
console.log(`Publication checks passed across ${files.length} built HTML pages.`);
