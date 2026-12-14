---
title: "Resume Tailor"
description: "An open-source Windows app that links job requirements to your own career evidence and turns a reviewed draft into a PDF or Word résumé."
date: 2026-12-14
tags: ["local-first", "workflow", "career-tools", "windows", "open-source"]
status: active
github: "https://github.com/ppeck1/resume-tailor-community"
demo: "https://github.com/ppeck1/resume-tailor-community/releases/latest"
demoLabel: "Get the Windows app"
demoLinkLabel: "Windows release"
image: "/assets/project-shots/resume-tailor/keyword-bank.png"
imageAlt: "Resume Tailor links a fictional job posting’s Excel requirement to an inventory-reporting bullet. The on-site schedule question is still open."
priority: 9
portfolioGroup: tools
sourceVisibility: public
---

Resume Tailor helps you reuse your career history across applications. Paste a job posting, see what it asks for, and link those requirements to work you actually did. Review the exact résumé, then download a clean PDF or Word file.

## How it works

1. Paste the posting and review the keyword bank. It keeps the employer’s wording visible and separates required qualifications, preferences, duties, and questions you need to answer.
2. Add your work history, education, licenses, and projects. You can also import a career history from JSON. Link and include the bullets that support the application.
3. Review the remaining gaps and any must-meet questions. The alignment score summarizes the requirements you’ve linked to evidence included in this draft.
4. Choose **PDF only** or **PDF and Word**. Check the preview, approve it, and download the finished files. **Recent downloads** keeps verified releases available when you start another application.

## What I tested

For version 0.6.0, I exercised the standalone Windows app with a fictional application and checked both the one-page and two-page DOCX previews in Microsoft Word for the web. A changed preview needs a fresh approval. Some compound qualifications still need a person to read the posting and decide what it means.

The app processes and stores your application on your computer. You send the finished file to the employer yourself. Start with **Try the practice application** to see the workflow with fictional details.

[Read the build note](/blog/building-resume-tailor/) · [Walk through the practice application](https://github.com/ppeck1/resume-tailor-community#try-the-practice-application) · [Download 0.6.0 and view checksums](https://github.com/ppeck1/resume-tailor-community/releases/tag/v0.6.0)
