# Portfolio publication

Project Markdown files are the explicit portfolio list. GitHub metadata can refresh language, activity dates, and archive status; it cannot add a project.

Every project declares:

```yaml
portfolioGroup: tools
sourceVisibility: public
```

`src/components/worklist/examples.ts` assigns each interactive example to Clinical informatics, Workflow tools or Learning design. The desktop folders and mobile project picker share the same groups and include only published projects. Older links with `?audience=learning#projects` still open Math Atlas. An explicit project link takes precedence.

Remaining published records appear in the searchable archive. The `portfolioGroup` fields map to research, tools and creative groups, with additional cases from the previous `selected` group filed under More case studies.

`sourceVisibility` is `public`, `private`, or `none`; omission defaults to `none`. Only an explicit `public` declaration produces a source link or GitHub social image. Private-source case studies can use reviewed portfolio images without linking the repository. This setting also controls source links in the individual case header and its `SoftwareSourceCode` metadata.

`draft: true` removes a case from both the index and generated case routes. Before changing source visibility, check Markdown body links and separately copied demos/downloads too. Publication settings do not withdraw files already present in `public/` or Git history.

## Verification

```bash
npm ci
npm run check
```

The check runs publication and optional-intro regression tests, builds the site, and scans generated HTML for private source URLs and unresolved citations. It checks all five example links, archive destinations, résumé assets, shared desktop and the private-source Focal Loom case. Set `PORTFOLIO_OFFLINE=1` to skip optional GitHub metadata.

Pull requests run the same check with read-only repository permissions. Pages artifacts and deployment are limited to main-branch runs. The existing weekly rebuild refreshes optional repository metadata.

The homepage opens directly to the portfolio. The E-MyR menu's Play startup sequence action starts the optional animation.
