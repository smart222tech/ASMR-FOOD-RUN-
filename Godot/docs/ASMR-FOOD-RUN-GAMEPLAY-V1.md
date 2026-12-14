# ASMR FOOD RUN — Gameplay V1

## Current playable loop
- Portrait 540×960 canvas, automatic forward motion and horizontal drag steering.
- Collect burgers and salads for 10 points.
- Avoid red hazards; each collision removes one of three hearts.
- Bonus gates appear periodically in one of the three lanes. Collect a gate for +10, +25 or ×2 score.
- Item speed increases gradually during a run.
- Level indicator advances every 20 seconds.
- Best score is persisted locally in `user://asmr_food_run.cfg`.

## Design direction
This project intentionally keeps the portrait food-runner identity. Neon Dash is a technical reference, not the visual or gameplay template. Its reusable engineering ideas are object pooling, resilient local saves, data-driven content, automated tests and Android export automation.

## Next milestones
1. Add a real start/pause/game-over flow and a clear restart control.
2. Replace procedural character and food drawings with original, commercially cleared art and animation.
3. Add pickup feedback: particles, squash/stretch, camera response and optional haptics.
4. Add a finish line and a short ASMR eating/reward scene with original or properly licensed audio.
5. Add content-driven stages, difficulty tuning, upgrades and cosmetic unlocks.
6. Add automated gameplay tests and verify debug/release Android exports on real devices.

## Asset and license rules
The Neon Dash fork is MIT-licensed. If any of its code is copied into this project, retain its copyright and license notice in the copied substantial portions and document the origin. Do not assume that a third-party font, sound, image, plugin or SDK is covered by the repository's MIT license. Record each asset and its commercial-use terms in `docs/CREDITS.md` before shipping.
