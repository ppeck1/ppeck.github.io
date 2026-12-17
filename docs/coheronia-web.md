# Coheronia in the workstation

The desktop folder loads media on demand. Choosing Play creates a same-origin iframe at `/games/coheronia/play/index.html?launch=1`. The game uses the supplied Godot 4.6.1 single-threaded web export, a 1280 × 720 canvas, WebGL 2, a keyboard and a mouse. Keep its path stable so the browser can find saved worlds. The direct URL without `?launch=1` waits for a click.

The field guide starts at `/games/coheronia/wiki/index.html`. The game sends `workstation:wiki` and the guide sends `workstation:play` to the same-origin parent. The parent keeps the game frame alive and sends `workstation:visibility` with a boolean `visible` on minimize, restore and file changes. Hiding pauses an active world, saves it through the game's pause handler and suspends audio. The player chooses when to resume.

## Refresh the export

Keep the supplied `game/build/portfolio-ready` and `trailer` folders together under the Coheronia project directory. From this portfolio repository run the following in PowerShell, substituting that directory as needed.

```powershell
node scripts/import-coheronia.mjs 'C:\path\to\Coheronia'
node scripts/import-coheronia.mjs
```

The first command checks the supplied export hashes, copies the web trailer, captions, poster, game and licenses, and adapts the generated wiki for local navigation. It keeps the workstation launcher at `public/games/coheronia/play/index.html`, extracts the engine configuration and exposes the Godot audio context to the launcher. Review the diff for files retired upstream. The importer never deletes files.

The second command checks the installed bundle without requiring access to the source project. It verifies file sizes, guide paths, links and search results. Run it again after any manual changes.

## Check the experience

Serve over HTTP on localhost or HTTPS in production with `application/wasm` for the engine. The two largest files are approximately 37.7 MB and 10.4 MB before compression. Keep the engine behind the Play action. Use the workstation's maximize button for the largest view.

1. Choose Play and Quick Play. Move with A and D, jump with Space and press J to save.
2. Open Field guide, search for Coal and follow a recipe. Choose Play Coheronia and resume the same world.
3. Minimize while music is playing, restore and check that audio returns. Try Download save. Downloads need the iframe's `allow-downloads` permission.
4. Check the poster, trailer and English captions. The supplied browser report covers Chrome, Edge and Firefox. Safari remains unverified.
