# Tilth in the workstation

Use the game folder’s **Play** action for the title screen. The game also accepts
`?demo=cozy` and `?demo=living` on `/games/tilth/play/index.html`. A demo starts
fresh each time. Home gardens use browser storage scoped to the origin and game
directory. Keep the directory stable between releases.

The embedded edition uses relative asset paths. The workstation handles window
sizing. Tilth pauses its sound when minimized or off screen. Its Field Guide
shows selectable reference addresses. The standalone offline installer is
omitted because the portfolio itself needs a connection.

## Wiki

The **Wiki** action in Tilth’s folder and project notes opens the v0.22.1
handbook. The game and wiki ship separately. Keep `wiki/` and `play/` beside
each other under `public/games/tilth/`. The normal portfolio build includes both.

To replace the guide, use the matching release’s generated `docs/wiki` folder
or extract it from `Tilth-Wiki-v0.22.1.zip`. From the portfolio root run
`node scripts/import-tilth-wiki.mjs "B:\dev\Tilth\docs\wiki"` and then
`npm run check`. Update the release counts when the guide changes. Check
for retired pages when moving to a newer version.

The importer keeps searches and references local. Screenshots open over
the article and external source addresses can be selected for copying.
**Play Cozy** and **Play Living Garden** from the demo map open a temporary
practice session. The window’s back arrow closes that session and restores
the article. The main game stays loaded in its own frame.

## Rebuild the embedded edition

1. Extract the reviewed `Tilth-v0.22.1-source.zip` from the game release into an
   empty working directory outside this repository. The SHA-256 of that archive
   is `3c7dfc5d6e0c95693a7bb6b9e630899a6c6b59d4b5d6e0da567e9749ae80239c`.
2. In the extracted directory, run the following with Node 24 or newer. Point
   Git at this Markdown file. The patch below is part of the file.

   ```sh
   git apply --no-index --check /path/to/docs/tilth-web.md
   git apply --no-index /path/to/docs/tilth-web.md
   npm ci
   npm test
   npm run build
   ```

3. Replace the contents of `public/games/tilth/play/` with the contents of
   `dist/`, including the license files. The sibling files `trailer.mp4`,
   `poster.webp` and `trailer.en.vtt` come from `Tilth-web.mp4`,
   `Tilth-poster.webp` and `Tilth-captions.vtt` in the trailer package.
4. Serve the portfolio over HTTP. Open Tilth, choose **Visit Demo**, go to
   **Plot 5**, choose **Harvest** and pull the radish up. Check the sound stops
   on minimize and resumes when restored. Verify the trailer and captions.

## Changes to the release source

