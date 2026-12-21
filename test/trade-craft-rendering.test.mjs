import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = (file) => readFileSync(new URL('../public/demo/trade-craft-card-library/' + file, import.meta.url));
const page = read('index.html').toString();
const offline = read('Trade-Craft.html').toString();
const script = (html) => html.split('<script>')[1].split('</script>')[0];
const original = JSON.parse(read('classic.html').toString().match(/const CARDS=(\[.*?\]);/)[1]);
// Run the shipped model and view helpers before they register DOM listeners.
const logic = script(page).split("if('scrollRestoration' in history)")[0];
const { CARDS, detail, match, compareCards, IMAGES } = vm.runInNewContext(
  logic + '\n;({CARDS, detail, match, IMAGES, compareCards(a,b){pair=[a,b];return compare()}})',
  { document: { querySelector: () => null } },
);

test('each trade keeps its original record, description and evidence boundary', () => {
  assert.equal(CARDS.length, 122);
  assert.equal(original.length, 122);
  for (const [i, card] of CARDS.entries()) {
    for (const key of ['id','slug','content','evidence','source_url']) {
      assert.equal(card[key], original[i][key], card.slug + ' ' + key);
    }
    const html = detail(card);
    for (const title of ['Accuracy boundary', 'Rewritten card']) {
      const body = html.split('<h3>' + title + '</h3>')[1]?.split('<h3>')[0];
      assert.ok(body?.replace(/<[^>]*>/g, '').trim(), card.title + ' · ' + title);
      assert.doesNotMatch(body, /## /, card.title);
    }
    if (card.title === 'Lamplighter') assert.match(html, /maintaining street lamps/);
    assert.ok(html.includes('View original Markdown'));
    assert.doesNotMatch(html, /undefined/);
  }
});

test('location, setting, period and archive text searches agree with the case study', () => {
  const london = match(CARDS, { place: 'London', sort: 'number' });
  assert.equal(london.map(c => c.id).join(','), '90,91,98');
  assert.equal(match(london, { era_key: 'stone' }).length, 0);
  assert.equal(match(CARDS, { place: 'No mapped region' }).length, 57);
  assert.equal(match(CARDS, { setting: 'Off-world' }).length, 2);
  assert.equal(match(CARDS, { q: '1750' }).length, 28);
  assert.equal(match(CARDS, { q: '1750', scope: 'summary' }).length, 0);
  const night = match(CARDS, { shelf: 'night' });
  assert.equal(night.length, 2);
  const comparison = compareCards(52, 98);
  for (const c of night) assert.ok(comparison.includes(c.title));
});

test('the offline edition embeds the published images, map and fonts', () => {
  new vm.Script(script(offline));
  const normalize = js => js.replace(/"(?:data:image\/webp;base64,[A-Za-z0-9+/=]+|(?:plates\/\d+|relief)\.webp)"/g, '"webp"');
  assert.ok(normalize(script(page)) === normalize(script(offline)));
  assert.equal(Object.keys(IMAGES).length, 25);
  for (const image of Object.values(IMAGES)) {
    assert.ok(image.link && image.credit && image.license && image.caption);
    assert.ok(offline.includes(read(image.src).toString('base64')), image.src);
  }
  assert.ok(offline.includes(read('relief.webp').toString('base64')));
  assert.equal(offline.match(/data:font\/woff;base64,/g)?.length, 3);
});
