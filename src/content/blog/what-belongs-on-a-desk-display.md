---
title: "What Belongs on a Desk Display?"
description: "A field note on turning a PyPortal weather clock into a calendar and timer, and deciding what should be visible at a glance."
date: 2026-12-11
tags: ["CircuitPython", "embedded", "interaction-design", "local-first"]
draft: false
image: "/assets/Images/projects/pyportal-titano-dashboard/holder-background-removed.jpg"
imageAlt: "A portrait PyPortal Titano mounted in a cardboard stand with two large buttons."
---

I had a weather clock on my desk and wanted to see what was left on my calendar today. A screen that’s only 320 pixels wide makes you think carefully about which questions deserve space.

The first version already did two things I wanted to keep. I could read the time without moving closer, and I could see the weather without opening anything. When I added Calendar, I gave Home the day’s next few events. A week needs room to move between dates. A month needs room to scan. A dot is enough to tell me when a date is worth opening.

<div style="display: flex; flex-wrap: wrap; gap: 1rem; margin: 1.5rem 0;">
  <figure class="media-frame" style="flex: 1 1 175px; max-width: 240px; margin: 0;">
    <img src="/assets/Images/projects/pyportal-titano-dashboard/home.png" alt="Titano Home with a large clock, weather, and a sample agenda" width="320" height="480" loading="lazy">
    <figcaption>Home puts today’s agenda under the clock and weather.</figcaption>
  </figure>
  <figure class="media-frame" style="flex: 1 1 175px; max-width: 240px; margin: 0;">
    <img src="/assets/Images/projects/pyportal-titano-dashboard/calendar-month.png" alt="Titano month grid marking dates with sample events" width="320" height="480" loading="lazy">
    <figcaption>Month marks dates with events and leaves titles for the day view.</figcaption>
  </figure>
</div>

## Two buttons and a place to go back

The holder is cardboard. The buttons are large enough to find without looking. Press Left or Right to move, press both to select, and press both twice to go back. Holding Right switches between Week and Month. The touchscreen provides another way to reach the same controls.

Moving timers off Home gave the clock and agenda room. It also made me decide what should happen when I leave the timer page. The countdowns live on the Titano, so a timer can finish while I’m looking at the calendar. It can also finish after the companion stops, as long as the board stays powered.

<figure class="media-frame" style="max-width: 240px;">
  <img src="/assets/Images/projects/pyportal-titano-dashboard/timers.png" alt="Titano timers showing a running, paused, and empty slot" width="320" height="480" loading="lazy">
  <figcaption>Each timer has its own countdown and state.</figcaption>
</figure>

## The port stayed open after a reboot

I watched the weather disappear after a soft restart. Windows still had the serial port open, so the companion had every reason to believe it had already delivered today’s data. The board had just lost that data from memory.

Now the board sends a boot identifier. If it changes, the companion resends its latest clock, agenda, and weather data. That fixed the gap I could reproduce and gave me something specific to check when data goes stale. Has the board received a fresh copy since its last restart?

The companion now lives in the Windows tray. That’s where I can see the last successful Calendar sync or reauthorize Google. I can leave the Titano on today’s agenda and still tell what the sync process is doing when I need to.

[See the project and all five screenshots](/projects/pyportal-titano-weather-clock_project/) · [Download the build and read the setup guide](https://github.com/ppeck1/pyportal-titano-weather-clock/releases/tag/v1.1.1)
