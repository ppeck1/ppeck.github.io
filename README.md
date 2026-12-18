# E-MyR v3.0 · Paul Peck, RN

I built my portfolio around a familiar part of a nursing shift. You open a chart, switch to another task and come back to where you left off.

Power on the workstation, open a project and minimize it. The taskbar takes you back to the same window. If you prefer a shortcut, open my professional summary directly.

[Turn on the PC](https://ppeck.me/#startup) · [Open my chart](https://ppeck.me/#summary) · [Read the workstation code](src/lib/workstation.ts)

## Demos from my GitHub profile

- [SmartPhrase Builder](https://ppeck.me/demo/smartphrase-template/) lets you draft a template and reuse it for two fictional calls.
- [Project Atlas](https://ppeck.me/demo/atlas-workshop/) shows how a workshop plan changes when you add a night session.
- [Bag of Holding](https://ppeck.me/demo/seed-swap/) lets you trace an answer to a flyer and decide whether to approve a revision.

These standalone pages live under `public/demo/`. Atlas and Bag of Holding simulate a workflow with fictional data. SmartPhrase Builder includes the editor and a practice view.

## Reopen the local preview

From this repository, run `npm run dev -- --host 127.0.0.1 --port 4322` and open the local address Astro reports. The default preview for this branch is [127.0.0.1:4322](http://127.0.0.1:4322/). If another process is using the port, Astro prints the next available address. Starting or building locally does not publish anything.

The first time you open the homepage, select **Turn on PC** on the computer case. The E-MyR logo and a single EKG beat appear as the monitor fills the screen. **Skip to desktop** or Escape bypasses the animation and sound. Reduced motion takes you straight to the desktop on power-up. Later visits open the desktop with Hospital campus as the default background. Direct links still open their destinations. Append `#startup` to replay the opening or `#desktop` to bypass it.

Drag a window by its title bar, double-click to maximize or restore, or use the taskbar to switch windows. The E-MyR menu includes the games, window centering, the résumé download and **Replay startup**. The taskbar picture button selects Hospital campus, Care pathways or Mountain lake. The moon or sun changes the theme.

Game folders load their players on demand. Use the back arrow inside a game window to return to its files without unloading the game. Minimize to keep the window on the taskbar. Close releases the game and its media. See [game integration and review](docs/game-folders.md) for the four browser editions and their checks.

The five quick examples use bundled sample data. Project demos open in their own workstation windows from the directory, case studies and field notes. Use the title bar to minimize or maximize and the taskbar to switch back. Math Atlas ships locally. Big Peckture Studio needs a connection. GitHub repositories, native releases and verification sites remain external. GitHub comments stay off on localhost.

## 🏗️ Built With

- **Astro** - Static site framework
- **TypeScript** - Type safety
- **Markdown/MDX** - Blog content
- **CSS Custom Properties** - Theming system

## 🚀 Getting Started

### Prerequisites

- Node.js 20+ installed (the CI version)
- npm or yarn package manager

### Installation

1. **Install dependencies**
   ```bash
   npm ci
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```
   
   Open the URL printed by Astro.

3. **Build for production**
   ```bash
   npm run build
   ```

4. **Preview production build**
   ```bash
   npm run preview
   ```

## 📁 Project Structure

```
ppeck1.github.io/
├── src/
│   ├── components/         # Reusable components
│   │   ├── tabs/          # Chart sections
│   │   ├── workstation/   # Shared window, desktop icons and taskbar
│   │   ├── worklist/      # Sample interactions and archive navigation
│   │   └── IntroSequence.astro
│   ├── lib/               # Profile, desktop behavior, wallpaper and publication
│   ├── content/           # Content collections
│   │   ├── blog/         # Blog posts (Markdown)
│   │   └── projects/     # Project case studies
│   ├── layouts/          # Page layouts
│   ├── pages/            # Routes
│   │   ├── index.astro          # Main EMR interface
│   │   ├── blog/[slug].astro    # Blog posts
│   │   └── projects/[slug].astro
│   └── styles/           # Global styles
├── public/               # Static assets
└── astro.config.mjs     # Astro configuration
```

## ✍️ Adding Content

### Adding a Blog Post

Create a new file in `src/content/blog/`:

```markdown
---
title: "Your Post Title"
description: "Brief description"
date: 2026-02-09
tags: ["tag1", "tag2"]
draft: false
---

Your content here...
```

### Adding a Project

Create a new file in `src/content/projects/`:

```markdown
---
title: "Project Name"
description: "What this project does"
date: 2026-02-09
tags: ["clinical", "systems"]
github: "https://github.com/yourusername/repo"
status: "active"
---

Project details...
```

## 🎨 Customization

### Colors

Edit `src/styles/global.css` to modify the color palette:

```css
:root {
  --ws-accent: #026560;
  --ws-paper: #fafcf9;
  --ws-ink: #162f38;
}
```

### Adding Assets

Place intended public files in `public/assets/`. When replacing `public/assets/resume.pdf`, copy the same PDF to the legacy `assets/resume.pdf` and render both portrait Letter pages to `public/assets/resume/page-1.webp` and `page-2.webp`. The older repository-root HTML and assets are outside the Astro build.

`src/lib/profile.ts` derives a shared cache key from the PDF at build time. Use `profile.resume` for every PDF link and `profile.resumePreviews` for the Documents images. Run `npm run check` to rebuild and verify the copies, links and page targets.

## 🚢 Deployment to GitHub Pages

1. **Update `astro.config.mjs`** if your repo name isn't `ppeck.me`:
   ```js
   export default defineConfig({
     site: 'https://yourusername.github.io',
     base: '/your-repo-name', // Only if not using custom domain
   });
   ```

2. **Build the site**:
   ```bash
   npm run build
   ```

3. **Push to GitHub** and enable GitHub Pages in repository settings

## 📝 Notes

- Theme preference saved in `localStorage` as `emr-theme`
- Direct section links include `/#history`, `/#projects`, `/#group-archive`, `/#notes`, `/#documents` and `/#contact`.
- Legacy `#diagnosis` links still open Projects. The base URL opens the chart preview.

## 🔧 Development Tips

- Use `npm run dev` for hot-reloading during development
- Blog posts auto-appear in the Notes tab
- Authored project records appear in Projects according to their publication settings.
- [Publication settings and verification](docs/publication.md) explain groups, source visibility, and draft routes.
- All content is type-checked via TypeScript

## 🤝 Support

Questions or issues? Contact [paultpeck@gmail.com](mailto:paultpeck@gmail.com)
