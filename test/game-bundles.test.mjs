import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import test from 'node:test';

const games = new URL('../public/games/', import.meta.url);
const read = file => readFile(new URL(file, games), 'utf8');

test('each game ships with a streaming MP4, English captions and a working local entry point', async () => {
  for (const slug of await readdir(games)) {
    const base = slug + '/';
    const html = await read(base + 'play/index.html');
    assert.doesNotMatch(html, /target=["']_blank|window\.open\(|(?:href|src)=["'](?:https?:|\/)/i);
    assert.match(await read(base + 'trailer.en.vtt'), /^WEBVTT\s+[\s\S]*-->/);
    const video = await readFile(new URL(base + 'trailer.mp4', games));
    assert.equal(video.toString('ascii', 4, 8), 'ftyp');
    assert.ok(video.indexOf('moov') > 0 && video.indexOf('moov') < video.indexOf('mdat'), slug + ' should start playing before the end of the download');
    for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      assert.ok((await stat(new URL(base + 'play/' + url, games))).isFile(), slug + ' missing ' + url);
    }
  }
});

test('Dibs ships a local renderer and all four voices', async () => {
  const base = 'dibs/play/';
  assert.match(await read(base + 'flutter_bootstrap.js'), /canvasKitBaseUrl:\s*'canvaskit\/'/);
  assert.ok(WebAssembly.validate(await readFile(new URL(base + 'canvaskit/canvaskit.wasm', games))));
  const audio = new Set(await readdir(new URL(base + 'assets/assets/audio/', games)));
  for (const voice of ['amber', 'blue', 'green', 'red']) {
    for (const pitch of [59, 60, 61, 62, 64, 65, 66, 69, 71, 'cue']) {
      assert.ok(audio.has(voice + '_' + pitch + '.wav'));
    }
  }
});

test('all four game builds accept the workstation visibility message', async () => {
  const tilth = await read('tilth/play/index.html');
  const module = tilth.match(/<script[^>]*src="([^"]+)"/)[1];
  for (const script of ['tilth/play/' + module, 'coheronia/play/index.html', 'dibs/play/flutter_bootstrap.js', 'pigeon-eviction/play/game.mjs']) {
    assert.match(await read(script), /workstation:visibility/, script);
  }
});

test('Pigeon Eviction includes its playable browser files and only portfolio media', async () => {
  const base = 'pigeon-eviction/';
  const files = await readdir(new URL(base, games), { recursive: true });
  assert.deepEqual(files.filter(name => /\.(apk|aab|jks|keystore|zip|pem|p12)$|signing|release-private/i.test(name)), []);
  assert.equal(files.filter(name => name.endsWith('.mp3')).length, 74);
  for (const name of ['game.mjs','game.css','birds.css','birds.mjs','audio.mjs','rules.mjs','birds.json']) {
    assert.ok((await read(base + 'play/' + name)).length > 0);
  }
  assert.equal(JSON.parse(await read(base + 'play/birds.json')).birds.length, 12);
});
