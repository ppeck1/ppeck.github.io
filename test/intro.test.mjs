import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/components/IntroSequence.astro', import.meta.url), 'utf8');
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1];
const { outputText } = ts.transpileModule(script, { compilerOptions: { target: ts.ScriptTarget.ES2022 } });

function setup(reducedMotion = false) {
  const timers = new Set();
  const document = { activeElement: null };
  function target() {
    const listeners = new Map();
    return {
      addEventListener(name, handler) { listeners.set(name, handler); },
      send(name, props) { listeners.get(name)({ preventDefault() {}, ...props }); },
      focus() { document.activeElement = this; },
    };
  }
  const dialog = {
    ...target(), open: false, dataset: {},
    showModal() { this.open = true; },
    close() { this.open = false; },
  };
  const tone = {
    plays: 0, paused: true,
    play() { this.plays++; this.paused = false; return Promise.reject(new Error('Unavailable')); },
    pause() { this.paused = true; },
  };
  const power = target(), skip = target(), start = target();
  const elements = { 'boot-screen': dialog, 'boot-tone': tone, 'boot-power': power, 'boot-skip': skip, 'ws-start': start };
  document.getElementById = (id) => elements[id];
  const motion = { ...target(), matches: reducedMotion };
  const window = { matchMedia: () => motion };
  vm.runInNewContext(outputText, {
    document, window,
    setTimeout(fn) { timers.add(fn); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  });
  function advance() {
    assert.equal(timers.size, 1);
    const [fn] = timers;
    timers.delete(fn);
    fn();
  }
  return { dialog, power, skip, start, tone, motion, timers, document, advance, open: window.restartIntro };
}

test('no boot or sound until explicitly requested, and Escape restores launcher focus', () => {
  const { dialog, tone, timers, open, document, power, skip, start } = setup();
  assert.equal(dialog.open, false);
  assert.equal(timers.size, 0);
  assert.equal(tone.plays, 0);
  assert.equal(document.activeElement, null);
  open();
  assert.equal(dialog.open, true);
  assert.equal(document.activeElement, power);
  dialog.send('keydown', { key: 'Tab' });
  assert.equal(document.activeElement, skip);
  dialog.send('keydown', { key: 'Tab', shiftKey: true });
  assert.equal(document.activeElement, power);
  dialog.send('keydown', { key: 'Escape' });
  assert.equal(dialog.open, false);
  assert.equal(document.activeElement, start);
  assert.equal(timers.size, 0);
});

test('the chart returns automatically even when audio is blocked', () => {
  const { dialog, open, power, skip, document, tone, advance, start } = setup();
  open();
  power.send('click');
  assert.equal(dialog.dataset.phase, 'post');
  assert.equal(document.activeElement, skip);
  advance();
  assert.equal(dialog.dataset.phase, 'welcome');
  assert.equal(tone.plays, 1);
  dialog.send('keydown', { key: 'Tab' });
  assert.equal(document.activeElement, skip);
  advance();
  assert.equal(dialog.open, false);
  assert.equal(document.activeElement, start);
  assert.equal(tone.paused, true);
});

test('skip and native cancellation stop pending stages across repeat plays', () => {
  const { dialog, open, timers, power, skip, tone, advance } = setup();
  open();
  power.send('click');
  skip.send('click');
  assert.equal(timers.size, 0);
  assert.equal(tone.plays, 0);
  open();
  assert.equal(dialog.dataset.phase, 'standby');
  power.send('click');
  advance();
  dialog.send('cancel');
  assert.equal(dialog.open, false);
  assert.equal(timers.size, 0);
  assert.equal(tone.paused, true);
});

test('reduced motion skips the animated sequence even when enabled mid-replay', () => {
  for (const enabled of [true, false]) {
    const { dialog, open, power, tone, motion, advance } = setup(enabled);
    open();
    power.send('click');
    if (!enabled) {
      motion.matches = true;
      motion.send('change');
    }
    assert.equal(dialog.dataset.phase, 'welcome');
    assert.equal(tone.plays, 0);
    advance();
    assert.equal(dialog.open, false);
  }
});
