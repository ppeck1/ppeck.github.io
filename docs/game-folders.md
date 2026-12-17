# Workstation game folders

The workstation includes four playable game folders. A push to main runs the publication checks and deploys the site to GitHub Pages.

## Current games

- [Dibs!](dibs-web.md) uses a web release of the Flutter game, including local bot play. The portrait gameplay trailer is the supplied MP4. Its SVG folder cover is original to the portfolio.
- [Pigeon Eviction](pigeon-eviction-web.md) adapts the native Android game for the browser. The folder has shared and solo play, a captioned trailer, the poster and the project case.
- [Coheronia](coheronia-web.md) uses the Godot web build. Keyboard, mouse and WebGL 2 are required. The wiki and game keep separate frames so visiting a recipe preserves the world.
- [Tilth](tilth-web.md) includes the garden simulator and a searchable wiki. Try a harvest from the demo map in either mode, then return to the same article.

The game registry in `src/lib/games.ts` checks the public project collection. Each release creates a desktop shortcut, launcher entry, Projects folder, case-study controls and a taskbar button. A direct link like `/#project-tilth` opens the folder. The same project is excluded from the remaining archive groups.

The entry point is `public/games/<slug>/play/index.html`. Keep asset paths relative. Put `trailer.mp4`, `trailer.en.vtt` and the cover next to the play directory. Serve content over HTTP. Games run in same-origin frames with scripts and save downloads enabled. Only use reviewed local builds. Windows send `workstation:visibility` to the frame to pause when hidden. Closing a window unloads its frames. Saves are scoped to the browser and site origin, so a localhost save will not appear on the production domain.

## Local review

1. Run `npm run check` to validate rules, game bundles, guide links, project placement, Astro and the built site. Start the preview with `npm run dev`.
2. Open a desktop folder, a folder in Projects, a List entry and a case-study control. Try a direct link in a fresh tab. Confirm focus remains on the opened game window and closing returns to the launcher.
3. Play a round, use Back to view the poster or trailer, switch tasks and resume. Check the minimized taskbar at a narrow width with all four games open. Look for stray audio, clipped controls or additional browser tabs.
4. Review each game’s source and media notes before replacing assets. Keep native release packages and signing material outside the site.
