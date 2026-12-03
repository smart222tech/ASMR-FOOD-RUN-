# ASMR FOOD RUN

Active development is moving to **Godot 4** in the `godot-rebuild` branch. The previous Unity project remains in the repository as a preserved source archive; it is no longer the active build target.

## Active project

The Godot project is in the `Godot/` directory.

- Portrait mobile runner prototype (540×960).
- Touch drag and keyboard movement.
- Burger and salad pickups with score.
- Obstacles and lives.
- Android APK export preset and GitHub Actions workflow.

## Build status

The Godot gameplay is an early prototype. Its character and food visuals are currently procedural placeholders. Final character art, polished animations, audio/ASMR effects, menus, level progression, and device testing are still required before release.

## Android build

The `Godot Android APK` workflow is configured to export a debug APK and upload it as a GitHub Actions artifact. It uses Godot export templates and Android build tools; it does not use a Unity license.

## Legacy Unity source

The original Unity project is retained under `MobControl Clone/` for reference only. Do not use the Unity workflow as the active ASMR FOOD RUN build.
