---
title: "Can Leo Fly on Saturday?"
description: "I had to go looking for the nurse’s recommendation in a screen I’d built myself. Here’s what that changed in Preflight, a commercial spaceflight medical review demo."
date: 2026-12-15
tags: ["nursing", "clinical-informatics", "spaceflight"]
draft: false
image: "/assets/blog/preflight/horizon.webp"
imageAlt: "Sunrise over the horizon of Earth as seen from orbit."
bannerLabel: "Preflight / Clinical informatics"
---

*Why was Leo denied?*

I was working through a case in my own demo, and I couldn’t follow the decision.

The medication discrepancy had been addressed. The nurse had checked the records and sent the case to the flight surgeon. If you’d asked me at that point whether the nurse thought Leo should fly, I would have had to go back and look.

And I’d built the screen.

I’d also used the word *denied*. The decision on the screen was *deferred*. Those two words would make for very different conversations with Leo.

## How I got into spaceflight

In May, a conversation about [NurseHack4Health’s 2026 Pitch-A-Thon](https://nursehack4health.org/) got me thinking about what a nurse would need to hand a flight surgeon before a commercial spaceflight.

My role was **Lead Clinical Architect for a healthcare reconciliation prototype**. I mapped out how the nurse would compare records, ask for clarification and document what was still open. Then I built a working version of that workflow using synthetic records.

That fall, the startup was [one of 16 startups selected from 100+ applicants](https://hu.linkedin.com/company/benestudio) for the [MedTech Ahead Startup Program](https://medtechahead.org/programs/startup-program-fall-2026/). I put together a browser version of the prototype and a technical brief for the team ahead of the October showcase in Boston.

I later built **Preflight** as a separate, interactive portfolio exercise. That’s where I ran into the problem with Leo.

## What did we actually verify?

Leo is a fictional passenger. In the revised case, his intake form says 5 mg. The pharmacy record says 5 mg.

As a nurse, I’m comfortable saying those two records agree on the strength. I’d still like to know what happened after his ER visit.

Leo has a history of a nontraumatic hemorrhagic stroke. He recently went to the ER for atrial fibrillation and started an anticoagulant. When the nurse calls, Leo says he hasn’t seen his cardiologist yet.

There’s a difference between looking through a chart and saying, *I can’t find the cardiology note*, and talking to Leo and finding out, *He hasn’t had the appointment.*

I moved the nurse’s recommendation to the top of the flight surgeon’s screen, put the open questions beside it and left the surgeon’s decision blank. The person picking up the chart can see what the nurse learned and go straight back to the source.

<figure class="media-frame">
  <picture>
    <source media="(max-width: 740px)" srcset="/assets/blog/preflight/nurse-handoff-mobile.png" />
    <img src="/assets/blog/preflight/nurse-handoff.png" alt="The nurse recommends holding Leo’s case for review. Cardiology follow-up, medication review and flight medicine review are outstanding." />
  </picture>
  <figcaption>What the flight surgeon sees when opening Leo’s handoff in Preflight. The surgeon’s decision is still blank.</figcaption>
</figure>

In the worked example, the nurse recommends **Hold for review**. The flight surgeon defers the decision. When the cardiology note arrives, it calls for a rhythm assessment. The result won’t be available before Saturday.

The next document is a signed restriction for **Flight 09**. That’s when the answer changes. Leo can’t fly on Saturday. A later flight would need a new review.

## Try the handoff

[Open Leo’s case](/demo/preflight-review/#leo) and make your recommendation as the nurse. Then take the flight surgeon’s seat. You can open the same records, make your own decision and compare it with the worked example. Add the next document and see what changes.

I built eight fictional cases into [Preflight](/projects/preflight-review/), each with two updates. That gave me 24 scenarios to test. One of the things I wanted to preserve was the earlier decision. If you open the chart on Friday, you should still be able to tell what the team knew on Thursday.

The exercise runs in a browser and uses rules to compare the supplied sample records. It can’t determine anyone’s fitness to fly.

The question I keep coming back to is one I could ask at the end of any shift.

**If I handed you this patient and went home, would you know what you were still waiting for?**

<div class="preflight-links">
  <a href="/demo/preflight-review/#leo">Open Leo’s case →</a>
  <a href="/projects/preflight-review/">View the technical project</a>
</div>
