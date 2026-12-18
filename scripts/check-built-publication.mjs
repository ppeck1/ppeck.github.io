import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { demoRoute } from '../src/lib/demo-routes.mjs';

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
const linkedDemos = new Set();
const resumeHref = `/assets/resume.pdf?v=${version}`;
const sitemap = await readFile('dist/sitemap-0.xml', 'utf8');
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
assert.equal(await readFile('dist/sitemap.txt', 'utf8'), [...listed].join('\n') + '\n',
  'The text sitemap must list the same canonical URLs as the XML sitemap');
const indexed = new Set();
const titles = new Set();
const descriptions = new Set();
const stream = process.env.PUBLIC_GA_MEASUREMENT_ID?.trim();
const robots = await readFile('dist/robots.txt', 'utf8');
assert.deepEqual(robots.split(/\r?\n/).filter(line => /^sitemap:/i.test(line)),
  ['Sitemap: https://ppeck.me/sitemap.txt'], 'Point crawlers directly to the verified text sitemap');
assert.ok(listed.has('https://ppeck.me/clinical-informatics/'), 'Clinical profile missing from the sitemaps');
assert.ok((await readFile('dist/sitemap-index.xml', 'utf8')).includes('https://ppeck.me/sitemap-0.xml'));
assert.ok(resume.equals(await readFile('dist/assets/resume.pdf')), 'Built résumé must match the public PDF');
assert.ok(resume.equals(await readFile('assets/resume.pdf')), 'Legacy résumé must match the public PDF');
for (const file of files) {
  const html = await readFile(file, 'utf8');
  if (html.includes('id="workstation"')) {
    const route = '/' + path.relative('dist', file).split(path.sep).join('/').replace(/index\.html$/, '');
    const canonical = 'https://ppeck.me' + route;
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'), 'Wrong canonical on ' + route);
    assert.ok(html.includes('property="og:url" content="' + canonical + '"'), 'Wrong sharing URL on ' + route);
    assert.ok(!html.includes('noindex') && listed.has(canonical), 'Check indexability of ' + route);
    indexed.add(canonical);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title), 'Missing or repeated title on ' + route);
    assert.ok(description && !descriptions.has(description), 'Missing or repeated description on ' + route);
    titles.add(title);
    descriptions.add(description);
    const [schema] = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map(m => JSON.parse(m[1]));
    assert.equal(schema.url, canonical);
    if (route === '/') assert.equal(schema['@type'], 'WebSite');
    if (route === '/clinical-informatics/') assert.equal(schema['@type'], 'ProfilePage');
    const person = schema.mainEntity ?? schema.publisher ?? schema.author;
    assert.equal(person['@id'], 'https://ppeck.me/#paul-peck');
    assert.equal(person.url, 'https://ppeck.me/clinical-informatics/');
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(image?.startsWith('https://') && html.includes('property="og:image:alt"'), 'Missing preview on ' + route);
    if (new URL(image).origin === 'https://ppeck.me') await access('dist' + decodeURIComponent(new URL(image).pathname));
    assert.equal(html.includes('id="usage-choice"'), Boolean(stream), 'Analytics preferences on ' + route);
    if (stream) assert.ok(html.includes('data-stream="' + stream + '"'));
    assert.ok(!html.includes('src="https://www.googletagmanager.com/'), 'Never preload Analytics before consent');
    assert.ok(html.includes('id="demo-window"'), 'Missing demo window on ' + file);
    for (const [, src] of html.matchAll(/<iframe\b[^>]*?\bsrc="([^"]+)"/gi)) {
      assert.ok(!demoRoute(src) && !src.startsWith('/games/'), 'Load apps only when requested on ' + file);
    }
    for (const [tag, href] of html.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>/g)) {
      assert.doesNotMatch(href, /^(?:https?:\/\/ppeck\.me)?\/(?:blog|projects)\/[\w-]+(?:[?#]|$)/i,
        `Use a trailing slash for article and project links in ${file}: ${href}`);
      const route = demoRoute(href.replaceAll('&amp;', '&'));
      if (!route) {
        assert.ok(!href.startsWith('/demo/'), 'Unregistered demo ' + href);
        continue;
      }
      linkedDemos.add(route.slug);
      assert.ok(!tag.includes('target='), 'Demo must stay in desktop on ' + file + ' ' + href);
      if (!route.remote) {
        const { pathname } = new URL(route.url, 'https://ppeck.me');
        await access('dist' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
      }
    }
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
assert.deepEqual(indexed, listed, 'Every sitemap URL must have a matching public page');
assert.equal(linkedDemos.size, 10, 'Check the published browser demo inventory');
// The profile links directly to standalone examples outside the workstation menu.
for (const [slug, markers] of [
  ['smartphrase-template', ['id="tryMode"', 'id="practiceText"', 'id="finishedNotes"']],
  ['atlas-workshop', ['id="work"', 'Add a night session', 'Use the recording']],
  ['seed-swap', ['id="viewer"', 'See the source', 'Compare the update']],
]) {
  const demo = await readFile(`dist/demo/${slug}/index.html`, 'utf8');
  for (const marker of markers) assert.ok(demo.includes(marker), `Missing ${marker} in ${slug}`);
  assert.doesNotMatch(demo, /Review\.html|127\.0\.0\.1|localhost:/i, `Local preview reference in ${slug}`);
}
for (const slug of ['resume-tailor','project-atlas','mathematical-expression-atlas']) {
  const page = await readFile('dist/projects/' + slug + '/index.html', 'utf8');
  assert.ok(page.includes('data-example="' + slug + '"') && page.includes('data-project-key="' + slug + '"'));
  assert.ok(page.includes('href="/#example-' + slug + '"'), 'Share the short exercise from the case for ' + slug);
}
const home = await readFile('dist/index.html', 'utf8');
const clinical = await readFile('dist/clinical-informatics/index.html', 'utf8');
const guidePath = '/blog/the-smartphrase-lesson-many-nurses-never-get/';
const phraseGuide = await readFile('dist' + guidePath + 'index.html', 'utf8');
const builder = await readFile('dist/projects/smartphrase-builder/index.html', 'utf8');
const summary = home.split('id="summary"')[1]?.split('</section>')[0] ?? '';
assert.ok(summary.includes('href="/clinical-informatics/"'), 'Link the profile directly from the chart summary');
for (const path of [guidePath, '/blog/can-leo-fly-on-saturday/']) {
  assert.ok(clinical.includes('href="' + path + '"'), 'Missing clinical case link to ' + path);
}
for (const page of [phraseGuide, builder]) {
  assert.ok(page.includes('href="/demo/smartphrase-builder/?example=smartlist"'), 'Keep the SmartList worksheet available');
  for (const [, href] of page.matchAll(/<a\b[^>]*\bhref="([^"]*#[\w-]+)"/g)) {
    const link = new URL(href, 'https://ppeck.me' + (page === phraseGuide ? guidePath : '/projects/smartphrase-builder/'));
    if (link.pathname === guidePath) {
      assert.ok(phraseGuide.includes('id="' + link.hash.slice(1) + '"'), 'Broken SmartPhrase guide anchor ' + href);
    }
  }
}
assert.ok(!home.includes('every public repo'));
assert.ok(!home.includes('not yet filed on this chart'));
assert.ok(!home.includes('github.com/ppeck1/hearth-media-center'));
const directory = home.split('id="project-directory"')[1]?.split('id="group-selected"')[0] ?? '';
const selected = home.split('id="group-selected"')[1]?.split('</section>')[0] ?? '';
const shortcuts = [...home.matchAll(/<a\b[^>]*\bclass="launch"[^>]*>/g)].map(([tag]) => tag.match(/href="([^"]+)"/)?.[1]);
assert.deepEqual(shortcuts, ['#project-smartphrase-builder', '#project-preflight-review'], 'My chart must open the full clinical demos');
for (const [slug, entry] of [['smartphrase-builder', '/demo/smartphrase-builder/?example=follow-up'], ['preflight-review', '/demo/preflight-review/#emr']]) {
  assert.ok(!home.includes('href="#example-' + slug + '"'), 'Use the full demo from every chart section for ' + slug);
  const page = await readFile('dist/projects/' + slug + '/index.html', 'utf8');
  assert.ok(page.includes('href="' + entry + '"') && !page.includes('href="/#example-' + slug + '"'), 'Open the full app from the case for ' + slug);
  assert.ok(directory.includes('data-demo-link="' + entry + '"'), 'Launch the same clinical activity from Projects for ' + slug);
}
for (const [tag, slug] of home.matchAll(/<a\b[^>]*\bhref="#example-([^"]+)"[^>]*>/g)) {
  assert.ok(!tag.includes('data-example=') && !tag.includes('data-demo-link='), 'Update the address bar on exercise clicks for ' + slug);
  assert.equal(home.split('id="example-' + slug + '"').length - 1, 1, 'One exercise destination for ' + slug);
}
assert.ok(directory.includes('aria-label="Project folders"') && directory.includes('aria-label="Search projects"'));
assert.ok(directory.includes('href="#group-archive"') && directory.includes('All ' + caseLinks(home).length + ' projects'), 'Keep all projects available');
assert.ok(home.includes('data-record-decision') && !selected.includes('data-file'), 'Recording a decision must never open a media file');
for (const [button] of home.matchAll(/<button\b[^>]*\bdata-file\b[^>]*>/g)) {
  assert.ok(/\bdata-url="\/games\/[^"]+"/.test(button), 'A media button needs a game asset');
}
const notes = home.split('id="field-notes"')[1] ?? '';
assert.deepEqual([...notes.matchAll(/href="\/blog\/([^/"]+)\/"/g)].slice(0, 2).map(match => match[1]),
  ['the-smartphrase-lesson-many-nurses-never-get', 'can-leo-fly-on-saturday'], 'Lead with the clinical notes');
assert.ok(home.includes('Lead Clinical Architect for a healthcare reconciliation prototype'));
assert.ok(home.indexOf('Telephone Triage RN') < home.indexOf('Lead Clinical Architect'), 'Lead with the active nursing role');
assert.ok(home.includes('Associate Degree in Nursing') && !/\bBSN\b/i.test(home), 'Show the earned nursing degree');
assert.ok(home.includes('Nationwide Children') && home.indexOf('Nationwide Children') < home.indexOf('OhioHealth Grant Medical Center'), 'Order ED roles by their end dates');
function caseLinks(section) {
  return [...new Set([...section.matchAll(/href="\/projects\/([^/"]+)\/"/g)].map((match) => match[1]))];
}
assert.deepEqual(
  caseLinks(selected),
  ['smartphrase-builder', 'preflight-review', 'project-atlas', 'resume-tailor', 'mathematical-expression-atlas'],
  'Keep the five interactive examples in directory order alongside the hospital operations case'
);
const archive = directory.split('id="group-archive"')[1] ?? '';
assert.equal((directory.match(/data-keywords=/g) ?? []).length, caseLinks(home).length, 'One searchable item per project');
const releaseIds = ['dibs', 'pigeon-eviction', 'coheronia', 'tilth'];
assert.deepEqual([...directory.matchAll(/data-open-game="([^"]+)"/g)].map(m => m[1]), releaseIds, 'Check playable folders');
assert.deepEqual([...home.matchAll(/data-game="([^"]+)"/g)].map(m => m[1]), releaseIds);
for (const slug of releaseIds) {
  const prefix = '/games/' + slug + '/';
  const hasWiki = ['coheronia', 'tilth'].includes(slug);
  const article = await readFile('dist/projects/' + slug + '/index.html', 'utf8');
  const game = home.split('id="window-' + slug + '"')[1].split('</section>')[0];
  assert.ok(!game.includes('target=') && !game.includes('allow-popups') && !game.includes('allow-top-navigation'));
  assert.ok(game.includes('<template>') && game.includes('playsinline'), 'On-demand, inline media for ' + slug);
  for (const action of ['play', 'trailer', 'poster', ...(hasWiki ? ['wiki'] : [])]) {
    assert.ok(article.includes('data-open-file="' + action + '"'));
    assert.ok(game.includes('data-file="' + action + '"'));
  }
  const cover = { dibs: 'poster.svg', 'pigeon-eviction': 'poster.jpg' }[slug] ?? 'poster.webp';
  for (const asset of ['play/index.html', 'trailer.mp4', 'trailer.en.vtt', cover,
    ...(hasWiki ? ['wiki/index.html'] : [])]) {
    assert.ok(game.includes(prefix + asset), 'Missing window asset ' + prefix + asset);
    await access('dist' + prefix + asset);
  }
  assert.equal((home.match(new RegExp('data-open-game="' + slug + '"', 'g')) ?? []).length, 3, 'Desktop, launcher and directory');
  assert.ok(directory.includes('<span id="project-' + slug + '"'), 'The game fragment must not focus the chart on arrival');
}
const guide = 'games/tilth/wiki';
const wikiFiles = await readdir('public/' + guide, { recursive: true, withFileTypes: true });
for (const entry of wikiFiles.filter(e => e.isFile())) {
  const source = path.join(entry.parentPath, entry.name);
  const built = path.join('dist', path.relative('public', source));
  assert.ok((await readFile(source)).equals(await readFile(built)), 'Missing or stale Tilth wiki file ' + built);
}
const pigeonCase = await readFile('dist/projects/pigeon-eviction/index.html','utf8');
assert.ok(pigeonCase.includes('/pigeon-eviction/privacy/') && !pigeonCase.includes('project-shots/pigeon-eviction/trailer'));
assert.ok(caseLinks(archive).includes('bag_of_holding'), 'Keep the evidence workbench in the archive');
const featured = [...directory.matchAll(/<a\b[^>]*\bdata-featured\b[^>]*>/g)].map(([a]) => a.match(/href="([^"]+)"/)[1]);
assert.deepEqual(featured, ['#project-smartphrase-builder', '#project-preflight-review',
  '/projects/hospital-break-coverage/', '#project-project-atlas', '#project-resume-tailor', '#project-mathematical-expression-atlas']);
assert.ok(directory.includes('/projects/canon-hospital-los-application-project/'), 'Keep the hospital proposal available');
assert.ok(archive.indexOf('id="group-games"') > archive.indexOf('id="group-tools"'));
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
  ['clinical', 'Clinical informatics', ['smartphrase-builder', 'preflight-review']],
  ['workflow', 'Workflow tools', ['project-atlas', 'resume-tailor']],
  ['learning', 'Learning design', ['mathematical-expression-atlas']],
];
for (const [key, title, slugs] of folders) {
  const desktop = directory.split(`data-category="${key}"`)[1]?.split(/data-category=|id="group-archive"/)[0] ?? '';
  const compact = selected.split(`<optgroup label="${title}"`)[1]?.split('</optgroup>')[0] ?? '';
  assert.ok(desktop.includes(title), `Missing worklist folder for ${title}`);
  assert.deepEqual([...desktop.matchAll(/href="#project-([^"]+)"/g)].map(m => m[1]), slugs, `Desktop · ${title}`);
  assert.deepEqual([...compact.matchAll(/value="project-([^"]+)"/g)].map(m => m[1]), slugs, `Mobile · ${title}`);
}
assert.ok(!selected.includes('data-project-audience'), 'The old ordering buttons must stay retired');
const primaryLinks = [...directory.matchAll(/<a\b[^>]*\bdata-example="([^"]+)"[^>]*>/g)];
assert.equal(primaryLinks.length, 5);
const archivedDemos = [...archive.matchAll(/<a\b[^>]*\bdata-demo-link="([^"]+)"[^>]*>/g)];
assert.equal(archivedDemos.length, 6, 'Keep all archive browser apps directly accessible');
for (const [tag, url] of archivedDemos) {
  const route = demoRoute(url.replaceAll('&amp;', '&'));
  assert.ok(route && tag.includes('href="' + url + '"'), 'Check the archive demo link for ' + url);
  assert.ok(archive.includes('href="/projects/' + route.slug + '/"'), 'Keep a separate case link for ' + route.slug);
}
for (const [tag, slug] of primaryLinks) {
  const route = demoRoute(tag.match(/data-demo-link="([^"]+)"/)?.[1].replaceAll('&amp;', '&'));
  if (['project-atlas', 'resume-tailor'].includes(slug)) assert.equal(route, null);
  else assert.equal(route?.slug, slug, 'Launch the browser app directly for ' + slug);
  assert.ok(directory.includes('href="/projects/' + slug + '/"'), 'Keep a separate case link for ' + slug);
}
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
assert.ok(home.includes(`href="${preflightPath}"`) && home.includes(`href="${storyPath}"`));
for (const [, link] of feed.matchAll(/<item>.*?<link>([^<]+)<\/link>/gs)) {
  assert.match(link, /^https:\/\/ppeck\.me\/blog\/[\w-]+\/$/, 'Use canonical article links in the RSS feed');
}
assert.ok(feed.includes(storyPath), 'Publish the Preflight article in the notes feed');
assert.ok(!preflight.includes('codeRepository'), 'Preflight keeps its source private');
for (const html of [home, preflight, story]) {
  assert.ok(html.includes('id="workstation"') && html.includes('id="chart-content"'), 'The chart window should surround all page types');
}
assert.ok(preflight.includes(`href="${storyPath}"`) && story.includes(`href="${preflightPath}"`));
assert.ok(preflight.includes(`href="${demoPath}#emr"`) && story.includes(`href="${demoPath}#leo"`));
for (const asset of ['nurse-handoff.png', 'nurse-handoff-mobile.png', 'horizon.webp']) {
  const path = `/assets/blog/preflight/${asset}`;
  assert.ok(story.includes(path), `Article must use ${asset}`);
  await access(`dist${path}`);
}
await access(`dist${demoPath}index.html`);
console.log(`Publication checks passed across ${files.length} built HTML pages.`);
