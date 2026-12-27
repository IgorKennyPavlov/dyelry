# Mirror app source in unit tests

## Implementation

1. Inventory the test cases present at implementation time. Move single-owner suites to matching paths, including `tests/unit/global/attempt.test.ts` and `tests/unit/features/profiles/profile-name.test.ts`. Split copy, interval, schema and aggregation cases by the public behavior under test. Keep scenarios that depend on shared file or store mocks together. Check that mock lifetimes do not make results depend on suite order.
2. Cover the decision in the [Session editor](../../../../../src/features/workouts/session-editor.tsx) and the return from the Template copy flow. Use production code and a small navigation state fixture. Exercise the installed router reducer or an equivalent integration check for nested tab selection. Checking only the name of the outer tab would miss the original failure. Keep copy data checks, such as fresh IDs and planned values, separate from route assertions.
3. Document the convention and targeted Bun commands in the [development workflow](../../../../../README.md#development-workflow). Update references to moved tests. Reuse the [existing nested check scope](../../../specs/2026-12-06-check-tooling-and-tests.md) and [tooling type checks](../../../../../tsconfig.tooling.json).

## Verification

- Compare collected cases before and after the move. Run changed suites individually and in the full suite. Run `bun run check`, `bun test`, `git diff --check` and check local Markdown links. Verify that a failure in a nested test is discovered from the root.
- Reproduce the copy failure against the old navigation decision in isolation. Check that a failed write leaves the current screen and draft intact.
- On the Fold7 emulator, select Library > Exercises, edit a Session, then copy it to Templates. Verify the Templates list is selected. Copy a Template to Sessions and check the original Session draft is still available. Repeat from a fresh launch with Library unopened.

[Story](../README.md)
