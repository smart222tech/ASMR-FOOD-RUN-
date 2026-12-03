# ASMR FOOD RUN

A mobile 3D food-runner prototype based on the open-source MobControl-Clone Unity project.

## Current foundation

The original project contains two sample gameplay scenes and a basic crowd-runner loop. This fork is being adapted into a food-themed runner.

New prototype scripts added in the Unity Assets/Scripts folder:

- FoodRunManager.cs — run-wide food score and crowd count, optional TextMeshPro labels, and events for UI and visual systems.
- FoodCollectible.cs — trigger-based food pickups with score values, optional pickup sound, and optional particle effect.
- FoodGate.cs — one-shot Add, Multiply, and Subtract gates for the crowd count.

## Unity project

The checked-in ProjectVersion.txt specifies Unity 2021.3.22f1. Open the project with that editor version first to avoid an unnecessary version migration.

## Scene setup (manual Unity Editor step)

1. Add one empty GameObject named FoodRunManager to the gameplay scene and attach FoodRunManager.cs.
2. Optionally connect TextMeshPro labels for crowd count and food score.
3. Give each food pickup a Collider with Is Trigger enabled and attach FoodCollectible.cs. Assign its score and optional sound/effect.
4. Give each gate a Collider with Is Trigger enabled and attach FoodGate.cs. Select Add, Multiply, or Subtract and set its amount.
5. Ensure the runner that collects food and activates gates uses the Player tag.
6. Test the scene in Unity Editor before making an Android build.

These scripts provide the first gameplay foundation; they are not yet wired into the existing scenes or prefabs. Visual food models, character art, ASMR eating animations, level progression, and Android build configuration remain follow-up work.

## Original project assets

The fork retains the original project's assets and MIT license. Check individual third-party asset terms before redistribution.
