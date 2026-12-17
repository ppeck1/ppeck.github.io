import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  botMove, choices, commit, counts, createMatch, outcome, slotIndex, starterIds, toggle, validate,
} from '../public/games/pigeon-eviction/play/rules.mjs';

const { birds } = JSON.parse(readFileSync(new URL('../public/games/pigeon-eviction/play/birds.json', import.meta.url)));
const start = options => createMatch({ birds, seed: 938201, level: 3, ...options });
const replay = (moves, options) => moves.reduce((m, [wire, mask]) => commit(m, { wire, mask }), start(options));

test('all 720 Pigeon Eviction positions and 5,400 transitions agree with recursive misère play', () => {
  // Independent solver. An empty board means the previous player lost.
  const solved = new Map([['0,0,0,0,0', true]]);
  function wins(rows) {
    const key = rows.join(',');
    if (!solved.has(key)) {
      const win = rows.some((size, index) => {
        for (let n = 0; n < size; n++) {
          const next = rows.slice();
          next[index] = n;
          if (!wins(next)) return true;
        }
        return false;
      });
      solved.set(key, win);
    }
    return solved.get(key);
  }
  let states = 0, transitions = 0;
  function visit(rows) {
    if (rows.length < 5) {
      for (let n = 0; n <= rows.length + 1; n++) visit([...rows, n]);
      return;
    }
    states++;
    for (const move of choices(rows)) {
      const next = rows.slice();
      next[move.wire - 1] -= move.count;
      assert.equal(move.winning, !wins(next));
      transitions++;
    }
  }
  visit([]);
  assert.deepEqual([states, transitions], [720, 5400]);
});

test('one wire can lose nonadjacent birds, switching wires replaces the selection', () => {
  const original = start({ mode: 'shared', opener: 2 });
  const draft = [1, 3, 5].reduce((m, perch) => toggle(m, 5, perch), original);
  assert.deepEqual(draft.selection, { wire: 5, mask: 0b10101 });
  const other = toggle(draft, 2, 2);
  assert.deepEqual(other.order, [2]);
  assert.equal(toggle(other, 2, 2).selection, null);
  const after = commit(draft);
  assert.deepEqual(after.masks, [1, 3, 7, 15, 0b01010]);
  assert.equal(after.actor, 1);
  assert.equal(toggle(after, 5, 1), after);
  assert.equal(after.selection, null);
  assert.equal(original.masks[4], 31);
  assert.deepEqual(after.lineup, original.lineup);
  assert.equal(slotIndex(1, 1), 0);
  assert.equal(slotIndex(5, 5), 14);
});

test('saved turns preserve pending selections and reject corrupt or delayed actions', () => {
  const draft = toggle(start({ seed: -9223372036854775808n }), 5, 4);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(draft))), draft);
  assert.throws(() => validate({ ...draft, order: [3] }));
  assert.throws(() => commit(start()));
  for (const mask of [0, -1, 3, 1.5, 2 ** 32 + 1]) assert.throws(() => commit(start(), { wire: 1, mask }));
  const next = commit(draft);
  assert.throws(() => toggle(next, 4, 1));
  assert.throws(() => commit(next, draft.selection));
  assert.throws(() => validate({ ...next, masks: draft.masks }));
  const move = botMove(next);
  assert.deepEqual(move, botMove(JSON.parse(JSON.stringify(next))));
  assert.throws(() => commit(next, { ...move, matchId: 'another' }));
  assert.throws(() => commit(next, { ...move, actor: 1 }));
  assert.throws(() => commit(next, { ...move, turn: 0 }));
  assert.throws(() => commit(commit(next, move), move));
});

test('bot strategy uses the 35, 70 and 100 percent cutoffs before sampling occupied perches', () => {
  // The first bot-choice rolls for seeds 121, 2, 44, 104 and 106 are 34, 35, 69, 70 and 99.
  for (const [level, seed, shouldWin] of [[1,121,true], [1,2,false], [2,44,true], [2,104,false], [3,106,true]]) {
    const board = replay([[5, 3]], { seed, level });
    const move = botMove(board);
    const reply = commit(board, move);
    assert.equal(choices(counts(reply.masks)).every(m => !m.winning), shouldWin);
  }
});

