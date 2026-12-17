// Rebuild only the browser distribution. Never run Flutter in the phone project.
// See docs/dibs-web.md for the pinned SDK and the manual smoke test.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

if (!process.argv[2] || !process.argv[3]) {
  throw new Error('Usage: node scripts/build-dibs-web.mjs <dibs-source> <flutter-sdk>');
}
const source = realpathSync(process.argv[2]);
const sdk = realpathSync(process.argv[3]);
const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(repo, 'public/games/dibs/play');
const scratch = mkdtempSync(join(tmpdir(), 'dibs-web-'));
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
function write(file, data) {
  const dest = join(scratch, file);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, data);
}
function adapt(file, expected, replacement) {
  const original = read(join(scratch, file));
  const updated = original.replace(expected, () => replacement);
  if (original === updated) throw new Error(`Review the web adapter for ${file}. The upstream source changed.`);
  write(file, updated);
}
const flutter = JSON.parse(read(join(sdk, 'bin/cache/flutter.version.json')));
if (flutter.frameworkVersion !== read(join(source, '.flutter-version')).trim()) {
  throw new Error('Use the Flutter SDK pinned in the Dibs project.');
}
console.log('Scratch project', scratch);
for (const file of ['lib', 'pubspec.yaml', 'pubspec.lock', 'assets/audio', 'docs/legal/privacy-policy.md']) {
  cpSync(join(source, file), join(scratch, file), { recursive: true });
}

// Keep the actual game, screens, bots, save format and timing logic. Replace only
// phone platform adapters, bundle fonts and remove unused native dependencies.
adapt('pubspec.yaml', /  flutter_soloud:[\s\S]*?(?=  package_info_plus:)/, '  web: 1.1.1\n  cupertino_icons: 1.0.9\n');
adapt('pubspec.yaml', '    - docs/legal/THIRD_PARTY_NOTICES.txt', `  fonts:
    - family: Roboto
      fonts:
        - asset: fonts/roboto-regular.ttf
        - asset: fonts/roboto-bold.ttf
          weight: 700
        - asset: fonts/roboto-black.ttf
          weight: 900`);
const fonts = join(sdk, 'bin/cache/artifacts/material_fonts');
for (const weight of ['regular', 'bold', 'black']) {
  write(`fonts/roboto-${weight}.ttf`, readFileSync(join(fonts, `roboto-${weight}.ttf`)));
}
adapt('lib/main.dart', "import 'ui/legal.dart';\n", '');
adapt('lib/main.dart', '  registerDibsLicenses();\n', '');
adapt('lib/ui/legal.dart', "import 'package:flutter/foundation.dart';\n", '');
adapt('lib/ui/legal.dart', /const dibsNativeNoticesAsset[\s\S]*?(?=Future<void> showDibsAbout)/, '');
adapt('lib/ui/legal.dart', 'children: _policyParagraphs(snapshot.data!),', `children: [
  ..._policyParagraphs(
    '# Playing on the web\\n\\n'
    'This web version loads its files from the portfolio. It stores your latest '
    'match and sound preference in local storage for this site. Clearing site data '
    'removes them. Your moves stay in your browser.\\n\\n'
    'The policy below describes the mobile app.'
  ),
  ..._policyParagraphs(snapshot.data!),
],`);

// The Roboto font shipped with Flutter lacks the star character. Reuse the
// game's Material icons instead of requiring external Unicode fallback fonts.
adapt('lib/ui/app.dart', "Text('★' * (d.index + 1))", `Row(mainAxisSize: MainAxisSize.min, children: [
  for (int star = 0; star <= d.index; star++) const Icon(Icons.star, size: 14),
])`);
adapt('lib/ui/app.dart', /Text\(\s*'★' \* \(game\.seats\[i\][\s\S]*?fontSize: 9\),\s*\)/, `Row(mainAxisSize: MainAxisSize.min, children: [
  for (int star = 0; star <= game.seats[i].difficulty.index; star++) const Icon(Icons.star, size: 9),
])`);

