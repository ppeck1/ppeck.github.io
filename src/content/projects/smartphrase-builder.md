---
title: "SmartPhrase Builder — Visual Epic Drafting Tool"
description: "One reusable note gives two people the same follow-up interval. Can you spot the mistake before the instructions go out?"
date: 2026-10-01
tags: ["clinical-informatics", "documentation-workflow", "healthcare", "local-first", "javascript", "accessibility"]
github: "https://github.com/ppeck1/epic-smartphrase-visual-builder"
repo: "ppeck1/epic-smartphrase-visual-builder"
demo: "/demo/smartphrase-builder/"
demoLabel: "Open SmartPhrase Builder"
demoLinkLabel: "Open SmartPhrase Builder"
image: "/assets/project-shots/smartphrase-builder/desktop-builder.png"
imageAlt: "SmartPhrase Builder showing a phrase editor, plain-text preview, and copy controls."
pinned: true
featured: true
priority: 1
status: active
draft: false
portfolioGroup: selected
sourceVisibility: public
---

In telephone triage, I created a shared library of Epic SmartPhrases and SmartLists with setup guides for a team of 30+ clinicians. Writing those templates meant deciding which words could stay the same and which details had to change for each patient.

I built SmartPhrase Builder independently to make those choices visible. In this fictional example, Sam’s follow-up is in four weeks. Lee’s is in two. With “four weeks” typed into a reusable note, Lee gets the wrong instructions even when the greeting has the right name.

## Compare two charts

Open SmartPhrase Builder and choose **Quick example** in the window’s title bar. Compare Lee’s instructions with the chart interval, then select **Wildcard**. The fixed `4` becomes `***`. Change either interval and watch what happens to the instructions.

**Use fictional data only. Never enter patient information.** The exercise fills the blank for you. In Epic, the writer supplies the interval. The editor runs offline, has no connection to Epic and hasn’t been clinically validated.

## From a draft to a test

I built a visual editor so writers can name a phrase, build it in blocks, preview the exact text and copy it for testing. I kept saved files and reference libraries under **More** so a first-time writer can concentrate on the sentence.

1. **Name the phrase.** In the [offline editor](/demo/smartphrase-builder/), enter `FOLLOWUP` in **Phrase name**.
2. **Build the body.** Enter the sample below in a **Text** block. You can also [save the sample draft JSON](https://raw.githubusercontent.com/ppeck1/epic-smartphrase-visual-builder/51b177313a97b7d17d8256c199971022d1ee0db4/examples/follow-up-draft.json) and load it through **More → Open file…**.

   ```text
   Hello @NAME@,
   Please return in *** weeks.
   ```

3. **Preview the text.** Look for both the name token and the blank where the interval belongs. A fixed number can look perfectly finished in a preview. That’s why I included the two-chart exercise.
4. **Copy for testing.** Choose **Copy for Epic** to copy the body. In an approved Epic training or test environment, create `FOLLOWUP` in SmartPhrase Manager and try it on a fictional chart. Check the name, enter the interval and read back the result. Follow local review requirements before clinical use.

## What the editor flags before you copy

An unfinished item changes the button to **Copy draft**. A SmartList plan leaves a placeholder for the writer to replace in Epic. **Ready to copy** means the editor’s checks are complete. The writer still needs to verify that each SmartLink or SmartList works in the local Epic setup.

![SmartPhrase Builder at phone width](/assets/project-shots/smartphrase-builder/mobile-builder.png)

[Read the design story behind the blocks →](/blog/the-smartphrase-lesson-many-nurses-never-get/)

## Technical notes

I packaged the HTML, CSS and JavaScript modules into a single offline file. Drafts stay in the browser and can be saved to a file. The browser and automated checks use the same rules for validating imported drafts and generating the text. The tests also cover the inline picker, undo and clipboard copy.

Epic, SmartPhrase, SmartLink, SmartList and SmartObject are names used only to describe compatibility with Epic software. This independent project is not made, approved or supported by Epic Systems Corporation.
