import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';

const wiki = new URL('../public/games/tilth/wiki/', import.meta.url);
const read = file => readFileSync(new URL(file, wiki), 'utf8');
const files = new Set(readdirSync(wiki, { recursive: true })
  .map(path => path.replaceAll('\\', '/'))
  .filter(path => statSync(new URL(path, wiki)).isFile()));
const pages = [...files].filter(path => path.endsWith('.html'));
const script = read('assets/index.js');
const { searchRecords, forms } = JSON.parse(script.slice(script.indexOf('{'), script.lastIndexOf('}') + 1));

test('Tilth Wiki ships all pages, reachable from the home page, with local media and working fragments', () => {
  assert.equal(pages.length, 87);
  const links = new Map(pages.map(page => [page, new Set()]));
  const ids = new Map();
  for (const page of pages) {
    const names = [...read(page).matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    ids.set(page, new Set(names));
    assert.equal(ids.get(page).size, names.length, 'Duplicate ID in ' + page);
  }

  function check(file, ref, isLink = false) {
    const context = file + ' → ' + ref;
    if (isLink && /^https:\/\//i.test(ref)) {
      assert.ok(new URL(ref).hostname, context);
      return;
    }
    const url = new URL(ref.replaceAll('&amp;', '&'), new URL(file, wiki));
    const path = decodeURIComponent(url.pathname.slice(wiki.pathname.length));
    assert.ok(ref && url.href.startsWith(wiki.href) && files.has(path), context);
    if (url.hash) assert.ok(ids.get(path)?.has(decodeURIComponent(url.hash.slice(1))), context);
    if (path === 'growth.html' && url.searchParams.has('crop')) {
      const crop = forms.find(form => form.id === url.searchParams.get('crop'));
      assert.ok(crop?.[url.searchParams.get('style')]?.stages.length, context);
    }
    if (isLink && links.has(path)) links.get(file).add(path);
  }

  for (const file of files) {
    assert.ok(statSync(new URL(file, wiki)).size, 'Empty ' + file);
    if (!/\.(html|css|js|svg)$/.test(file)) continue;
    const source = read(file);
    assert.doesNotMatch(source, /target\s*=\s*["']?_(?:blank|top|parent)|window\.open\s*\(/i, file);
    if (file.endsWith('.js')) continue;
    for (const [, tag, attr, ref] of source.matchAll(/<(\w+)\b[^>]*?\s(href|src)="([^"]*)"/gi)) {
      check(file, ref, tag === 'a' && attr === 'href');
    }
    for (const [, ref] of source.matchAll(/url\(\s*["']?([^"')\s]+)/gi)) {
      if (!ref.startsWith('data:image/')) check(file, ref);
    }
  }
  const reachable = new Set(['index.html']);
  for (const page of reachable) for (const target of links.get(page)) reachable.add(target);
  assert.deepEqual(reachable, new Set(pages));
});

test('Tilth Wiki search covers every article exactly once', () => {
  const targets = new Set(searchRecords.map(record => record.url));
  assert.equal(targets.size, searchRecords.length);
  assert.deepEqual(targets, new Set(pages.filter(page => page !== 'index.html')));
});
