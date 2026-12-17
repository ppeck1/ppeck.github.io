# Dibs! in the workstation

The playable folder at `public/games/dibs/play/` contains a Flutter Web release of the current Dibs! 1.0.0+4 working copy. That copy includes the latest local edits to the phone project. An older checkout of the game's Git branch may lack the About screen and legal assets.

The portfolio only needs these static files. The optional rebuild takes Node, the game's Flutter 3.44.1 SDK with Dart 3.12.1, and the game source. From the portfolio repository in PowerShell, run the following command.

```powershell
node scripts/build-dibs-web.mjs 'B:\dev\dibs' 'B:\dev\flutter'
```

The script reads the selected game files, prepares a fresh project under the system temporary directory, and writes the compiled files to the portfolio. It leaves the original game untouched. It prints the scratch directory for inspection. If the SDK or dependency caches are empty, initialize the matching Flutter SDK and cache its web SDK with `flutter precache --web`. Run `flutter pub get` inside the printed scratch project to cache any missing packages, including `web` 1.1.1 and `cupertino_icons` 1.0.9. Then rerun the script, which resolves packages offline. Inspect any upstream code changes if an adaptation fails.

## How the port works

- The phone game's rules, bot strategies, board, scoring, rematches, note timing and save format are reused. Web Audio plays the same 40 recorded samples after a click, tap or key press. Browser sound settings can limit playback. Flutter runs the hard bot's search on the browser thread, so slower devices can pause briefly during a move.
- The browser stores the latest match and sound setting in `ppeck.dibs.match.v1` and `ppeck.dibs.sound.v1` on this origin. Storage restrictions can prevent restoration. The About screen explains web storage and retains the supplied mobile privacy policy.
- A same-origin iframe needs scripts, WebAssembly and local storage. Serve the entry point as `/games/dibs/play/index.html` or with a trailing slash so relative URLs resolve. The full CanvasKit renderer, fonts and notices ship locally. The release excludes service workers, alternate renderers, debug symbols, native builds and signing material.
- The host sends `{ type: 'workstation:visibility', visible: false }` to the game when hidden. The game accepts this only from its same-origin parent, cancels scheduled turns, stops sounds and pauses. The player selects **Resume** after returning.

## Smoke test

1. Start the portfolio with `npm run dev` and open Dibs! from the desktop. Check that all rendering and audio assets load from the same site.
2. Leave both players human and choose **Play**. Select four edges around one box. The closing player should score, hear a note and retain the turn.
3. Minimize and restore the game. Select **Resume**. Close and reopen it to check that the saved board comes back paused.
4. Choose **New game** from the pause menu, set Player 2 to **Bot**, select a difficulty and play a move. Check the bot replies and repeat with a narrow viewport. Open **About** and verify the displayed version.
