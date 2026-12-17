---
title: "Pigeon Eviction — Five Wires, Fifteen Birds"
description: "A turn-based strategy game for Android, with a playable browser edition. Play solo or share the board with a friend."
date: 2026-11-16
tags: ["android", "kotlin", "jetpack-compose", "game-dev", "offline", "accessibility", "browser", "strategy"]
status: active
portfolioGroup: creative
sourceVisibility: none
priority: 11
image: "/games/pigeon-eviction/poster.jpg"
imageAlt: "Illustrated Pigeon Eviction launch poster."
links:
  - label: "Game privacy policy"
    url: "/pigeon-eviction/privacy/"
---

Fifteen pigeons sit on five wires. On your turn, choose as many birds as you want from one wire, then shoo them. Whoever shoos the last bird loses. With three pigeons left, the difference between winning and losing can come down to which wires they’re sitting on.

## Play in the workstation

The browser edition adapts the Android game’s rules, bird designs and recorded voices. Click or tap birds to select them. With a keyboard, use Tab or the arrow keys to reach a bird, Space to select it and the Shoo button to finish your turn. Switching wires replaces your selection.

Your match and Bird Book stay in this browser. They are separate from Android saves.

<details>
<summary>Launch trailer transcript</summary>
<ul>
<li><em>Pigeon Eviction. Two pigeons perch on a wire. One turns to glare at the camera.</em></li><li>I do hereby declare</li>
<li>that we must evict them pigeons</li>
<li>because…</li>
<li>they make me a little bit</li>
<li>afraid.</li>
<li><em>Two players share a phone. Each turn, shoo one or more pigeons from the same wire.</em></li><li>[Wings flutter, then three taps]</li>
<li>Shoo!  [Wings flap]</li>
<li>Shoo!</li>
<li>Shoo, shoo!</li>
<li>[Wings flutter]</li>
<li><em>Player 2 shoos the last pigeon and loses. The pigeon flies up and poos on the screen.</em></li><li>Shoo!  [Wings flap]</li>
<li>[Splat!]</li>
<li>I was on my way to work!</li>
<li><em>The Mayor sings beside the game’s home screen, Settings and Bird book.</em></li><li>♪ Welcome to the menu ♪</li>
<li>♪ You have reached the menu ♪</li>
<li>♪ I am narrating the song ♪</li>
<li><em>Two more pigeons join him onstage. The trio bows.</em></li><li>♪ It’s the menu ♪</li>
<li>Thank you.</li>
<li><em>In solo play the computer takes the last bird. The player wins three stars.</em></li><li>Shoo!</li>
<li>[Wings flap]</li>
<li>Yay!</li>
<li>[Three taps]</li>
<li><em>Pigeon Eviction. An Android game by Paul Peck. ppeck.me</em></li><li>I mean, that’s cool, I guess.</li>
</ul>
</details>

## What I built

- Three solo difficulty levels for practicing against the game.
- Two players share one board. The turn indicator and selection color change with each move.
- Stars for strong solo choices and a Bird Book for earned collectibles.
- On-device saves that preserve a match in progress, plus independent sound and reduced-motion settings.

<p style="display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center;">
  <img src="/assets/project-shots/pigeon-eviction/shared-turn.png" alt="Two-player mode with three birds selected on one wire and the Shoo button available." style="width: 15rem;" loading="lazy" />
  <img src="/assets/project-shots/pigeon-eviction/bird-book.png" alt="The Bird Book showing collected pigeon portraits and silhouettes for undiscovered birds." style="width: 15rem;" loading="lazy" />
</p>

## Android release candidate

I built **Pigeon Eviction 1.9.0** in Kotlin and Jetpack Compose for Android 8 and newer. The trailer mixes gameplay from the signed release candidate with animated scenes using the game’s characters and voices. I tested solo and shared play in airplane mode, restored an in-progress turn after reopening the app and checked the move rules separately from the interface.

The Android game stores progress on the device. The [privacy policy](/pigeon-eviction/privacy/) explains what is saved and how Android backup can restore it.
