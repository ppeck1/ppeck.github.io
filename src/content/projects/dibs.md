---
title: "Dibs! — Musical Dots and Boxes"
description: "A musical dots and boxes game for two to four players. Play in the browser with friends or local bots."
date: 2026-11-19
tags: ["android", "flutter", "game-dev", "audio", "accessibility", "offline"]
status: active
portfolioGroup: creative
sourceVisibility: private
priority: 12
image: "/assets/project-shots/dibs/android-setup.png"
imageAlt: "Dibs setup on Android, offering two, three, or four player seats with distinct instrument identities."
---

Every time someone closes a box in Dibs!, the game plays the next note of one shared melody in that player’s instrument. The tune keeps moving through a match because the players contribute notes in turn. I implemented the supplied game design in Flutter and used the same rules for the board, local bots, and saved matches.

## What I built

- Two to four seats on one phone, with a mix of people and locally running bots. Each bot can use its own difficulty setting.
- A board that handles two boxes closing on the same move and plays both notes in order. Each seat has a distinct color, symbol, and synthesized instrument.
- An alternative move control that lets a player choose a row, column, and side, then draw the edge without tracing the board.
- Offline saves that restore the accepted moves and resume an unfinished match.

<figure>
  <img src="/assets/project-shots/dibs/android-board.png" alt="The Android Dibs board after the red player captures a box, showing a red heart in the square and one point in the score strip." style="display: block; width: min(100%, 19rem); margin-inline: auto;" loading="lazy" />
  <figcaption>Android emulator, build 1.0.0+3. The red player has just scored and keeps the turn.</figcaption>
</figure>

## Browser edition

The browser build uses the rules and instrument samples from Dibs! 1.0.0+4. Pick **Bot** for Player 2 to practice alone, or take turns on the same board. The game keeps the latest match in this browser. Sound starts after an interaction.

## Android testing

The Android preview recorded 142 passing Flutter tests and three emulator integration passes. I installed the release-mode APK on the emulator and verified a touch capture on the board. The build uses development signing. Physical-device audio, touch, and accessibility checks, plus iOS build verification, remain open.

The melody is Edvard Grieg’s [*In the Hall of the Mountain King*](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1888). Dibs synthesizes the four instrument voices used in the game.
