---
title: "Preflight — Commercial Spaceflight Medical Review"
description: "Follow a nurse’s handoff to a flight surgeon and see how new evidence reopens a decision. Explore 24 scenarios with eight fictional passengers."
date: 2026-12-15
tags: ["clinical-informatics", "javascript", "workflow-design", "testing"]
demo: "/demo/preflight-review/"
demoLabel: "Open interactive demo"
demoLinkLabel: "Open Preflight"
trial:
  label: "Review Leo’s handoff"
  url: "https://ppeck.me/demo/preflight-review/#leo"
image: "/assets/blog/preflight/horizon.webp"
imageAlt: "Sunrise over Earth’s horizon as seen from orbit."
portfolioGroup: selected
priority: 0.5
sourceVisibility: private
status: active
draft: false
---

## Try the workflow

For the design story behind the handoff, read [Can Leo Fly on Saturday?](/blog/can-leo-fly-on-saturday/).

[Review Leo’s chart](/demo/preflight-review/#leo) to see a nurse’s handoff, [compare Alex’s files](/demo/preflight-review/#import) or [load a sample shift](/demo/preflight-review/#queue) as the flight surgeon. Each link opens a fresh session. Use the fictional records supplied with the demo.

<div class="demo-embed demo-embed-wide">
  <div class="demo-bar">
    <span>Preflight · Simulation</span>
    <a href="/demo/preflight-review/" target="_blank" rel="noopener">Open full screen ↗</a>
  </div>
  <iframe src="/demo/preflight-review/" width="100%" height="840" title="Interactive Preflight review with fictional passengers" loading="lazy"></iframe>
</div>

## What I tested

I ran 89 unit tests with Node.js and six browser suites with Playwright. The guided review and EMR dashboard both cover eight fictional passengers at three stages each. The 24 scenarios include a late flight restriction, an X-ray taken before the event under review and a prescription that needs clarification.

- **Record matching.** A mismatched passenger ID or an unsupported unit stops comparison. When the second file fails validation, the first valid file stays available for retry.
- **Review integrity.** A task can be closed without resolving a clinical question. A changed record invalidates the earlier handoff. Overriding a signed restriction in the simulation requires acknowledgment and a separate explanation.
- **Independent decisions.** The surgeon sees the nurse’s recommendation and starts with a blank decision. The worked example becomes available after the reviewer records a decision on an eligible sample case.

These checks test software behavior. The scenarios have not been clinically validated. Preflight cannot determine fitness for flight.

## Project background

I worked as **Lead Clinical Architect for a healthcare reconciliation prototype**. The project grew out of planning for the [2026 NurseHack4Health Pitch-A-Thon](https://nursehack4health.org/). The startup was later [one of 16 selected](https://hu.linkedin.com/company/benestudio) for the [Fall 2026 MedTech Ahead Startup Program](https://medtechahead.org/programs/startup-program-fall-2026/).

I mapped the review states, built the nurse and surgeon interfaces, and prepared the data model, developer guide and demonstration package. I built Preflight separately so visitors can test the handoff with fictional records in a browser.

[View my clinical background →](/#history)
