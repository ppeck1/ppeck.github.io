---
title: "Epic SmartPhrase and SmartList Examples for Nurses"
description: "Build a sample Epic dot phrase for a follow-up note. See what a SmartLink fills in, where a wildcard belongs and how to create a SmartList for visit type."
date: 2026-10-01
updated: 2026-12-18
guide: true
tags: ["clinical-informatics", "nursing", "documentation-workflow", "human-factors", "accessibility"]
draft: false
image: "/assets/project-shots/smartphrase-builder/desktop-builder.png"
imageAlt: "SmartPhrase Builder showing a visual phrase editor, plain-text preview, and copy controls."
---

<nav class="guide-links" aria-label="Examples in this guide">
  <a href="#how-does-an-epic-smartphrase-work">Dot phrase example</a>
  <a href="#how-do-i-create-a-smartlist-in-epic">SmartList setup</a>
</nav>

Imagine two follow-up notes. Sam needs to come back in four weeks. Lee needs to come back in two. If I save “four weeks” in an Epic SmartPhrase, I can send Lee a note with the right name and the wrong instructions.

## How does an Epic SmartPhrase work?

A SmartPhrase is a reusable piece of text you can insert by typing a period and a short name. Suppose I save a phrase named `FOLLOWUP`. Typing `.FOLLOWUP` and selecting it brings this draft into my note.

> Hello @NAME@,<br />
> Please return in \*\*\* weeks.

Here’s how I take that sentence apart for these two fictional patients.

- **Text** stays the same each time. “Please return in” works for both notes.
- **A SmartLink** pulls a value from the chart. I use `@NAME@` to represent the name here. Check which links your organization supports.
- **A wildcard** leaves `***` for the writer to complete. I read the plan before entering Sam’s four or Lee’s two.
- **A SmartList** gives the writer choices. If the next question is how the visit will happen, I can offer “Phone” and “Office.”

[Edit the follow-up example in SmartPhrase Builder →](/demo/smartphrase-builder/?example=follow-up)

## How do I create a SmartList in Epic?

For a fictional practice that offers two types of visits, I want the writer to choose one. I leave both options unselected. If “Office” were the default, an untouched list would look exactly like a deliberate choice.

1. **Check for an existing list.** In an approved Epic training environment, look for SmartList Manager. If your team already maintains an appropriate list, try it in the phrase first.
2. **Define the choices.** If you have permission to create a personal list, name it `VISIT_TYPE`, add `Phone` and `Office`, choose single selection and leave the default blank.
3. **Insert the list.** Follow your organization’s release and save steps. In the SmartPhrase editor, place the cursor after “Visit type” and use the SmartList insertion tool to select your list.
4. **Try both paths.** Use fictional charts to check that Sam’s phone visit and Lee’s office visit read correctly. Then leave the choice unanswered. Can you tell the note is unfinished?

Menu names and permissions vary. The [University of Iowa’s SmartTools materials](https://epicsupport.sites.uiowa.edu/epic-resources/smarttools) explain how the pieces fit together. The [American College of Emergency Physicians guide](https://www.acep.org/administration/quality/health-information-technology/epic-articles/things-you-can-do-on-your-own-epic) illustrates the list settings.

### Try the same example without Epic

[Open the editable SmartList plan →](/demo/smartphrase-builder/?example=smartlist)

Add `Video` on a third line under **Choices**. On a phone, tap **Preview**. Compare the phrase preview with **Copy setup notes**. The preview marks where the list goes. The setup notes carry the choices you’ll need to build it in Epic.

**Use fictional data only.** My independent editor runs in your browser. It can’t connect to Epic, confirm which SmartLinks your site uses or publish a working SmartList. This example saves separately from your regular draft.

## Why I built it with blocks

I was watching my son use a visual code builder for school. He was moving blocks, snapping actions together and seeing what each piece did. He could see the structure before he knew the syntax.

That made me think about a lesson many nurses never get. We learn where to document and which fields to finish before we sign. We can use someone else’s dot phrase for years without ever seeing how to build one.

In telephone triage, I created shared Epic SmartPhrases, SmartLists and setup guides for a team of 30+ clinicians. The hardest part of a template is often deciding which detail the next writer needs to stop and think about.

The [SmartPhrase Builder](/projects/smartphrase-builder/) began as part of a larger documentation project. Watching my son work gave me an idea for the editor. Give each part of a phrase its own block, let the writer move it and show the result beside it. Now when a nurse asks what those three asterisks do, we can change one line and read the note together.

<figure class="media-frame">
  <picture>
    <source media="(max-width: 640px)" srcset="/assets/project-shots/smartphrase-builder/mobile-builder.png" />
    <img src="/assets/project-shots/smartphrase-builder/desktop-builder.png" alt="SmartPhrase Builder with a phrase name, text block, visual block choices and copy controls." loading="lazy" decoding="async" />
  </picture>
  <figcaption>The editor lets the writer compare the blocks with the text they produce.</figcaption>
</figure>

I use the same question when I work on [clinical informatics and telephone triage](/clinical-informatics/). When someone opens this chart tomorrow, which details will they trust simply because those details are already there?

[Read the Builder case study](/projects/smartphrase-builder/) · [View the source on GitHub](https://github.com/ppeck1/epic-smartphrase-visual-builder)
