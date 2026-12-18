---
title: "Project Atlas"
description: "A Windows app for tracking project decisions, checking the evidence behind them and finding the next task a team can start."
date: 2026-06-11
tags: ["flutter", "local-first", "sqlite", "project-management", "workflow", "desktop"]
github: "https://github.com/ppeck1/project-atlas"
repo: "ppeck1/project-atlas"
pinned: true
status: active
demo: "https://github.com/ppeck1/project-atlas/releases/tag/v1.4.2"
demoLabel: "Download for Windows"
image: "/assets/project-shots/project-atlas/capsule.png"
imageAlt: "Project Atlas Capsule showing the accepted state and next action for a synthetic demo project."
featured: true
priority: 4
portfolioGroup: selected
sourceVisibility: public
---

Suppose a connector reads a project on Friday and the last change was on Monday. Which date belongs next to “Last updated”? A fresh check can make an old decision look recent.

In Project Atlas, I wanted to know when the work changed, when someone checked it and what evidence supports the next step. When the time of an observation is missing, I want to see that gap. The [checks for stale or missing evidence](https://github.com/ppeck1/project-atlas/commit/ecf55070a315606ea01c9fcfe5ba09aa600b3215) keep track of those differences.

## Can the workshop go ahead?

The **Nurse onboarding** example puts a fictional charting workshop on the Workboard. Four night nurses can’t attend the morning session. They have a recording. Is that enough, or should the team offer a second live session?

1. Start **Check training logins** and choose **Fail**. Two accounts have expired. Fix them and run the check again.
2. Review **Add a night session?** Accepting the proposal adds a task to book an instructor. Declining it leaves the original plan in place.
3. Choose **Why?** on a blocked task to see what’s holding it up. Open **Capsule** to read the accepted plan and the history of your decisions.

**Today** shows both sample projects. Switch to **Windows release** to try an installer upgrade and decide whether to require a rollback test. The examples use fictional data and run in the portfolio.

## What the Windows app keeps

I built the desktop app with Flutter, Drift and SQLite. **Capsule** holds the project goal, decisions, risks and supporting evidence. If someone saves a newer revision while I’m editing, Atlas blocks my outdated save. An AI assistant can propose a change. A person has to review and accept it before the plan changes.

**Workboard** shows the consequences of those decisions. It separates tasks I can start now from work that still needs a check, a dependency or a decision.

![Project Atlas Workboard showing ready work, decisions, blocked items, and work in progress for synthetic projects.](/assets/project-shots/project-atlas/workboard.png)

Both screenshots use a synthetic workspace from the 1.4.2+3 Windows build. The [capture manifest](https://github.com/ppeck1/project-atlas/blob/main/docs/screenshots/capture_manifest.json) records the sample data and build. The [v1.4.2 release](https://github.com/ppeck1/project-atlas/releases/tag/v1.4.2) includes the Windows download.

## What a connector can see

The database stays on the computer. An enabled integration can transmit selected data. I wrote about [connecting the app to ChatGPT](/blog/connecting-local-first-project-system-chatgpt-mcp/) and choosing which projects, fields and actions the remote connector could access.

Remote access requires configuration and authentication. The repository includes [automated checks](https://github.com/ppeck1/project-atlas/actions) for migrations, permissions and application behavior, along with a [security policy](https://github.com/ppeck1/project-atlas/blob/main/SECURITY.md).
