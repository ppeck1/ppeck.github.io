import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/startup.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
});

function setup({ storage = new Map(), reducedMotion = false, state = null, width = 1280, height = 720 } = {}) {
  const timers = new Map();
  const document = { activeElement: null };
  function target() {
    const listeners = new Map();
    return {
      addEventListener(name, handler) { listeners.set(name, handler); },
      send(name, from = this) { listeners.get(name)({ preventDefault() {}, target: from }); },
      focus() { document.activeElement = this; },
    };
  }
  const dialog = {
    ...target(), open: false, dataset: {},
    showModal() { this.open = true; },
    close() { this.open = false; },
  };
  const power = target(), skip = target(), shortcut = target();
  const tone = {
    plays: 0, paused: true, preload: 'none',
    play() { this.plays++; this.paused = false; return Promise.reject(new Error('Audio blocked')); },
    pause() { this.paused = true; },
  };
  const camera = {
    ...target(),
    style: { setProperty(name, value) { this[name] = value; } },
    getBoundingClientRect: () => ({ width, height }),
  };
  const room = { style: {} };
  const glass = {
    getBoundingClientRect: () => ({
      left: width * .22, right: width * .78, top: height * .08, bottom: height * .52,
    }),
  };
  const elements = {
    'boot-screen': dialog, 'boot-power': power, 'boot-skip': skip, 'boot-tone': tone,
    'boot-camera': camera, 'boot-room': room, 'boot-glass': glass,
  };
  document.getElementById = (id) => elements[id];
  const motion = { ...target(), matches: reducedMotion };
  const history = { state, replaceState(_, __, path) { this.path = path; } };
  const exports = {};
  const window = { ...target(), matchMedia: () => motion };
  vm.runInNewContext(outputText, {
    exports, document, window, history,
    location: { pathname: '/', search: '?source=demo' },
    localStorage: {
      getItem(key) { return storage.get(key); },
      setItem(key, value) { storage.set(key, value); },
    },
    setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  });
  function advance() {
    assert.equal(timers.size, 1);
    const [[fn, delay]] = timers;
    timers.delete(fn);
    fn();
    return delay;
  }
  return { dialog, power, skip, shortcut, motion, timers, document, advance, history, window, camera, glass, room, tone, ...exports.mountStartup(shortcut) };
}

test('first visit waits for power, then zooms through the screen even with sound blocked', () => {
  const storage = new Map();
  const { dialog, timers, enter, document, power, skip, shortcut, camera, tone } = setup({ storage });
  enter('', true);
  assert.equal(dialog.open, true);
  assert.equal(dialog.dataset.phase, 'standby');
  assert.equal(document.activeElement, power);
  assert.equal(timers.size, 0);
  assert.equal(tone.plays, 0);
  power.send('click');
  assert.equal(dialog.dataset.phase, 'starting');
  assert.equal(document.activeElement, skip);
  assert.equal(tone.plays, 1);
  assert.equal(tone.currentTime, 0);
  assert.equal(power.disabled, true);
  power.send('click');
  assert.equal(tone.plays, 1);
  camera.send('animationend', power);
  assert.equal(dialog.open, true);
  camera.send('animationend');
  assert.equal(timers.size, 0);
  assert.equal(tone.paused, true);
  assert.equal(dialog.open, false);
  assert.equal(document.activeElement, shortcut);
  const again = setup({ storage });
  again.enter('', true);
  assert.equal(again.dialog.open, false);
  assert.equal(again.tone.preload, 'none');
  again.enter('startup', false);
  assert.equal(again.dialog.open, true);
  assert.equal(again.history.path, '/?source=demo');
});

