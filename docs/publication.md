# Portfolio publication

Project Markdown files are the explicit portfolio list. GitHub metadata can refresh language, activity dates, and archive status; it cannot add a project.

Every project declares:

```yaml
portfolioGroup: tools
sourceVisibility: public
```

`src/components/worklist/examples.ts` assigns each interactive example to Clinical informatics, Workflow tools or Learning design. The directory and in-example project picker share these groups and include only published projects. Older links with `?audience=learning#projects` still open Math Atlas. An explicit project link takes precedence.

The [game registry](game-folders.md) adds individually playable games. Remaining published records use the research, tools and creative groups from `portfolioGroup`, with additional cases from the previous `selected` group filed under More case studies. Folders and List show the same searchable records once each, including games. The previous `#group-archive` link opens List.

`sourceVisibility` is `public`, `private`, or `none`; omission defaults to `none`. Only an explicit `public` declaration produces a source link or GitHub social image. Private-source case studies can use reviewed portfolio images without linking the repository. This setting also controls source links in the individual case header and its `SoftwareSourceCode` metadata.

`draft: true` removes a case from both the index and generated case routes. Before changing source visibility, check Markdown body links and separately copied demos/downloads too. Publication settings do not withdraw files already present in `public/` or Git history.

## Verification

Browser demos use the same window controls as games. Register each new app in
`src/lib/demo-routes.mjs` and point its project and article links at the demo.
Keep the original links for readers with scripts disabled. The workstation
loads only the requested demo and retains its frame when minimized. Closing
the window releases its frames and resets its short example. Native release
downloads, repositories and the portfolio itself stay outside the demo router.

The local math lesson uses the bundled Math Atlas v0.34.0 release. Refresh
`public/demo/mathcards/index.html` and its build manifest together, and update
the release checks in `test/mathcards-bundle.test.mjs`. Big Peckture Studio
loads from its own origin and requires a connection.

```bash
npm ci
npm run check
```

The check runs publication and optional-intro regression tests, builds the site, and scans generated HTML for private source URLs and unresolved citations. It checks all five example links, archive destinations, résumé assets, shared desktop and the private-source Focal Loom case. Set `PORTFOLIO_OFFLINE=1` to skip optional GitHub metadata.

Pull requests run the same check with read-only repository permissions. Pages artifacts and deployment are limited to main-branch runs. The existing weekly rebuild refreshes optional repository metadata.

The homepage opens directly to the portfolio. The E-MyR menu's Play startup sequence action starts the optional animation.