```diff
diff --git a/vite.config.ts b/vite.config.ts
index b2d0839..f7a0188 100644
--- a/vite.config.ts
+++ b/vite.config.ts
@@ -1,8 +1,7 @@
 import { defineConfig } from 'vite'
-import { offlineBuild } from './tools/offline-build.ts'

 export default defineConfig({
-  plugins: [offlineBuild()],
+  base: './',
   optimizeDeps: { entries: ['index.html'] },
   server: {
     fs: {
diff --git a/src/main.ts b/src/main.ts
index 5c30475..3eb2764 100644
--- a/src/main.ts
+++ b/src/main.ts
@@ -45,7 +45,6 @@ import { tending } from './ui/tending.ts'
 import { yardTags } from './ui/yardTags.ts'
 import { sampleLink } from './ui/nursery.ts'
 import { practiceMap } from './ui/practice.ts'
-import { offlineSettings } from './ui/offline.ts'
 import { download, lastGarden, remember, saves } from './ui/saves.ts'
 import { mountYard } from './world/yard.ts'
 import './ui/responsive.css'
@@ -247,7 +246,6 @@ function settings() {
     <label>Backyard art<select name="art"><option value="pixel">Pixel garden</option><option value="original">Original garden</option></select></label>
     ${button('sound', soundIcon + 'Sound')}
     ${button('notice', 'Simulation &amp; privacy', 'book')}
-    ${button('offline', 'Offline play', 'folder')}
     <details class="garden-extra"><summary>Controls</summary>
     <p>Walk with a tap, the arrow keys or WASD. Press E near an object, or select its sign.</p>
     <p>Choose Garden to find a plot. Drag to water, snip or pull. Time waits for End day.</p>
@@ -257,7 +255,6 @@ function settings() {
       back: menu,
       sound: () => soundSettings(settings, sound.controls),
       notice: () => gardenNotice(undefined, settings),
-      offline: () => offlineSettings(settings),
     },
     '',
     'gear',
@@ -392,7 +389,7 @@ async function title(listing = false) {
       ${button('new', 'New Garden<small>Living Garden or Cozy</small>', 'sprout')}
       ${button('load', 'Load Garden', 'folder')}
     </nav>
-    <div class="options">${square('settings', 'Settings', 'gear')}${document.fullscreenEnabled ? square('expand', 'Toggle fullscreen', 'fullscreen') : ''}</div>
+    <div class="options">${square('settings', 'Settings', 'gear')}</div>
   </div>`
   drawLogo(document.querySelector<HTMLCanvasElement>('#wordmark')!)
   bind(screen, {
@@ -401,7 +398,6 @@ async function title(listing = false) {
     new: slots.start,
     load: slots.load,
     demo: () => demo(),
-    expand: () => (document.fullscreenElement ? document.exitFullscreen() : game.requestFullscreen()),
   })
   const nav = screen.querySelector('nav')!
   const focusPrimary = () =>
diff --git a/src/storage/scope.ts b/src/storage/scope.ts
index a931675..41775e9 100644
--- a/src/storage/scope.ts
+++ b/src/storage/scope.ts
@@ -1,6 +1,6 @@
 // Browser storage is shared by every path at an origin. Keep the original
 // names at / so existing local gardens remain visible after an upgrade.
-export const base = import.meta.env?.BASE_URL ?? '/'
+export const base = typeof location === 'undefined' ? '/' : new URL('./', location.href).pathname
 export function storageName(path: string) {
   return path === '/' ? 'tilth' : 'tilth@' + encodeURIComponent(path)
 }
diff --git a/src/ui/bibliography.ts b/src/ui/bibliography.ts
index 5a6bd87..9b42141 100644
--- a/src/ui/bibliography.ts
+++ b/src/ui/bibliography.ts
@@ -56,14 +56,14 @@ export function bibliography(back: string) {
   entries ??= collect()
   return `<div class="field-title"><h3>References</h3><small role="status"></small></div>
     <div class="field-nav">${button('list', '‹ ' + back)}</div>
-    <small class="source-intro">These sources support garden notes and climate averages. Tilth’s rules and odds are simulated. External links open in a new tab.</small>
+    <small class="source-intro">These sources support garden notes and climate averages. Tilth’s rules and odds are simulated. Select a web address to copy it.</small>
     <input type="search" placeholder="Search by crop, topic or publisher…" aria-label="Search references">
     <div class="source-list">${entries
       .map(
         ({ title, href, notes }) => `
     <details class="source-entry field-group">
       <summary>${safe(title)}</summary>
-      <a href="${safe(href).replaceAll('"', '%22')}" target="_blank" rel="noopener noreferrer">${safe(new URL(href).hostname)} ↗</a>
+      <small class="source-url">${safe(href)}</small>
       ${notes
         .map(
           ({ subject, text, detail }) => `<div class="source-note"><b>${safe(subject)}</b>
@@ -83,7 +83,7 @@ export function mountBibliography(reader: HTMLElement) {
     title: (
       entry.querySelector('summary')!.textContent +
       ' ' +
-      entry.querySelector('a')!.href
+      entry.querySelector('.source-url')!.textContent
     ).toLowerCase(),
     notes: Array.from(entry.querySelectorAll<HTMLElement>('.source-note'), (el) => ({
       el,
diff --git a/src/ui/guide.css b/src/ui/guide.css
index 90af637..7877b17 100644
--- a/src/ui/guide.css
+++ b/src/ui/guide.css
@@ -104,10 +104,11 @@
   margin-bottom: 14px;
   font-size: 16px;
 }
-.field .source-entry a {
+.field .source-entry .source-url {
+  display: block;
   color: #345e50;
-  text-decoration: underline;
-  text-underline-offset: 3px;
+  user-select: all;
+  cursor: text;
   overflow-wrap: anywhere;
 }
 .reader .source-entry summary {
diff --git a/src/ui/notice.ts b/src/ui/notice.ts
index 099c113..addf305 100644
--- a/src/ui/notice.ts
+++ b/src/ui/notice.ts
@@ -25,7 +25,7 @@ export function gardenNotice(after?: () => void, back?: () => void, linked?: 'co
     <details><summary>${local ? 'Privacy in this local build' : 'Privacy and browser storage'}</summary>
       <p>Gardens and notes stay in this browser. Tilth saves preferences here too. It doesn’t upload saves or send analytics. Clearing site data removes local gardens and preferences.</p>
       ${local ? '' : '<p>' + host + '</p>'}
-      <p>Downloaded backups include your notes. Keep them private. Opening a reference visits another website, which may log your visit under its own privacy practices.</p>
+      <p>Downloaded backups include your notes. Keep them private.</p>
     </details>
     <label class="toggle"><input type="checkbox" name="skipNotice" ${skipNotice() ? 'checked' : ''}>Don’t show again on this browser</label>
     <small role="status"></small>
diff --git a/src/audio/events.ts b/src/audio/events.ts
index 815b488..37979b1 100644
--- a/src/audio/events.ts
+++ b/src/audio/events.ts
@@ -82,9 +82,26 @@ export function installSound(panel: HTMLDialogElement, notify: (text: string) =>
     const indoor = inside()
     if (current.indoor !== indoor) player.update({ ...current, indoor })
   }).observe(panel, { attributes: true, attributeFilter: ['class', 'open'], childList: true })
-  document.addEventListener('visibilitychange', () => player.pause(document.hidden))
+  let shown = true
+  let onScreen = true
+  const syncAudio = () => player.pause(document.hidden || !shown || !onScreen)
+  if (window.parent !== window) {
+    window.addEventListener('message', (event) => {
+      if (event.source !== window.parent || event.origin !== location.origin) return
+      if (event.data?.type !== 'workstation:visibility' || typeof event.data.visible !== 'boolean') return
+      shown = event.data.visible
+      syncAudio()
+    })
+    if ('IntersectionObserver' in window) {
+      new IntersectionObserver(([entry]) => {
+        onScreen = entry.isIntersecting
+        syncAudio()
+      }).observe(document.getElementById('game')!)
+    }
+  }
+  document.addEventListener('visibilitychange', syncAudio)
   window.addEventListener('pagehide', () => player.pause(true))
-  window.addEventListener('pageshow', () => player.pause(document.hidden))
+  window.addEventListener('pageshow', syncAudio)
   return {
     controls,
     cancel,
```
