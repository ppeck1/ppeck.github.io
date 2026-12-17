# Pigeon Eviction in the workstation

Open `/#project-pigeon-eviction` on a local preview. The portfolio folder offers the browser game, a 50-second launch trailer with English captions enabled, the poster and the project notes. The notes include a transcript and the Android privacy link.

## Maintenance

- The Android 1.9.0 project uses Kotlin and Jetpack Compose. Its portfolio kit supplies media. The browser adaptation lives in `public/games/pigeon-eviction/play/` as plain HTML, CSS and JavaScript. Astro copies those files without compiling the Android project.
- `rules.mjs` implements move selection, the last-bird loss, the seeded opponents, scoring, collection rewards and save validation. Keep it in sync with Kotlin changes. The artwork in `birds.mjs` and `birds.css` follows the native bird rig. The roster comes from `config/birds.json`.
- `audio.mjs` loads individual cues after user interaction. The 74 local clips were encoded from the game's recordings as mono MP3s at 24 kHz and 64 kbps. Hide or minimize the window to suspend sound and pause the match.
- Use the clean `pigeon-eviction-launch-web.mp4`, `pigeon-eviction-launch.en.vtt` and `pigeon-eviction-launch-poster.jpg` from the marketing portfolio folder. They map to `trailer.mp4`, `trailer.en.vtt` and `poster.jpg`. Update the transcript in `src/content/projects/pigeon-eviction.md` when the trailer changes.
- A single browser save under `ppeck.pigeon-eviction.v1` holds the match, settings and Bird book. There is no connection to Android backup or a Google account. When local storage is unavailable the game still works for the current session.

## Checks

Run `node --test test/pigeon-rules.test.mjs test/game-bundles.test.mjs` and the full portfolio checks in [Game folders](game-folders.md). In shared play, pick two separated birds, change wires, then try arrows and Space. Close and reopen mid-turn. Verify the player who takes the last bird loses, and Play again alternates the opener. In solo play, try the three opponents, inspect the Bird book and verify sound and reduced motion. Android store testing and TalkBack verification are separate from these browser checks.
