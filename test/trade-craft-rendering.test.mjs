import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

test('each trade card renders its evidence and description without spilling into the next section', () => {
  const page = readFileSync(new URL('../public/demo/trade-craft-card-library/index.html', import.meta.url), 'utf8');
  const cards = JSON.parse(page.match(/const CARDS=(\[.*\]);/)[1]);
  assert.equal(cards.length, 122);
  const viewer = {};
  // Exercise the shipped renderer without starting the interactive globe.
  const render = vm.runInNewContext(page.slice(page.indexOf('function section('), page.indexOf('function render()')) + '\nshow', {
    document: { querySelectorAll: () => [] }, viewer,
  });
  for (const card of cards) {
    render(card);
    for (const title of ['Accuracy boundary', 'Rewritten card']) {
      const body = viewer.innerHTML.split('<h3>' + title + '</h3>')[1]?.split('<h3>')[0];
      assert.ok(body?.replace(/<[^>]*>/g, '').trim(), card.title + ' · ' + title);
      assert.doesNotMatch(body, /## /, card.title);
    }
    if (card.title === 'Lamplighter') assert.match(viewer.innerHTML, /maintaining street lamps/);
  }
});
