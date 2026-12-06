# Patch Zod and Babel security advisories

Status: Story

## User Value

Reduce exposure while preserving the current Expo and React Native compiler stack.

## Context

The dependency audit flagged Zod’s collection validation and Babel’s handling of source maps. Patched releases are available on both current major versions.

## Scope

- Upgrade Zod `4.3.6` to `4.6.7` and Babel `7.29.0` to `7.29.13` or later eligible patches on the same release lines.
- Review the lockfile for additional copies of the two packages and the Babel 7 helper graph.

## Constraints and Acceptance Direction

- The locked graph clears the two audited findings after the update. Workout forms, backup validation, and Android bundling pass.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
