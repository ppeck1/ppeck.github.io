# Portfolio publication

Project Markdown files are the explicit portfolio list. GitHub metadata can refresh language, activity dates, and archive status; it cannot add a project.

Every project declares:

```yaml
portfolioGroup: tools
sourceVisibility: public
```

`src/components/worklist/examples.ts` assigns each interactive example to Clinical informatics, Workflow tools or Learning design. The directory and in-example project picker share these groups and include only published projects. Older links with `?audience=learning#projects` still open Math Atlas. An explicit project link takes precedence.

Projects features three browser demos, two interactive examples of Windows software and the hospital break coverage case. Search includes every published project. The All projects view at `#group-archive` also includes the bed flow research proposal under Hospital operations and the four [games](game-folders.md) at the end. Each game keeps its own desktop shortcut. Update `src/lib/project-directory.ts` for short labels, archive groups and case formats. New published cases without a group appear under Other projects.

The directory opens a working example or app in one click. The nearby Full case link bypasses the app. Set the initial activity in `directoryDemo` in `src/lib/demo-routes.mjs`. Preserve lesson-specific links in notes and case studies.

My chart and Projects open the same full clinical demos. Share `/#project-smartphrase-builder` for the editable follow-up note or `/#project-preflight-review` for Leo’s chart. Earlier `#example-` links for these two projects also open the full apps. Choose **Quick example** inside either window for the shorter walkthrough.

`sourceVisibility` is `public`, `private`, or `none`; omission defaults to `none`. Only an explicit `public` declaration produces a source link or GitHub social image. Private-source case studies can use reviewed portfolio images without linking the repository. This setting also controls source links in the individual case header and its `SoftwareSourceCode` metadata.

`draft: true` removes a case from both the index and generated case routes. Before changing source visibility, check Markdown body links and separately copied demos/downloads too. Publication settings do not withdraw files already present in `public/` or Git history.

## Verification

The public professional profile is at `/clinical-informatics/`. Keep that route in the sitemap and preserve direct links to the profile, published case studies and posts. Workstation fragments such as `/#summary` select a view of the homepage. Each separately indexed page must have its own canonical URL, title, description and linked author. The postbuild script updates links and matching canonicals in the exported Coheronia guides without modifying the imported game files.

### Search and measurement

Use the verified ppeck.me domain in Search Console. Inspect the homepage and clinical profile after significant changes. The primary sitemap is `https://ppeck.me/sitemap.txt`. Google has processed this file directly. Keep the existing XML index and child available for crawlers that already use them. The build checks both formats against the published pages and requires the clinical profile in both. Check search terms, pages, impressions and clicks separately from opt-in visits in Analytics.

GitHub Pages reads the public GA4 web stream ID from the repository Actions variable `PUBLIC_GA_MEASUREMENT_ID` at build time. The stream must belong to ppeck.me. Leave it blank to disable Analytics and the preferences UI. Changing it requires a rebuild. Do not put credentials or API secrets in this variable.

Use standard page loads and disable enhanced history, click, search, form and file-download measurement for this stream. The site records its own fixed events for `portfolio_section`, `demo_open`, `resume_open`, `resume_download`, `contact_email` and `contact_linkedin`. No demo field contents or addresses are event parameters. Check Realtime after opting in at ppeck.me. To test opt-out, use Analytics preferences in the E-MyR menu. Localhost, opt-out and browser privacy signals should never load the tag.

### Build checks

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

The check runs publication and startup regression tests, builds the site, and scans generated HTML for private source URLs and unresolved citations. It checks all five example links, archive destinations, résumé assets, shared desktop and the private-source Focal Loom case. Set `PORTFOLIO_OFFLINE=1` to skip optional GitHub metadata.

Pull requests run the same check with read-only repository permissions. Pages artifacts and deployment are limited to main-branch runs. The existing weekly rebuild refreshes optional repository metadata.

Check the first visit at /#startup and the desktop at /#desktop. Turning on the PC or skipping the intro saves a browser preference. Returning visitors go straight to the desktop. Verify that /#documents, /#projects, case studies and notes bypass startup, and that both day and night colors work for each background.