test('links, desktop shortcuts and back navigation bypass startup without consuming the first visit', () => {
  const { enter, dialog } = setup();
  for (const hash of ['summary', 'documents', 'history', 'projects', 'project-tilth', 'group-archive', 'notes', 'contact', 'desktop',
    'project-smartphrase-builder', 'project-preflight-review', 'example-smartphrase-builder', 'example-preflight-review']) {
    enter(hash, true);
    assert.equal(dialog.open, false, hash);
  }
  enter('', false);
  assert.equal(dialog.open, false);
  const returning = setup({ state: { chartReturn: { game: 'tilth' } } });
  returning.enter('', true);
  assert.equal(returning.dialog.open, false);
  enter('', true);
  assert.equal(dialog.open, true);
});

test('skip and Esc cancel all timers, remember the visit and allow replay', () => {
  const storage = new Map();
  const { dialog, enter, open, timers, power, skip, shortcut, document, tone } = setup({ storage });
  enter('', true);
  skip.send('click');
  assert.equal(tone.plays, 0);
  assert.equal(dialog.open, false);
  enter('', true);
  assert.equal(dialog.open, false);
  open();
  power.send('click');
  dialog.send('cancel');
  assert.equal(tone.paused, true);
  assert.equal(power.disabled, false);
  tone.currentTime = 1.6;
  assert.equal(timers.size, 0);
  assert.equal(document.activeElement, shortcut);
  open();
  power.send('click');
  assert.equal(tone.currentTime, 0);
  assert.equal(tone.plays, 2);
  skip.send('click');
  assert.equal(tone.paused, true);
  assert.equal(timers.size, 0);
  assert.equal(dialog.open, false);
});

test('following a deep link mid-intro cancels the pending focus change', () => {
  const { dialog, timers, power, shortcut, document, enter, tone, room } = setup();
  enter('', true);
  power.send('click');
  enter('documents', false);
  assert.equal(room.style.clipPath, '');
  assert.equal(tone.paused, true);
  assert.equal(timers.size, 0);
  assert.equal(dialog.open, false);
  assert.notEqual(document.activeElement, shortcut);
});

test('reduced motion skips the animation on power or when enabled partway through', () => {
  const { dialog, timers, motion, open, power, tone } = setup({ reducedMotion: true });
  open();
  assert.equal(dialog.open, true);
  power.send('click');
  assert.equal(dialog.open, false);
  assert.equal(timers.size, 0);
  assert.equal(tone.plays, 0);
  motion.matches = false;
  open();
  power.send('click');
  motion.matches = true;
  motion.send('change');
  assert.equal(dialog.open, false);
  assert.equal(timers.size, 0);
});

test('disabled storage or unavailable dialog support cannot lock visitors out', () => {
  const { enter, skip, dialog } = setup({ storage: null });
  enter('', true);
  assert.equal(dialog.open, true);
  skip.send('click');
  assert.equal(dialog.open, false);
  delete dialog.showModal;
  enter('', true);
  assert.equal(dialog.open, false);
});

test('the final frame covers the entire viewport and zooms toward the aperture center', () => {
  for (const [width, height] of [[1280,720], [390,844], [2560,1080]]) {
    const { open, power, camera, room, glass, advance, dialog } = setup({ width, height });
    open();
    power.send('click');
    const { top, right, bottom, left } = glass.getBoundingClientRect();
    const zoom = Number(camera.style['--zoom']);
    assert.ok((right - left) * zoom > width);
    assert.ok((bottom - top) * zoom > height);
    assert.equal((top + bottom) / 2 + parseFloat(camera.style['--pan-y']), height / 2);
    assert.equal((left + right) / 2 + parseFloat(camera.style['--pan-x']), width / 2);
    assert.match(room.style.clipPath, /polygon\(evenodd/);
    assert.ok(advance() < 3000, 'fallback exits even if animationend never arrives');
    assert.equal(dialog.open, false);
  }
});

test('rotating the phone cancels a stale zoom but leaves standby available', () => {
  const { open, window, dialog, power, tone, timers } = setup();
  open();
  window.send('resize');
  assert.equal(dialog.open, true);
  power.send('click');
  window.send('resize');
  assert.equal(dialog.open, false);
  assert.equal(tone.paused, true);
  assert.equal(timers.size, 0);
});
