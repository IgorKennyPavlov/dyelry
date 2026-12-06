# Standardize regular source filenames

Regular source filenames use kebab-case. The five shared hook modules are `use-all-session-data.ts`, `use-hydrated.ts`, `use-keyboard.ts`, `use-selected-week.ts`, and `use-swipe.ts`. Their exported hook names stay in camelCase. [Contributor conventions](../../../AGENTS.md) [Shared hooks](../../../src/global/hooks)

Direct imports and barrel re-exports use the kebab-case module paths. Files under `src/app/` follow Expo Router conventions for layouts, route groups, and dynamic segments. [Exercise data](../../../src/components/exercise-data/exercise-data.tsx) [Exercise editor](../../../src/components/session/exercise/exercise-editor.tsx) [Hook re-exports](../../../src/global/hooks/index.ts) [App routes](../../../src/app)

## Verification

- `bun run check` passed. Review confirmed five byte-identical hook moves, no stale module paths, and byte-identical Expo Router files. [Local checks](2026-12-06-unify-local-checks.md)
- Metro served the Android bundle from the feature worktree. Its source map contained all five renamed modules.
- Expo Go on `emulator-5554` opened the session list. Switching to another existing profile opened its session list. The original active profile was restored and its session list reopened. Device data was preserved.
