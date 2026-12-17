---
title: "Building the Productivity Methods Atlas"
description: "How a map of work symptoms became an interactive field guide with 21 cases for choosing and testing a response."
date: 2026-12-01
tags: ["systems", "workflow", "learning", "local-first"]
draft: false
image: "/images/productivity-methods-atlas/atlas-overview.png"
imageAlt: "Productivity Methods Atlas Overview with links to its diagnostic map and three featured cases."
---

A team usually knows where work feels stuck before it knows why. A packed review queue, a decision without an owner, and an instruction people keep missing call for different responses. I built the Atlas to make that distinction part of choosing a method.

## Start with a symptom

I organized the map around things someone can observe, such as work waiting for review or a decision losing its context. The Decision Guide turns each symptom into a first step. From either route, visitors can open a case, look up the method it uses, and return to the item they were exploring. The method catalog and failure patterns give those visits somewhere to go when the first example raises another question.

## Give the reader a decision to make

The three featured cases show what a method does through a decision, a redesigned form, and a change to a workflow. The figures and tallies are fictional. They make the decision and its assumptions visible.

### Cynefin + OODA

Choose an invitation for a library repair demonstration. One version draws nine requests for details in 20 conversations, compared with four for the other. Three people who ask about the higher-interest invitation also ask whether they can leave an item for repair. That note gives the team a reason to revise the wording and test it again. [Try the invitation exercise](/demo/productivity-methods-atlas/#playground-cynefin-ooda).

### Cognitive Load Theory

Compare a loan-entry form with instructions on a separate page and a version that puts the return rule and sample code next to the fields. The same four fictional volunteers tried the old guide first. The caption explains that practice could account for some of the change. [Compare the two forms](/demo/productivity-methods-atlas/#visual-cognitive-load-redesign).

### Value Stream Mapping

Trace a museum label request from intake to delivery. Both workflows show 40 minutes of hands-on work. The proposal shortens the clarification wait and changes the review queue. The slider changes the proposed review wait, so visitors can see how that input affects total elapsed time. [Try the review-wait slider](/demo/productivity-methods-atlas/#playground-value-stream-lean).

<figure class="media-frame">
  <img src="/images/productivity-methods-atlas/atlas-value-stream.png" alt="Value Stream Mapping playground comparing 300 staffed minutes for the current workflow and 120 for the proposed workflow. Both use 40 minutes of hands-on work." loading="lazy" decoding="async" />
  <figcaption>The Value Stream exercise separates the changes already built into the proposed workflow from the review wait the reader can adjust.</figcaption>
</figure>

## Make it easy to try and easy to extend

The 21 cases share a format for the setting, decision, steps, result, sources, and limits. A case can add a sample record, a visual, or a playground. I kept the demo in one HTML file with the data, styles, and JavaScript embedded. A reader can open it offline or follow a link straight to an exercise on the portfolio.

[Read the project overview](/projects/productivity-methods-atlas/) or [open the Productivity Methods Atlas](/demo/productivity-methods-atlas/).