test('single and multiple last pigeons both lose, using the last tapped bird for the finale', () => {
  const board = replay([[1,1], [2,3], [3,7], [4,15]], { mode: 'shared', opener: 2 });
  const draft = [5, 1, 3, 4, 2].reduce((m, perch) => toggle(m, 5, perch), board);
  const end = commit(draft);
  assert.equal(end.done, true);
  const result = outcome(end, birds);
  assert.equal(result.winner, 1);
  assert.equal(result.loser, 2);
  assert.equal(result.heroPerch, 2);
  assert.equal(result.heroBird, end.lineup[slotIndex(5, 2)]);
  assert.ok(result.lossCaption);
  assert.equal(result.grade, null);
  assert.equal(result.awarded, null);
  assert.throws(() => commit(end, { wire: 1, mask: 1 }));
  let singles = start();
  while (!singles.done) {
    const index = singles.masks.findIndex(Boolean);
    const mask = singles.masks[index];
    singles = commit(singles, { wire: index + 1, mask: mask & -mask });
  }
  assert.equal(singles.turn, 15);
  assert.equal(outcome(singles, birds).loser, 1);
  assert.equal(outcome(singles, birds).awarded, null);
});

// Android GradingRewardsTest.kt's eight-turn replays expressed as absolute perch masks.
const perfect = [[1,1], [2,1], [3,7], [4,7], [5,15], [2,2], [4,8], [5,16]];
const twoOfThree = [[1,1], [2,1], [2,2], [3,3], [3,4], [4,7], [5,31], [4,8]];

test('solo stars count only strategic decisions, and reward rolls use strict integer cutoffs', () => {
  const result = outcome(replay(perfect), birds);
  assert.equal(result.winner, 1);
  assert.equal(result.lossCaption, null);
  assert.deepEqual(result.grade, { successes: 3, opportunities: 3, score: 100, stars: 3, title: 'Master of the Wires' });
  const partial = outcome(replay(twoOfThree, { level: 2 }), birds);
  assert.deepEqual(partial.grade, { successes: 2, opportunities: 3, score: 67, stars: 2, title: 'Wire Scout' });
  for (const [level, moves, chance, below, equal] of [[1,perfect,30,57,61], [2,twoOfThree,41,25,21], [3,perfect,60,233,69]]) {
    const won = outcome(replay(moves, { level, seed: below }), birds);
    const missed = outcome(replay(moves, { level, seed: equal }), birds);
    assert.equal(won.chance, chance);
    assert.equal(won.roll, chance - 1);
    assert.ok(won.awarded);
    assert.equal(missed.roll, chance);
    assert.equal(missed.awarded, null);
  }
});

test('the starter book, unlocked bird and guaranteed next appearance follow the Android catalog', () => {
  const starters = starterIds(birds);
  assert.deepEqual(starters, ['pavement-paul', 'dot', 'sir-lean']);
  assert.deepEqual(start().lineup, [2,0,0,2,1,2,0,1,0,1,2,1,0,1,2].map(i => starters[i]));
  const result = outcome(replay(perfect), birds, starters);
  assert.equal(result.awarded, 'medal-pigeon');
  assert.deepEqual(result.owned, [...starters, result.awarded]);
  const owned = birds.map(b => b.id);
  const options = { owned, seed: 6 };
  const unseen = owned.find(id => !start(options).lineup.includes(id));
  assert.ok(unseen);
  assert.ok(start({ ...options, guaranteed: unseen }).lineup.includes(unseen));
  const fullBook = outcome(replay(perfect), birds, owned);
  assert.equal(fullBook.fullBook, true);
  assert.equal(fullBook.awarded, null);
});
