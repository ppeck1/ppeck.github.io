// Usage: node scripts/import-tilth-wiki.mjs path/to/Tilth/docs/wiki
// The game build and the static wiki are distributed separately.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2];
assert.ok(source, 'Specify the extracted Tilth docs/wiki directory');
const output = fileURLToPath(new URL('../public/games/tilth/wiki/', import.meta.url));
const pages = readdirSync(source).filter(file => file.endsWith('.html'));
const assets = readdirSync(join(source, 'assets'));
assert.equal(pages.length, 87, 'Check the page count against the v0.22.1 release');
assert.equal(assets.length, 40, 'Unexpected Tilth wiki assets');
assert.ok(pages.includes('index.html') && assets.includes('config.js') && assets.includes('wiki.js'));

function adaptPage(html) {
  return html
    .replaceAll(' target="_blank"', '')
    .replaceAll(' rel="noopener"', '')
    .replace('External links open in a new tab.', 'Select a source address to copy it for later reading.')
    .replace(/<a href="(https:\/\/[^"]+)" rel="noopener noreferrer">([^<]+) ↗<\/a><\/h2>/g,
      '$2</h2><input class="address" aria-label="Source address for $2" readonly value="$1">');
}

// This replaces the optional config.js in the local copy. Keep the wiki's own
// search, calendar and filters intact. Practice gardens never replace Play.
function configureGuide() {
  window.TILTH_GAME = '../play/index.html';
  if (parent !== window) {
    for (const link of document.querySelectorAll('[data-play]')) {
      link.addEventListener('click', event => {
        event.preventDefault();
        parent.postMessage({ type: 'workstation:practice', mode: link.dataset.play }, location.origin);
      });
    }
  }
  for (const input of document.querySelectorAll('.address')) {
    input.addEventListener('click', () => input.select());
  }
  for (const link of document.querySelectorAll('figure a[href^="assets/shot-"]')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      const dialog = document.createElement('dialog');
      dialog.className = 'screenshot';
      dialog.setAttribute('aria-label', 'Full screenshot');
      const close = document.createElement('button');
      close.className = 'button primary';
      close.textContent = 'Back to article';
      close.onclick = () => dialog.close();
      dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
      dialog.onclose = () => dialog.remove();
      dialog.append(close, link.querySelector('img').cloneNode());
      document.body.append(dialog);
      dialog.showModal();
    });
  }
}

const styles = [
  '.source .address { width:100%; padding:7px; color:var(--leaf); background:var(--paper); border:var(--rim); font-size:14px; }',
  'dialog.screenshot { max-width:96vw; max-height:96vh; padding:12px; background:var(--paper); border:var(--rim); border-radius:12px; }',
  'dialog.screenshot::backdrop { background:#10241fba; }',
  'dialog.screenshot img { display:block; max-height:calc(94vh - 86px); max-width:100%; width:auto; margin:10px auto 0; }',
].join('\n');

const bundle = new Map();
for (const page of pages) {
  const html = adaptPage(readFileSync(join(source, page), 'utf8'));
  assert.doesNotMatch(html, /target="_blank"|href="https?:/i, 'Review external links in ' + page);
  bundle.set(page, html);
}
for (const name of assets) {
  assert.match(name, /^[\w.-]+\.(?:css|js|png|svg|txt|webp|woff2)$/);
  let data = readFileSync(join(source, 'assets', name));
  if (name === 'config.js') data = '(' + configureGuide.toString() + ')();\n';
  if (name === 'wiki.css') data = data.toString() + '\n' + styles + '\n';
  bundle.set('assets/' + name, data);
}
mkdirSync(join(output, 'assets'), { recursive: true });
for (const [file, content] of bundle) writeFileSync(join(output, file), content);
console.log('Imported ' + pages.length + ' Tilth pages and ' + assets.length + ' supporting files.');
