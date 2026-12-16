import assert from 'node:assert/strict';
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
for (const file of files) {
  const html = await readFile(file, 'utf8');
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
  ['preflight-review', 'smartphrase-builder', 'hospital-break-coverage', 'bag_of_holding', 'project-atlas', 'mathematical-expression-atlas'],
  'Preflight should lead Selected Work without displacing the existing cases'
);
assert.equal(home.split('id="project-preflight-review"').length - 1, 1, 'Preflight should appear in just one project group');
assert.ok(selected.includes('href="https://ppeck.me/demo/preflight-review/#leo"'), 'Selected Work should open Leo’s handoff directly');
assert.ok(selected.includes('data-project-audience="learning"'), 'Selected cards need an explicit learning-design choice');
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
assert.ok(preflight.includes(`href="${storyPath}"`) && story.includes(`href="${preflightPath}"`));
assert.ok(preflight.includes(`src="${demoPath}"`) && story.includes(`href="${demoPath}#leo"`));
for (const asset of ['nurse-handoff.png', 'nurse-handoff-mobile.png', 'horizon.webp']) {
  const path = `/assets/blog/preflight/${asset}`;
  assert.ok(story.includes(path), `Article must use ${asset}`);
  await access(`dist${path}`);
}
await access(`dist${demoPath}index.html`);
console.log(`Publication checks passed across ${files.length} built HTML pages.`);