// Reuse MatchController and its existing pause behavior when the iframe is
// minimized without losing focus. Restore only when the player chooses Resume.
adapt('lib/main.dart', 'void main() {', `import 'dart:js_interop';
import 'package:web/web.dart' as web;
import 'game/match_controller.dart';

void main() {`);
adapt('lib/main.dart', 'runApp(const DibsApp());', `final controller = MatchController();
  web.window.addEventListener('dibs-pause', ((web.Event _) => controller.pause()).toJS);
  runApp(DibsApp(controller: controller));`);

adapt('lib/game/match_controller.dart', 'FileMatchStore()', 'WebMatchStore()');
adapt('lib/services/match_store.dart', /import 'dart:io';[\s\S]*?shared_preferences\.dart';/, "import 'package:web/web.dart' as web;");
adapt('lib/services/match_store.dart', /\/\/\/ A single serialized writer[\s\S]*$/, `class WebMatchStore implements MatchStore {
  static const _matchKey = 'ppeck.dibs.match.v1';
  static const _soundKey = 'ppeck.dibs.sound.v1';

  Future<GameState?> restore() async {
    final raw = web.window.localStorage.getItem(_matchKey);
    return raw == null ? null : decodeMatch(jsonDecode(raw));
  }
  Future<void> save(GameState game) async =>
      web.window.localStorage.setItem(_matchKey, jsonEncode(encodeMatch(game)));
  Future<bool> readSound() async => web.window.localStorage.getItem(_soundKey) != 'false';
  Future<void> writeSound(bool enabled) async =>
      web.window.localStorage.setItem(_soundKey, enabled.toString());
}
`);

// Pre-decode the 40 supplied note/cue samples without opening the output
// device. A local gesture unlocks Web Audio, even inside the workstation.
adapt('lib/services/audio_backend.dart', /import 'package:audio_session[\s\S]*?flutter_soloud\.dart';/, `import 'dart:js_interop';
import 'package:flutter/services.dart';
import 'package:web/web.dart' as web;`);
adapt('lib/services/audio_backend.dart', /class PlatformAudioSessionBackend[\s\S]*$/, `class PlatformAudioSessionBackend implements AudioSessionBackend {
  Future<void> configure() async {}
  Stream<bool> get interruptions => const Stream.empty();
  Future<bool> setActive(bool active) async => true;
  Future<void> dispose() async {}
}

class WebAudioEngine implements AudioEngineBackend {
  final _bank = <String, web.AudioBuffer>{};
  final _playing = <web.AudioBufferSourceNode>{};
  web.AudioContext? _context;
  late final JSFunction _gesture = ((web.Event _) { unawaited(_unlock()); }).toJS;
  static const _events = ['pointerdown', 'pointerup', 'keydown'];

  Future<void> _unlock() async {
    try {
      final context = _context ??= web.AudioContext();
      if (context.state != 'running') await context.resume().toDart;
    } catch (_) {
      // A browser without sound permission can still play.
    }
  }

  Future<void> initialize() async {
    for (final event in _events) {
      web.window.addEventListener(event, _gesture, true.toJS);
    }
    final decoder = web.OfflineAudioContext(1.toJS, 1, 22050);
    Future<void> load(String key) async {
      final data = await rootBundle.load('assets/audio/' + key + '.wav');
      _bank[key] = await decoder.decodeAudioData(data.buffer.toJS).toDart;
    }
    await Future.wait([
      for (final voice in const ['blue', 'red', 'green', 'amber'])
        for (final pitch in const ['59','60','61','62','64','65','66','69','71','cue'])
          load(voice + '_' + pitch),
    ]);
  }

  void play(String key, {required double volume}) {
    final context = _context;
    final buffer = _bank[key];
    if (context == null || context.state != 'running' || buffer == null) return;
    final gain = context.createGain();
    gain.gain.value = volume;
    gain.connect(context.destination);
    final note = context.createBufferSource()..buffer = buffer;
    note.connect(gain);
    note.onended = ((web.Event _) {
      _playing.remove(note);
      note.disconnect();
      gain.disconnect();
    }).toJS;
    note.start();
    _playing.add(note);
  }

  void stop() {
    for (final note in _playing) { note.stop(); }
    _playing.clear();
  }

  Future<void> shutdown() async {
    for (final event in _events) {
      web.window.removeEventListener(event, _gesture, true.toJS);
    }
    stop();
    _bank.clear();
    await _context?.close().toDart;
    _context = null;
  }
}
`);
adapt('lib/services/game_audio.dart', 'SoLoudAudioEngine()', 'WebAudioEngine()');

write('web/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Dibs! · Dots and Boxes</title>
  <style>
    body { margin:0; background:#f8f5ed; color:#273b3c; font:16px system-ui,sans-serif }
    main { position:fixed; inset:0; display:grid; place-content:center; text-align:center }
    strong { font-size:clamp(42px,10vw,76px); letter-spacing:-.05em; font-weight:900 }
  </style>
</head>
<body>
  <main role="status"><strong>Dibs!</strong><p>Loading the board…</p></main>
  <script src="flutter_bootstrap.js" defer></script>
</body>
</html>
`);
write('web/flutter_bootstrap.js', `{{flutter_js}}
{{flutter_build_config}}
window.addEventListener('message', event => {
  if (event.source === parent && event.origin === location.origin &&
      event.data?.type === 'workstation:visibility' && event.data.visible === false) {
    window.dispatchEvent(new Event('dibs-pause'));
  }
});
window.addEventListener('flutter-first-frame', () => document.querySelector('main')?.remove(), { once:true });
function reportFailure() {
  const message = document.querySelector('main p');
  if (message) message.textContent = 'Could not load the game. Close this window and try again.';
}
window.addEventListener('error', reportFailure, true);
window.addEventListener('unhandledrejection', reportFailure);
_flutter.loader.load({
  config: { canvasKitVariant:'full', canvasKitBaseUrl:'canvaskit/', fontFallbackBaseUrl:'assets/fonts/' }
});
`);

function runFlutter(...args) {
  const env = { ...process.env, FLUTTER_ROOT: sdk, FLUTTER_SUPPRESS_ANALYTICS: 'true' };
  const dart = process.platform === 'win32' ? 'dart.exe' : 'dart';
  execFileSync(join(sdk, 'bin/cache/dart-sdk/bin', dart), [
    join(sdk, 'bin/cache/flutter_tools.snapshot'), '--no-version-check', ...args,
  ], { cwd: scratch, env, stdio: 'inherit' });
}
runFlutter('pub', 'get', '--offline');
runFlutter('build', 'web', '--release', '--no-pub', '--no-web-resources-cdn', '--no-wasm-dry-run');
const build = join(scratch, 'build/web');

// Check the emitted assets, including the exact game recordings, before copying.
const sounds = readdirSync(join(source, 'assets/audio'));
assert.equal(sounds.length, 40, 'Review changes to the Dibs audio bank');
for (const name of sounds) {
  assert.match(name, /^(amber|red|green|blue)_(59|60|61|62|64|65|66|69|71|cue)\.wav$/);
  assert.ok(readFileSync(join(source, 'assets/audio', name))
    .equals(readFileSync(join(build, 'assets/assets/audio', name))), `Unexpected sound ${name}`);
}
const bootstrap = read(join(build, 'flutter_bootstrap.js'));
assert.match(bootstrap, /"useLocalCanvasKit":true/);
assert.doesNotMatch(bootstrap, /\{\{flutter_/);
assert.ok(WebAssembly.validate(readFileSync(join(build, 'canvaskit/canvaskit.wasm'))));
const manifest = JSON.parse(read(join(build, 'assets/FontManifest.json')));
for (const {fonts} of manifest) {
  for (const {asset} of fonts) assert.ok(readFileSync(join(build,'assets',asset)).length > 0);
}
for (const file of [
  'index.html', 'flutter_bootstrap.js', 'main.dart.js', 'version.json',
  'canvaskit/canvaskit.js', 'canvaskit/canvaskit.wasm', 'assets',
]) {
  cpSync(join(build, file), join(output, file), { recursive: true });
}
cpSync(join(fonts, 'roboto_license.txt'), join(output, 'assets/fonts/roboto_license.txt'));
console.log('Dibs web files staged at', output);
