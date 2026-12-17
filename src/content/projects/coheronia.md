---
title: "Coheronia - Godot Survival Settlement Sandbox"
description: "A Godot survival sandbox where shelter, food, light, and threats shape a settlement. The v0.7-alpha prerelease adds fog of war, Attunement, and a unified crafting interface."
date: 2026-07-17
tags: ["godot", "gdscript", "game-dev", "survival", "sandbox", "simulation", "worldbuilding", "interactive", "documentation"]
github: "https://github.com/ppeck1/coheronia"
repo: "ppeck1/coheronia"
image: "/assets/project-shots/coheronia/settlement-day.png"
imageAlt: "Daytime settlement in Coheronia with a Town Hall, torch line, trees, and the gameplay HUD."
status: active
portfolioGroup: creative
sourceVisibility: public
priority: 9
links:
  - label: "v0.7-alpha prerelease"
    url: "https://github.com/ppeck1/coheronia/releases/tag/v0.7-alpha"
---

A roof changes what happens during a storm. A torch changes what you can see in a mine. Food in the Town Hall can sustain a growing settlement. I built Coheronia in Godot 4 to explore what happens when digging, building, and feeding people all change the same world.

## How the settlement works

The settlement reads shelter, food, light, and threats from the playable world. Those conditions shape three pressures I call Coherence, Load, and Resilience. A lit, fed settlement can grow from Camp to Hamlet to Village. You can watch named settlers farm, haul, repair, and defend it. Each has an ancestry, a job, and a set of stats you can inspect.

![Settlers at a farm plot beside the Town Hall, with farmhand activity recorded in the event log.](/assets/project-shots/coheronia/farmhand.png)

Character inventories and skills travel between worlds. Each world regenerates terrain from its own seed and stores player edits. Dig far enough and you reach caves, flowing water, and lava. The longer design goal is to let the settlement’s politics and needs exert the same kind of pressure on play.

## What shipped in v0.7-alpha

The September 14 prerelease adds fog of war that remembers explored terrain and an Attunement pulse that briefly reveals nearby objects and creatures. It consolidates crafting and improves the HUD, adds one-way wooden platforms, and includes adaptive music and cave-depth lighting.

The release checks recorded **609/609 source smoke checks** and **603/603 export smoke checks** on both Windows and Linux. The export runs skip six source-only fixtures by design. [Release notes and verification](https://github.com/ppeck1/coheronia/releases/tag/v0.7-alpha)

## What changed after the release

The October 4 `main` snapshot adds fuller pixel trees, a revised backdrop, render-only terrain shaping, and four enemies with distinct behaviors. The handoff records **648/648 source smoke checks** on the later branch. The screenshots show the October terrain and backdrop updates. [Repository handoff](https://github.com/ppeck1/coheronia/blob/3f4dbdd7a268f232a49407db5160111a090ea964/docs/HANDOFF.md)

## Playing the web version

The browser build runs inside the workstation. Choose **Quick Play** for a small world. Use **A** and **D** to walk, **Space** to jump, left click to mine and right click to place. Press **C** to craft or **O** for goals.

Open the **Field guide** to look up equipment, recipes and enemies. Your world stays open while you read. Press **J** to save in this browser, or use **Download save** to keep a copy.
