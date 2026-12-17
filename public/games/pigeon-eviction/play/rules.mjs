// Browser port of Pigeon Eviction 1.9.0. Wire and perch numbers start at one.
// Keep empty perches in place so every bird retains its identity for the match.
const full = [1, 3, 7, 15, 31];
export const levels = [
  { level: 1, title: 'Terrified Tooter', subtitle: 'Easy', winningPercent: 35, rewardBase: 20 },
  { level: 2, title: 'Dookie Defense', subtitle: 'Medium', winningPercent: 70, rewardBase: 35 },
  { level: 3, title: 'Strategic Splatter', subtitle: 'Hard', winningPercent: 100, rewardBase: 50 },
];

const lossLines = [
  "You got poo on you.",
  "You lose. Your head loses harder.",
  "Well, that’s a crappy ending.",
  "That pigeon took it personally.",
  "Nice hair. Shame about the poo.",
  "Your head is not a public toilet.",
  "That was a load of crap.",
  "You’ve been promoted to bird toilet.",
  "The pigeon left you a parting gift.",
  "You lost. The pigeon let it go.",
  "Congratulations. You're now a designated dropping zone.",
  "Your new title is Chief Executive Turd.",
  "You've been officially classified as a public restroom.",
  "You've lost to a creature that regularly fights its own reflection.",
  "The pigeons have issued a formal statement. It's on your head.",
  "Congratulations on becoming a biological splash zone.",
  "Your strategic contributions to society have been deposited directly onto the pavement.",
  "You've been promoted to Assistant to the Regional Birdbath. No water included.",
  "The pigeons have left you a review. One star. Five droppings.",
  "You are now legally considered a park bench.",
  "The birds have spoken. Unfortunately, from the wrong end.",
  "Your opponent has approximately six brain cells. They still won.",
  "Thank you for participating in the pigeon enrichment program.",
];

// RandomSource.kt uses a separate FNV-1a / SplitMix64 stream for each decision.
// Store the signed seed as a decimal string to survive a JSON round trip.
function stream(seed, purpose, turn = 0) {
  const uint64 = value => BigInt.asUintN(64, value);
  let state = 0xcbf29ce484222325n;
  const input = `pigeon-rng-v1|${seed}|${purpose.length}:${purpose}|${turn}`;
  for (const byte of new TextEncoder().encode(input)) {
    state = uint64((state ^ BigInt(byte)) * 0x100000001b3n);
  }
  return bound => {
    const n = BigInt(bound);
    while (true) {
      state = uint64(state + 0x9e3779b97f4a7c15n);
      let value = uint64((state ^ (state >> 30n)) * 0xbf58476d1ce4e5b9n);
      value = uint64((value ^ (value >> 27n)) * 0x94d049bb133111ebn);
      value = (value ^ (value >> 31n)) >> 1n;
      const result = value % n;
      if (value - result + n <= 1n << 63n) return Number(result);
    }
  };
}

const inRange = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
const bit = perch => 1 << (perch - 1);
const occupied = (masks, wire, mask) =>
  inRange(wire, 1, 5) && inRange(mask, 1, 31) && (mask & masks[wire - 1]) === mask;
export const popcount = mask => {
  let count = 0;
  for (; mask; mask &= mask - 1) count++;
  return count;
};

export function slotIndex(wire, perch) {
  if (!inRange(wire, 1, 5) || !inRange(perch, 1, wire)) throw new RangeError('Invalid wire or perch');
  return wire * (wire - 1) / 2 + perch - 1;
}

function checkMasks(masks) {
  if (!Array.isArray(masks) || masks.length !== 5 || full.some((max, i) => !inRange(masks[i], 0, max))) {
    throw new Error('Invalid board');
  }
}

export function counts(masks) {
  checkMasks(masks);
  return masks.map(popcount);
}

export function starterIds(birds) {
  return birds.filter(bird => bird.starter).map(bird => bird.id);
}

function playableIds(birds, owned) {
  const known = new Set(birds.map(bird => bird.id));
  return [...new Set([...owned, ...starterIds(birds)])].filter(id => known.has(id));
}

