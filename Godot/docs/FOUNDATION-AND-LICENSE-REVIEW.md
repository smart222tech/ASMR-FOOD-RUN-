# ASMR FOOD RUN — Godot foundation and upstream review

## Selected working branch

`feature/asmr-food-run-godot-foundation`, created from the existing
`godot-rebuild` branch. The Unity project remains untouched in its own
directory and branch.

## Engine and project decision

The existing `Godot/` prototype is the better gameplay foundation for ASMR FOOD
RUN than importing Neon Dash wholesale:

- ASMR FOOD RUN is portrait-first (540×960), with horizontal drag steering.
- The current prototype already has food pickups, obstacle collisions, score,
  lives, and a simple restart loop.
- Neon Dash is a landscape-first, three-lane neon runner with jump/slide/dash
  mechanics. Its complete player controller and scene layout do not match our
  food-runner loop and would create unnecessary rework.

Therefore, do not replace the current prototype with Neon Dash and do not copy
its gameplay scenes wholesale. Reuse only independently useful engineering
patterns after review: object pooling, save recovery, event-driven managers,
data-driven content, automated tests, and Android release automation.

## Upstream review and license

Reviewed upstream: https://github.com/itisuniqueofficial-gh/neon-dash

The upstream repository contains an MIT License with the notice
`Copyright (c) 2026 Neon Dash Contributors`. Its credits state that the
included visuals are procedural Godot primitives, no audio is bundled, and
GUT is MIT-licensed. If any upstream source files are copied in a later change,
retain the complete upstream MIT notice and record the copied files and
attributions here. New food art, character art, fonts, sound effects, music,
plugins, and SDKs must each have documented commercial-use rights.

The upstream repository metadata does not expose a recognized SPDX license
(`NOASSERTION`), so the actual LICENSE file—not the metadata badge—was reviewed.
This is a repository-level review, not a legal guarantee for assets added later.

## Milestones

1. Stabilize the existing portrait prototype and make CI run on this branch.
2. Separate player, food, obstacle, spawner, score, and session-state logic.
3. Add proper menu, pause, game-over, level progression, and persistent save.
4. Replace procedural placeholders with commercially cleared character and
   food assets; add original ASMR sound design.
5. Add automated gameplay smoke tests and Android AAB release pipeline.
6. Add monetization only after gameplay and privacy/data flows are ready.

## Release safeguards

- Keep the Unity project and its history unchanged.
- Never commit signing keystores, passwords, API keys, or AdMob secrets.
- Build and test a release candidate before Google Play submission.
- Preserve a third-party notices/credits record for every external asset.
