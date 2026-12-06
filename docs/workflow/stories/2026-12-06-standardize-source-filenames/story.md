# Standardize regular source filenames

Status: Story

## User Value

Files are easier to find when ordinary source modules use one naming convention.

## Context

Five files under `src/global/hooks/` are named like their exported hook functions. Other source modules generally already use kebab-case.

## Goal

Bring the existing hook filenames into line with the regular source-file convention.

## Scope

- Rename `useAllSessionData.ts`, `useSwipe.ts`, `useKeyboard.ts`, `useHydrated.ts` and `useSelectedWeek.ts` to kebab-case.
- Update direct imports and existing re-exports that refer to those paths. Keep the camelCase hook symbols and Expo Router route paths.

## Constraints and Acceptance Direction

- The five filenames and all module references use the new paths.
- `bun run check` passes and the Android app still opens the session list and user-switching flows.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
