# Apply Expo SDK 54 maintenance patches

Status: Story

## User Value

Ship the native and routing fixes while preserving existing workouts and profiles.

## Context

The SDK 54 maintenance release adds Android File System security fixes and Router redirect and web sanitization fixes. The File System update also changes where Android Expo Go exposes cache and document files.

## Scope

- Align SDK 54 to Expo `54.0.38`, Constants `18.0.14`, Dev Client `6.0.21`, File System `19.0.24`, Linking `8.0.12`, Localization `17.0.9`, and Router `6.0.24`, subject to the latest eligible SDK 54 compatibility map.

## Constraints and Acceptance Direction

- A rebuilt Android app upgrades a seeded installation and retains data. Deep links, the locale picker, and profile switching work. The SDK compatibility check agrees with the exact pins.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
