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

[Review Leo’s chart](/demo/preflight-review/#leo) to see a nurse’s handoff, [compare Alex’s files](/demo/preflight-review/#import) or [load a sample shift](/demo/preflight-review/#queue) as the flight surgeon. Use the fictional records supplied with the demo.

## Software tests

I ran 89 unit tests with Node.js and six browser suites with Playwright. Each fictional passenger has an initial case and two updates. The scenarios include a late flight restriction, an X-ray taken before the event under review and a prescription that needs clarification.

- **Record matching.** A mismatched passenger ID or an unsupported unit stops comparison. When the second file fails validation, the first valid file stays available for retry.
- **Review integrity.** A task can be closed without resolving a clinical question. A changed record invalidates the earlier handoff. Overriding a signed restriction in the simulation requires acknowledgment and a separate explanation.
- **Independent decisions.** The surgeon sees the nurse’s recommendation and starts with a blank decision. The worked example becomes available after the reviewer records a decision on an eligible sample case.

These checks cover software behavior. The scenarios have not been clinically validated.

## How the demo runs

I used Node.js to package the JavaScript modules, styles and sample records in one HTML file. The comparisons run locally using explicit rules. You can switch roles without an account or server.