export function createMatch({
  birds, owned = [], guaranteed = null, mode = 'solo', level = 1, opener = 1,
  seed = crypto.getRandomValues(new BigInt64Array(1))[0],
}) {
  const ids = playableIds(birds, owned);
  if (!ids.length) throw new Error('No available birds');
  const draw = stream(seed, 'lineup');
  const lineup = Array.from({ length: 15 }, () => ids[draw(ids.length)]);
  if (ids.includes(guaranteed)) lineup[draw(lineup.length)] = guaranteed;
  if (mode === 'solo') opener = 1;
  return validate({
    id: crypto.getRandomValues(new Uint32Array(4)).join('-'),
    seed: String(seed), mode, level: mode === 'solo' ? level : null,
    opener, actor: opener, turn: 0, done: false, history: [],
    masks: [...full], lineup, selection: null, order: [],
  });
}

// Replay at most 15 removals before trusting a saved board or scoring it.
export function validate(match) {
  const { id, seed, mode, level, opener, actor, masks, lineup, history, turn, done, selection, order } = match;
  if (typeof id !== 'string' || !id || typeof seed !== 'string' || !/^-?\d{1,19}$/.test(seed)
      || String(BigInt.asIntN(64, BigInt(seed))) !== seed) throw new Error('Invalid match identity');
  if (!inRange(opener, 1, 2) || !['solo', 'shared'].includes(mode)
      || (mode === 'solo' ? opener !== 1 || !inRange(level, 1, 3) : level !== null)) {
    throw new Error('Invalid match settings');
  }
  if (!Array.isArray(lineup) || lineup.length !== 15 || !lineup.every(id => typeof id === 'string' && /^[a-z0-9_-]+$/.test(id))) {
    throw new Error('Invalid bird lineup');
  }
  checkMasks(masks);
  if (!Array.isArray(history) || history.length !== turn || !inRange(turn, 0, 15)) throw new Error('Invalid turn');
  const board = [...full];
  let next = opener;
  for (const move of history) {
    if (move.actor !== next || !occupied(board, move.wire, move.mask)) throw new Error('Invalid move history');
    if (!inRange(move.heroPerch, 1, move.wire) || !(move.mask & bit(move.heroPerch))) throw new Error('Invalid final perch');
    board[move.wire - 1] ^= move.mask;
    next = 3 - next;
  }
  if (board.some((mask, i) => mask !== masks[i]) || done !== !board.some(Boolean)
      || actor !== (done ? 3 - next : next)) throw new Error('Board and move history disagree');
  if (!Array.isArray(order) || order.length > 5 || new Set(order).size !== order.length) throw new Error('Invalid selection order');
  if (selection === null) {
    if (order.length) throw new Error('Selection was cleared');
  } else if (done || (mode === 'solo' && actor === 2) || !occupied(masks, selection.wire, selection.mask)
      || order.length !== popcount(selection.mask)
      || !order.every(perch => inRange(perch, 1, selection.wire) && (selection.mask & bit(perch)))) {
    throw new Error('Invalid bird selection');
  }
  return match;
}

export function toggle(match, wire, perch) {
  validate(match);
  slotIndex(wire, perch);
  if (match.done || (match.mode === 'solo' && match.actor === 2)) throw new Error('No player turn');
  const bird = bit(perch);
  if (!(match.masks[wire - 1] & bird)) return match;
  const same = match.selection?.wire === wire;
  const mask = same ? match.selection.mask ^ bird : bird;
  const order = same ? match.order.filter(p => p !== perch) : [];
  if (mask & bird) order.push(perch);
  return { ...match, selection: mask ? { wire, mask } : null, order };
}

export function commit(match, move = match.selection) {
  validate(match);
  if (match.done || !move || !occupied(match.masks, move.wire, move.mask)) throw new Error('No legal move');
  const { actor, turn } = match;
  if (('matchId' in move && move.matchId !== match.id) || ('actor' in move && move.actor !== actor)
      || ('turn' in move && move.turn !== turn)) throw new Error('Stale move');
  const { wire, mask } = move;
  const masks = [...match.masks];
  masks[wire - 1] ^= mask;
  const done = !masks.some(Boolean);
  const last = match.order.at(-1);
  const heroPerch = match.selection?.wire === wire && last && (mask & bit(last)) ? last : 32 - Math.clz32(mask);
  return {
    ...match, masks, done, turn: turn + 1, actor: done ? actor : 3 - actor,
    history: [...match.history, { actor, wire, mask, heroPerch }], selection: null, order: [],
  };
}

