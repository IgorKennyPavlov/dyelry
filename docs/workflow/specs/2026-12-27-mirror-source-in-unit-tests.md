# Mirror app source in unit tests

Place a single-owner Bun suite under `tests/unit/` at the matching path below `src/`. Keep cross-feature checks and shared store mocks in `tests/integration/`, ESLint rule tests beside their rules and device flows in [tests/e2e](2026-12-27-automate-android-workout-flows.md). The [development commands](../../../README.md#development-workflow) cover focused runs and the full suite.

## Copy navigation

[Copy navigation](../../../src/features/workouts/copy-navigation.ts) selects the destination after a successful write. The [tests](../../../tests/unit/features/workouts/copy-navigation.test.ts) exercise the nested navigator, including Library already on Exercises. Opening the outer Library tab alone would leave the wrong list selected. [Copy data](../../../tests/unit/features/workouts/copy-to-template.test.ts) has its own assertions.

## Verification

The nested navigation regression failed with the old action and passed after restoring the fix. The focused suite and full Bun run passed. Native checks cover the selection and the draft left behind.
