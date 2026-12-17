import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('../public/games/coheronia/', import.meta.url));
const files = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter(item => item.isFile())
  .map(item => path.relative(dir, path.join(item.parentPath, item.name)).split(path.sep).join('/'));
const text = (name) => readFileSync(path.join(output, name), 'utf8');

// The exported field guide references sibling folders and links to a standalone
// game. Keep the artwork and search index, but route Play back to the open window.
function adaptPage(html) {
  return html
    .replaceAll('../../art/', 'art/')
    .replaceAll('../icons/', 'icons/')
    .replaceAll('../screenshots/', 'screenshots/')
    .replace('../../../coheronia/index.html" target="_blank" rel="noopener">Play Coheronia ↗',
      '../play/index.html?launch=1" data-play>Play Coheronia')
    .replace('Click Launch game to load the game. Use Fullscreen above the game for a larger view. Press Esc to leave fullscreen or close a panel, then Esc again to pause if needed.',
      'Choose Quick Play for a small world. Press Esc to close a panel or pause the game.')
    // Raw Markdown and GitHub cannot be navigated from inside the guide.
    .replace(/\s*<div class="footer-note">\s*Source markdown:[^]+?<\/div>/, '')
    .replace(/<li><a href="https:\/\/github.com\/ppeck1\/coheronia">GitHub repository<\/a><\/li>/, '')
    .replace(/<a href="https:\/\/github.com\/ppeck1\/coheronia\/[^"]+">([^<]+)<\/a>/g, '$1');
}

function importPackage(root) {
  const build = path.resolve(root, 'game/build/portfolio-ready');
  const manifest = JSON.parse(readFileSync(path.join(build, 'build-manifest.json'), 'utf8'));
  function write(file, data) {
    const dest = path.join(output, file);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, data);
  }
  for (const file of ['LICENSE', 'LICENSE-ASSETS.md']) write(file, readFileSync(path.join(build, file)));
  for (const [name, target] of [['web.mp4', 'trailer.mp4'], ['poster.webp', 'poster.webp'], ['launch.en.vtt', 'trailer.en.vtt']]) {
    write(target, readFileSync(path.join(root, 'trailer', 'coheronia-' + name)));
  }
  for (const file of files(path.join(build, 'demo'))) {
    const data = readFileSync(path.join(build, 'demo', file));
    assert.equal(createHash('sha256').update(data).digest('hex'), manifest.sha256['demo/' + file], file);
    if (file.startsWith('coheronia/')) {
      const name = file.slice('coheronia/'.length);
      if (name === 'index.html') {
        // Keep our launcher and reuse the exact engine config from this export.
        const config = JSON.parse(data.toString().match(/new Engine\((\{[^\n]+?\})\);/)[1]);
        write('play/config.js', 'const gameConfig = ' + JSON.stringify(config, null, 2) + ';\n');
      } else if (name === 'index.js') {
        // The public engine API has no suspend-audio hook. Expose this one
        // context to the game frame so minimizing also silences title music.
        const marker = 'GodotAudio.ctx=ctx;';
        assert.equal(data.toString().split(marker).length, 2, 'Check the new engine audio initialization');
        write('play/' + name, data.toString().replace(marker, marker + 'window.coheroniaAudio=ctx;'));
      } else write('play/' + name, data);
    } else if (file.startsWith('coheronia-wiki/') && file !== 'coheronia-wiki/index.html' && !file.endsWith('.md')) {
      const name = file.replace(/^coheronia-wiki\/(?:docs\/(?:wiki\/)?)?/, '');
      if (name.endsWith('.html')) write('wiki/' + name, adaptPage(data.toString()));
      else if (name === 'search.js') {
        write('wiki/search.js', data.toString() + `
if (parent !== window) {
  document.querySelector('[data-play]').addEventListener('click', event => {
    event.preventDefault();
    parent.postMessage({ type: 'workstation:play' }, location.origin);
  });
}
`);
      } else write('wiki/' + name, data);
    }
  }
  assert.equal(files(path.join(output, 'wiki')).filter(item => item.endsWith('.html')).length, manifest.wiki_html_pages);
}

if (process.argv[2]) importPackage(process.argv[2]);
const bundle = new Set(files(output));
const size = name => statSync(path.join(output, name)).size;
for (const file of bundle) assert.ok(size(file) < 50_000_000, 'File too large: ' + file);
for (const file of ['play/index.html', 'wiki/index.html', 'play/index.audio.worklet.js', 'play/index.audio.position.worklet.js',
  'trailer.mp4', 'trailer.en.vtt', 'poster.webp', 'LICENSE', 'LICENSE-ASSETS.md']) {
  assert.ok(bundle.has(file), 'Missing ' + file);
}
const config = JSON.parse(text('play/config.js').slice('const gameConfig = '.length).trim().slice(0, -1));
for (const name of ['index.wasm', 'index.pck']) assert.equal(size('play/' + name), config.fileSizes[name], name);
assert.ok(text('trailer.en.vtt').startsWith('WEBVTT'));
const docs = [...bundle].filter(item => item.endsWith('.html'));
let references = 0;
for (const file of docs) {
  const html = text(file);
  assert.doesNotMatch(html, /target="_blank"|window\.open\(/, file);
  if (file.startsWith('wiki/')) assert.ok(html.includes('data-play'), file);
  for (const [, url] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const local = path.posix.join(path.posix.dirname(file), url.split(/[?#]/)[0]);
    assert.ok(bundle.has(local), file + ' → ' + url);
    references++;
  }
}
const search = JSON.parse(text('wiki/search.js').match(/^const entries = (.+);/)[1]);
for (const [, url] of search) assert.ok(bundle.has('wiki/' + url), 'Missing result ' + url);
console.log('Checked Coheronia game, media, ' + (docs.length - 1) + ' guide pages, ' + references + ' links and ' + search.length + ' search results.');
