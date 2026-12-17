// Browser mix of the Android 1.9.0 sound catalog. Each clip is loaded on demand.
// The filenames and weights follow PreparedSounds and SoundChoices.
const counts = { intro: 1, tic: 10, shoo: 11, flap: 8, splat: 5, lost: 10, yay: 11, stall: 7, wait: 11 };
const levels = { intro: .85, tic: .425, shoo: .85, flap: .48, splat: .8, lost: .85, yay: .85, stall: .65, wait: .65 };
const previous = new Map();
const playing = new Map();
const decoded = new Map();
let context, output, effects, idleTimer, impactTimer;
let visible = true, muted = false, introduced = false, scene = 'home';
let losses = 0, celebrate = false, menuEntry = false;
const enabled = () => visible && !muted && !document.hidden;

function choose(kind) {
  const choices = [];
  let total = 0;
  for (let rank = 1; rank <= counts[kind]; rank++) {
    if (counts[kind] > 1 && previous.get(kind) === rank) continue;
    total += kind === 'flap' ? 1 / rank ** 2 : Math.exp(-.22 * (rank - 1));
    choices.push({ rank, total });
  }
  const draw = Math.random() * total;
  const { rank } = choices.find(choice => draw < choice.total);
  previous.set(kind, rank);
  return kind + String(rank).padStart(2, '0');
}

async function buffer(name) {
  if (decoded.has(name)) return decoded.get(name);
  const response = await fetch(new URL(`./sounds/${name}.mp3`, import.meta.url));
  if (!response.ok) throw new Error('Sound unavailable');
  const clip = await context.decodeAudioData(await response.arrayBuffer());
  if (decoded.size >= 12) decoded.delete(decoded.keys().next().value);
  decoded.set(name, clip);
  return clip;
}

function mix() {
  effects.gain.value = playing.has('intro') || playing.has('lost') ? .45 : 1;
}

function stop(kind) {
  const item = playing.get(kind);
  if (!item) return;
  playing.delete(kind);
  if (item.source) {
    if (enabled()) {
      item.volume.gain.setTargetAtTime(0, context.currentTime, .025);
      item.source.stop(context.currentTime + .11);
    } else item.source.stop();
  }
  mix();
}

function idle(delay = 18000) {
  clearTimeout(idleTimer);
  if (!enabled() || !context || playing.size || impactTimer) return;
  idleTimer = setTimeout(() => {
    if (!enabled() || playing.size) return;
    menuEntry = false;
    start(scene === 'game' ? 'stall' : 'wait');
  }, menuEntry ? 0 : delay);
}

function advance(delay) {
  // A loss recording gets its entire ending even if the player starts a new round.
  if (!enabled() || playing.has('intro') || playing.has('lost') || impactTimer) return;
  if (losses) {
    losses--;
    stop('splat');
    stop('stall');
    start('lost');
  } else if (celebrate && !playing.has('shoo')) {
    celebrate = false;
    start('yay');
  } else idle(delay);
}

async function start(kind, when = 0) {
  clearTimeout(idleTimer);
  stop(kind);
  const item = {};
  playing.set(kind, item);
  mix();
  const finish = () => {
    if (playing.get(kind) !== item) return;
    playing.delete(kind);
    mix();
    advance(kind === 'tic' ? 4000 : 18000);
  };
  try {
    const clip = await buffer(choose(kind));
    if (playing.get(kind) !== item) return;
    const source = item.source = context.createBufferSource();
    const volume = item.volume = context.createGain();
    volume.gain.value = levels[kind];
    source.buffer = clip;
    source.connect(volume).connect(kind === 'intro' || kind === 'lost' ? output : effects);
    source.onended = finish;
    const at = Math.max(when, context.currentTime);
    source.start(at);
    if (kind === 'shoo' && !item.suppressWings) start('flap', at + clip.duration * .4);
  } catch {
    // Slow or unavailable audio must never hold a turn up.
    finish();
  }
}

function unlock() {
  if (!enabled() || !window.AudioContext || navigator.userActivation?.hasBeenActive === false) return false;
  try {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      effects = context.createGain();
      effects.connect(output).connect(context.destination);
      idle(4000);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return true;
  } catch { return false; }
}

function play(kind) {
  if (!Object.hasOwn(counts, kind) || !unlock()) return;
  if (kind === 'intro') {
    if (introduced || playing.has('lost')) return;
    introduced = true;
    stop('wait');
  }
  if (['shoo', 'tic', 'lost', 'splat', 'yay'].includes(kind)) {
    stop('stall');
    stop('flap');
    const shoo = playing.get('shoo');
    if (shoo) shoo.suppressWings = true;
  }
  if (kind === 'shoo') {
    celebrate = false;
    stop('yay');
  }
  if (kind === 'lost' || kind === 'splat') stop('shoo');
  if (kind === 'lost') {
    start('splat');
    losses++;
    clearTimeout(impactTimer);
    impactTimer = setTimeout(() => { impactTimer = null; advance(); }, 350);
  } else if (kind === 'yay') {
    celebrate = true;
    advance();
  } else start(kind);
}

function setScene(next) {
  if (next === scene) return;
  scene = next;
  menuEntry = (next === 'menu' || next === 'result') && !playing.has('wait');
  stop('stall');
  if (next === 'game') stop('wait');
  if (next !== 'result') {
    celebrate = false;
    stop('yay');
    stop('shoo');
    stop('flap');
  }
  idle(4000);
}

function sync() {
  if (!context) return;
  output.gain.value = enabled() ? 1 : 0;
  if (!enabled()) {
    clearTimeout(idleTimer);
    clearTimeout(impactTimer);
    impactTimer = null;
    losses = 0;
    celebrate = false;
    for (const kind of playing.keys()) {
      if (muted || (kind !== 'intro' && kind !== 'lost')) stop(kind);
    }
    context.suspend().catch(() => {});
  } else if (unlock()) advance(4000);
}

document.addEventListener('visibilitychange', sync);
export const audio = {
  unlock, play, setScene,
  setMuted(value) { muted = value; sync(); },
  setVisible(value) { visible = value; sync(); },
};
