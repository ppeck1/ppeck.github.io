// GitHub Pages serves the generated files in dist. Keep both imported guides intact in public.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';

const legacy = 'dist/demo/coheronia-wiki/docs/';
const guide = '/games/coheronia/wiki/';
const current = 'dist' + guide;
const read = file => readFileSync(file, 'utf8');
const pages = dir => readdirSync(dir, { recursive: true })
  .filter(file => file.endsWith('.html')).map(file => file.replaceAll('\\', '/'));
const targets = new Set(pages(current));
const canonical = (html, path) => {
  const tag = '<link rel="canonical" href="https://ppeck.me' + guide + path + '">';
  if (html.includes(tag)) return html;
  assert.ok(html.includes('</head>') && !html.includes('rel="canonical"'), path);
  return html.replace('</head>', '  ' + tag + '\n</head>');
};

// These are the same page in the game export. Keep both URLs functional.
const home = read(current + 'index.html');
const alias = read(current + 'wiki.html');
assert.equal(home, alias, 'Review the guide home alias before canonicalizing different content');
for (const page of ['index.html', 'wiki.html']) writeFileSync(current + page, canonical(home, ''));

// The old breadcrumbs point to empty directories. Send bookmarks to the
// matching guide section and make the breadcrumbs link there directly.
const sections = new Map([
  ['enemies', 'bestiary.html'],
  ['characters', 'character_types.html'],
  ['characters/roles', 'character_types.html#callings'],
  ['characters/ancestries', 'character_types.html#planned-ancestries'],
  ['characters/species', 'character_types.html#species'],
  ['characters/traits', 'character_types.html#traits'],
]);
for (const [folder, target] of sections) {
  const [file, id] = target.split('#');
  assert.ok(targets.has(file) && (!id || read(current + file).includes('id="' + id + '"')), target);
  const index = legacy + 'wiki/' + folder + '/index.html';
  if (existsSync(index)) continue;
  const href = guide + target;
  writeFileSync(index, '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta http-equiv="refresh" content="0;url=' + href + '"><title>Coheronia field guide</title>' +
    '</head><body><a href="' + href + '">Open the Coheronia field guide</a></body></html>\n');
}

// Six legacy reference pages link to unpublished Markdown. Offer the relevant
// current guide instead, without claiming it is the source for the older text.
const references = new Map([
  ['ITEM_GRAPH.html', 'item_graph.html'],
  ['ITEM_AND_RECIPE_MATRIX.html', 'recipes.html'],
  ['VARIABLE_MATRIX.html', 'current_live.html'],
  ['ASSET_ROADMAP.html', 'image_continuation.html'],
  ['IMAGE_INVENTORY_MATRIX.html', 'image_continuation.html'],
  ['UI_ASSET_GAPS.html', 'hud_asset_replacement_studio.html'],
]);
const title = html => html.match(/<title>([^<]+)<\/title>/)?.[1];
const heading = html => html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1];
let equivalent = 0;
for (const file of pages(legacy)) {
  const source = read(legacy + file);
  let html = source.replace(/href="(\.\.?)"/g, (_, part) => {
    const folder = posix.join(posix.dirname(file), part).replace(/^wiki\//, '');
    assert.ok(sections.has(folder), 'Unknown guide breadcrumb in ' + file);
    return 'href="' + guide + sections.get(folder) + '"';
  });
  const reference = references.get(file);
  if (reference && !existsSync(legacy + file.replace('.html', '.md'))) {
    assert.ok(targets.has(reference), reference);
    const label = heading(read(current + reference));
    assert.ok(label, reference);
    html = html.replace(/<a href="[A-Z_]+\.md">View Markdown Source<\/a>/,
      '<a href="' + guide + reference + '">' + label + '</a>')
      .replace(/\s*<div class="footer-note">\s*Source markdown: <a href="[A-Z_]+\.md">[^<]+<\/a>\.\s*<\/div>/, '');
    assert.doesNotMatch(html, /href="[A-Z_]+\.md"/, file);
  }
  // Never infer equivalence from a filename alone. Renamed subjects, removed
  // entries and design documents keep their own pages.
  const path = file.slice('wiki/'.length);
  if (file.startsWith('wiki/') && targets.has(path)) {
    const destination = read(current + path);
    if (title(html) && heading(html) && title(html) === title(destination) && heading(html) === heading(destination)) {
      html = canonical(html, path);
      equivalent++;
    }
  }
  if (source !== html) writeFileSync(legacy + file, html);
}
assert.ok(equivalent > 0, 'Missing matching Coheronia guide pages');
console.log('Prepared legacy Coheronia guide links and ' + equivalent + ' matching canonical URLs.');
