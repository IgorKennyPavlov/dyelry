# Upgrade Expo and its native dependency set

Status: Story

## User Value

Keep DYELry on a supported native stack and improve builds and navigation while preserving workout data and device layout.

## Context

Expo SDK 58 advances React Native from 0.81 to 0.88 and React from 19.1 to 19.3. Intermediate SDKs change native toolchains, routing, and File System method behavior.

## Scope

- Plan sequential SDK steps from 54 to the approved destination. Align React, React Native, React types, Expo modules, navigation, and native libraries with each SDK’s map.
- Review the custom nested header, module initialization, file writes and moves, and the cache-to-documents and workout-format upgrade paths.

## Constraints and Acceptance Direction

- Compatible package checks pass at each step. Android and iOS builds meet the agreed support floors, and an upgrade of seeded data passes on Android. The final lockfile audit records any remaining findings.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
