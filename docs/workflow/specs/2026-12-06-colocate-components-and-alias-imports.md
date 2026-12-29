# Colocate components and shorten imports

## Component ownership

[Root Stack](../../../src/app/root-stack.tsx) selects the profile picker or [training tabs](../../../src/app/training-tabs.tsx). Each tab registers its screens in the same directory as the UI. For example, [Progress](../../../src/app/progress/progress-screen.tsx) renders [Muscle Overview](../../../src/app/progress/muscles/muscle-overview.tsx), which owns the [map and geometry](../../../src/app/progress/muscles/muscle-map/).

Feature-owned components and their private companions live under their closest shared owner in `src/app/`, with one component per module. The workout feature owns the components used by both session and template routes. Each list belongs to its own flow. The session flow owns the timer, and both set routes use the shared workout set editor. [Workout feature](../../../src/app/workouts) · [Session timer](../../../src/app/sessions/set-timer/set-timer-screen.tsx) · [Set editor](../../../src/app/workouts/set-editor/set-editor.tsx)

Reusable UI lives in `src/shared/components/`. The Session and Template Set editors use the shared form input. The workout and Exercise Data stacks use the shared Android screen header. [Form input](../../../src/shared/components/forms/input.tsx) · [Shared header](../../../src/app/components/nested-stack-header.tsx)

## Import paths

TypeScript maps `@/*` to `./src/*`, and Expo Metro uses that mapping. Use the alias between owners and whenever a path would begin with `../../`. Keep short relative paths within an owner and import values and types from their defining modules. The app content module explicitly imports the stylesheet and i18n initialization. [Contributor guidance](../../../AGENTS.md) · [TypeScript config](../../../tsconfig.json) · [App content](../../../src/app/app-content.tsx)

ESLint reports paths starting with `../../` as errors in `.js`, `.jsx`, `.ts`, and `.tsx` under `src/`. The rule covers static imports, including type and side-effect imports, literal `import()` and `require()`, and TypeScript import types and external import aliases. The enum and re-export bans also apply. [ESLint config](../../../eslint.config.ts) · [Rule implementation](../../../eslint-rules/no-chained-parent-imports.ts) · [Direct import spec](2026-12-06-prefer-direct-imports.md)

## Verification

- `bun run check` passed without warnings and all 89 Bun tests passed. Seventeen ESLint probes covered allowed alias and short relative imports, rejected chained paths across import forms and source locations, and checked the enum and re-export bans. Independent review confirmed the source moves, route stability, and lint behavior.
- Generated Expo Router declarations matched the baseline byte for byte. The Android Metro export passed with the TypeScript mapping. Comparing source imports against the baseline confirmed the same defining modules and initialization order.
- Expo Go 54.0.6 on Android API 36 ran in a disposable emulator user with synthetic workout data. The session timer advanced and opened the session set editor on confirmation. Both editors saved distinct weight and rep values, and reopening the template editor restored its values. The translated nested header rendered with its back button, and the timer rendered its NativeWind text color. The host had no available iOS simulator. [Android harness](2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness)
