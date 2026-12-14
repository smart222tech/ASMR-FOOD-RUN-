# ASMR FOOD RUN — Godot rebuild

This is a new Godot 4 project in a separate folder. The original Unity project is intentionally preserved.

## Current prototype
- Portrait 540×960 runner.
- Touch and mouse drag controls, plus keyboard left/right.
- Food pickups (burger and salad) increase score.
- Obstacles reduce lives.
- Timed bonus gates grant +10, +25 or ×2 score when collected.
- The run gets faster over time; level indicator and locally saved high score are displayed.
- The player, food and track are currently drawn with procedural shapes so the prototype does not depend on Unity assets.

## Next implementation stages
1. Replace the temporary player drawing with final girl character artwork and running animation.
2. Add polished food models/sprites, pickup particles and ASMR sound effects.
3. Add start, pause, game-over and level progression screens.
4. Configure Android export and build a universal APK with Godot.

## Build
Open this folder in Godot 4.3 or later and run `scenes/main.tscn`.
For Android export, install the matching Godot export templates and configure the Android SDK in Godot Editor.
