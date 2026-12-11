---
title: "PyPortal Titano USB Desk Dashboard"
description: "A portrait desk display for the time, weather, and today’s agenda, with two-button calendar navigation and three on-device timers."
date: 2025-11
tags: ["embedded", "circuitpython", "firmware", "iot", "ui", "apis"]
status: active
github: "https://github.com/ppeck1/pyportal-titano-weather-clock"
image: "/assets/Images/projects/pyportal-titano-dashboard/holder-background-removed.jpg"
imageAlt: "PyPortal Titano in a handmade corrugated-cardboard holder, with a red left button and a black right button."
priority: 18
portfolioGroup: creative
sourceVisibility: public
---

> An Adafruit PyPortal Titano shows a large 24-hour clock, weather, and today's calendar. A Windows tray companion handles internet access and Google sign-in. Three timers run on the board.

## What changed

This started as a portrait weather clock that fetched its own data over Wi-Fi. I also wanted to see what was left on my calendar without opening an app. The dashboard now gets time, weather, and a compact Google Calendar agenda from the Windows PC over USB. The PC handles Google OAuth and shows the last Calendar sync and the board connection in the tray.

## What fits on 320 × 480

Home gives the most space to the clock, date, and temperature. Calendar opens into a Week view with the selected day's events below the date strip. Month view uses a dot to mark dates with events. Select a date to read its agenda. Timers have their own page, and their chimes work while another page is open.

The red and black buttons move left and right. Pressing both selects, and pressing both twice goes back. The touchscreen also works.

## Screenshots from the Titano

These five screens were captured directly from the board using sample data. Select any image to open it at full size.

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap: 1rem;">
  <figure style="margin: 0;">
    <a href="/assets/Images/projects/pyportal-titano-dashboard/home.png"><img src="/assets/Images/projects/pyportal-titano-dashboard/home.png" alt="24-hour clock, weather, and today’s agenda" width="320" height="480" loading="lazy" style="display: block; width: 100%; height: auto;"></a>
    <figcaption>Home</figcaption>
  </figure>
  <figure style="margin: 0;">
    <a href="/assets/Images/projects/pyportal-titano-dashboard/calendar-week.png"><img src="/assets/Images/projects/pyportal-titano-dashboard/calendar-week.png" alt="A date strip with events for the selected day underneath" width="320" height="480" loading="lazy" style="display: block; width: 100%; height: auto;"></a>
    <figcaption>Week view</figcaption>
  </figure>
  <figure style="margin: 0;">
    <a href="/assets/Images/projects/pyportal-titano-dashboard/calendar-month.png"><img src="/assets/Images/projects/pyportal-titano-dashboard/calendar-month.png" alt="Month grid with dots marking days with events" width="320" height="480" loading="lazy" style="display: block; width: 100%; height: auto;"></a>
    <figcaption>Month view</figcaption>
  </figure>
  <figure style="margin: 0;">
    <a href="/assets/Images/projects/pyportal-titano-dashboard/calendar-day.png"><img src="/assets/Images/projects/pyportal-titano-dashboard/calendar-day.png" alt="Selected day with a list of event times and titles" width="320" height="480" loading="lazy" style="display: block; width: 100%; height: auto;"></a>
    <figcaption>Day agenda</figcaption>
  </figure>
  <figure style="margin: 0;">
    <a href="/assets/Images/projects/pyportal-titano-dashboard/timers.png"><img src="/assets/Images/projects/pyportal-titano-dashboard/timers.png" alt="Three timer slots, one running, one paused, and one empty" width="320" height="480" loading="lazy" style="display: block; width: 100%; height: auto;"></a>
    <figcaption>Timers</figcaption>
  </figure>
</div>

## What the hardware taught me

Windows could hold the USB port open through a soft reset, even though the board had lost the weather and agenda from memory. The board now announces each boot. When the tray companion sees a new boot, it resends its latest data over the open connection. The Calendar browser also uses one shared bitmap for the month grid, which saves memory on the board.

## Build it

The release includes the device files, Windows companion, and CircuitPython libraries. The README walks through the USB demo, setting up a personal Google Calendar OAuth client, and launching the tray companion when Windows starts your session. [Download the release](https://github.com/ppeck1/pyportal-titano-weather-clock/releases/tag/v1.1.1) · [Read the setup guide](https://github.com/ppeck1/pyportal-titano-weather-clock#3-connect-google-calendar)

[Read the field note, *What Belongs on a Desk Display?*](/blog/what-belongs-on-a-desk-display/)
