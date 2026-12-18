---
title: "E-MyR Portfolio"
description: "How I built a working desktop where visitors can open my nursing history, try software and read the cases behind it."
date: 2026-02-10
tags: ["astro", "information-architecture", "ui", "content-system", "github-pages"]
status: active
github: "https://github.com/ppeck1/ppeck1.github.io"
demo: "https://ppeck.me"
priority: 20
portfolioGroup: tools
sourceVisibility: public
---

As a nurse, I open a chart with a question in mind. What changed? Who needs to act? I wanted a hiring manager to have the same kind of shortcut to my work.

The first version put my résumé, notes and projects in one HTML file. I could send someone the site, but I still had to explain where to click. Now a visitor can turn on the computer and choose a desktop shortcut, or follow a link straight to [the SmartPhrase editor](/#project-smartphrase-builder) or [a fictional passenger’s chart](/#project-preflight-review).

## Keeping a place in the chart

Choosing a demo in Projects opens the app in its own window. Someone can start a review, minimize it to the taskbar, look up my work history and pick up where they left off. Closing the window unloads the app. Each case study also has a direct link for readers who want to start with the design decisions.

## How a case reaches the site

I write each case and field note in Markdown. Astro gives it a page with its own URL. I decide which cases are ready to publish and which can link to source code. Before GitHub Pages publishes a build, [automated tests](https://github.com/ppeck1/ppeck1.github.io/blob/main/docs/publication.md) check for drafts and private repository links, verify demo destinations and confirm that the résumé links point to the current file.
