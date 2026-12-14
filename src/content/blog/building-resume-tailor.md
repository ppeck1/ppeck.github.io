---
title: "Building Resume Tailor"
description: "A one-page draft looked ready. The workflow still owed me a few answers and a clean PDF. Here’s what I changed."
date: 2026-12-14
tags: ["local-first", "workflow", "human-review", "open-source"]
image: "/assets/project-shots/resume-tailor/keyword-bank.png"
imageAlt: "A fictional Excel requirement appears beside the career bullet linked to it in Resume Tailor."
---

I had a one-page résumé I liked. The wording was right. The layout fit. The preview still said **PRIVATE REVIEW DRAFT**, and I couldn’t tell what I owed the tool before it would give me a clean PDF.

I used a separate copy that day. Then I went back to the workflow, because that was the part I had left unfinished. I could see the résumé. I needed to see what stood between that preview and the file I could upload.

## Keep the posting and the evidence together

I wanted each application to start with the posting and a record of my work. Resume Tailor keeps a reusable career timeline. When I paste a posting, I can open a requirement, read the employer’s exact words, and see which bullet I’ve linked to it.

In the practice application, the posting asks for weekly inventory reports in Excel. The fictional candidate has a bullet about doing that work. There’s also a SQL preference and a question about working on site. Each needs a different kind of review. The Excel bullet supports the reporting requirement. The SQL preference can stay a visible gap. The on-site question needs an answer from the applicant.

The alignment score helps me find gaps in the draft I’m looking at. I can add evidence I already have, take out a weak match, or decide to leave a preference uncovered. A posting can still require a judgment call, especially when it offers several ways to qualify.

## Make the last handoff obvious

The version I released gives the applicant a choice before generating the preview. If the application asks for a PDF, choose **PDF only**, inspect it, and approve that version. If Word is required, open the DOCX and check its page count before approving. Changing the format or the résumé means checking a new preview.

I tested the one-page and two-page examples in Microsoft Word for the web. Word reported one page and two pages, respectively. I also wanted a second application to feel like a second application. The career history carries forward, and I can retrieve a previously verified file from **Recent downloads**.

![Resume Tailor showing a fictional application’s approved PDF alongside its Word and text downloads.](/assets/project-shots/resume-tailor/verified-downloads.png)

The work that mattered was the space between liking a draft and knowing which file to send. I can now see what I still need to review, approve the exact preview, and find the finished version later.

[See the Resume Tailor project](/projects/resume-tailor/) or [get the open-source Windows release](https://github.com/ppeck1/resume-tailor-community/releases/tag/v0.6.0). **Try the practice application** opens a fictional example so you can walk through it before adding your own information.