// Misère Nim. With only singletons left, an odd number forces the mover to lose.
// Otherwise the usual Nim xor determines whether a winning reply exists.
function winning(rows) {
  const nim = rows.reduce((xor, n) => xor ^ n, 0);
  return rows.some(n => n > 1) ? nim !== 0 : nim === 0;
}

export function choices(rows) {
  if (!Array.isArray(rows) || rows.length !== 5 || full.some((_, i) => !inRange(rows[i], 0, i + 1))) throw new Error('Invalid counts');
  const moves = [];
  rows.forEach((n, i) => {
    const child = [...rows];
    for (let count = 1; count <= n; count++) {
      child[i]--;
      moves.push({ wire: i + 1, count, winning: !winning(child) });
    }
  });
  return moves;
}

export function botMove(match) {
  validate(match);
  if (match.done || match.actor !== 2 || match.mode !== 'solo') throw new Error('No bot turn');
  const choose = stream(match.seed, 'bot-choice', match.turn);
  const sample = stream(match.seed, 'bot-perches', match.turn);
  const moves = choices(counts(match.masks));
  const good = moves.filter(m => m.winning);
  const other = moves.filter(m => !m.winning);
  const takeWin = good.length && (!other.length || choose(100) < levels[match.level - 1].winningPercent);
  const bucket = takeWin ? good : other;
  const { wire, count } = bucket[choose(bucket.length)];
  // Pick physical birds only after the strategy so large wires get no extra weight.
  const perches = Array.from({ length: wire }, (_, i) => bit(i + 1)).filter(b => match.masks[wire - 1] & b);
  let mask = 0;
  for (let i = 0; i < count; i++) {
    const j = i + sample(perches.length - i);
    [perches[i], perches[j]] = [perches[j], perches[i]];
    mask |= perches[i];
  }
  return { matchId: match.id, turn: match.turn, actor: match.actor, wire, mask };
}

function gradeMatch(history) {
  const rows = counts(full);
  let successes = 0, opportunities = 0;
  for (const move of history) {
    const count = popcount(move.mask);
    if (move.actor === 1) {
      const options = choices(rows);
      const good = options.filter(option => option.winning);
      if (good.length && good.length < options.length) {
        opportunities++;
        if (good.some(option => option.wire === move.wire && option.count === count)) successes++;
      }
    }
    rows[move.wire - 1] -= count;
  }
  if (!opportunities) return { successes, opportunities, score: null, stars: null, title: null };
  const score = Math.round(100 * successes / opportunities);
  const title = score === 100 ? 'Master of the Wires' : score >= 75 ? 'Flock Captain' :
    score >= 50 ? 'Wire Scout' : 'Rooftop Rookie';
  const stars = successes === opportunities ? 3 : successes * 2 >= opportunities ? 2 : successes ? 1 : 0;
  return { successes, opportunities, score, stars, title };
}

export function outcome(match, birds, owned = []) {
  validate(match);
  if (!match.done) throw new Error('Match is still in progress');
  const { actor: loser, seed, turn, history, mode, level } = match;
  const winner = 3 - loser;
  const grade = mode === 'solo' ? gradeMatch(history) : null;
  const ids = playableIds(birds, owned);
  const locked = birds.filter(bird => !ids.includes(bird.id));
  const eligible = grade && winner === 1 && locked.length;
  const chance = eligible ? levels[level - 1].rewardBase + Math.floor((grade.score ?? 0) / 10) : null;
  const roll = eligible ? stream(seed, 'reward-roll', turn)(100) : null;
  const awarded = eligible && roll < chance ? locked[stream(seed, 'reward-card', turn)(locked.length)].id : null;
  if (awarded) ids.push(awarded);
  const { wire: heroWire, heroPerch } = history.at(-1);
  const heroBird = match.lineup[slotIndex(heroWire, heroPerch)];
  const lossCaption = mode === 'shared' || loser === 1 ? lossLines[stream(seed, 'loss-caption', turn)(lossLines.length)] : null;
  return { winner, loser, grade, chance, roll, awarded, owned: ids, heroBird, heroWire, heroPerch, lossCaption, fullBook: ids.length === birds.length };
}
