# Mirror app source in unit tests

I want to find the tests for a piece of DYELry by following its source path. A regression that we caught on a phone should have a repeatable local check whenever its cause can be exercised in code.

## Direction

- Keep Bun and the root `tests/` directory. Mirror the path below `src/` inside `tests/unit/` for unit tests. For example, `src/features/profiles/profile-name.ts` maps to `tests/unit/features/profiles/profile-name.test.ts`.
- Test observable behavior using synthetic data. Cover fixes and important decisions in new or changed code. Create a test file when there is behavior to check. Keep tests out of the Expo route tree.
- Reserve `tests/e2e/` for [Android workflows](../stories/2026-12-27-automate-android-workout-flows/README.md). Keep integration scenarios that span several owners together under `tests/integration/`. Keep ESLint rule tests alongside the rules. Preserve existing coverage, including storage recovery and profile isolation.
- Start with copying a Session to Templates when Library already shows Exercises. The copy used to succeed while the wrong list stayed visible. Test the decision that selects the destination after a successful write, including when the nested Library navigator is already mounted.

## Acceptance direction

- A contributor can locate the relevant suite from a module path, run it alone, and run all suites from the root with `bun test`. Type checks, lint and formatting cover nested tests.
- The copy regression fails with the former behavior and passes with the fix. Cover first entry, an existing Exercises stack, the reverse copy, and a failed write. Keep the source draft and destination stack intact.
- A passing unit test does not replace Android verification of native navigation, focus or touch behavior. Preserve a short Fold7 reproduction for the copy case.

## Implementation

1. Inventory the test cases present at implementation time. Move single-owner suites to matching paths, including `tests/unit/global/attempt.test.ts` and `tests/unit/features/profiles/profile-name.test.ts`. Split copy, interval, schema and aggregation cases by the public behavior under test. Keep scenarios that depend on shared file or store mocks together. Check that mock lifetimes do not make results depend on suite order.
2. Cover the decision in the [Session editor](../../../src/features/workouts/session-editor.tsx) and the return from the Template copy flow. Use production code and a small navigation state fixture. Exercise the installed router reducer or an equivalent integration check for nested tab selection. Checking only the name of the outer tab would miss the original failure. Keep copy data checks, such as fresh IDs and planned values, separate from route assertions.
3. Document the convention and targeted Bun commands in the [development workflow](../../../README.md#development-workflow). Update references to moved tests. Reuse the [existing nested check scope](../specs/2026-12-06-check-tooling-and-tests.md) and [tooling type checks](../../../tsconfig.tooling.json).

## Verification

- Compare collected cases before and after the move. Run changed suites individually and in the full suite. Run `bun run check`, `bun test`, `git diff --check` and check local Markdown links. Verify that a failure in a nested test is discovered from the root.
- Reproduce the copy failure against the old navigation decision in isolation. Check that a failed write leaves the current screen and draft intact.
- On the Fold7 emulator, select Library > Exercises, edit a Session, then copy it to Templates. Verify the Templates list is selected. Copy a Template to Sessions and check the original Session draft is still available. Repeat from a fresh launch with Library unopened.
