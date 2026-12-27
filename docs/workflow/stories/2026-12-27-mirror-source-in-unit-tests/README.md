# Mirror app source in unit tests

I want to find the tests for a piece of DYELry by following its source path. A regression that we caught on a phone should have a repeatable local check whenever its cause can be exercised in code.

## Direction

- Keep Bun and the root `tests/` directory. Mirror the path below `src/` inside `tests/unit/` for unit tests. For example, `src/features/profiles/profile-name.ts` maps to `tests/unit/features/profiles/profile-name.test.ts`.
- Test observable behavior using synthetic data. Cover fixes and important decisions in new or changed code. Create a test file when there is behavior to check. Keep tests out of the Expo route tree.
- Reserve `tests/e2e/` for [Android workflows](../2026-12-27-automate-android-workout-flows/README.md). Keep integration scenarios that span several owners together under `tests/integration/`. Keep ESLint rule tests alongside the rules. Preserve existing coverage, including storage recovery and profile isolation.
- Start with copying a Session to Templates when Library already shows Exercises. The copy used to succeed while the wrong list stayed visible. Test the decision that selects the destination after a successful write, including when the nested Library navigator is already mounted.

## Acceptance direction

- A contributor can locate the relevant suite from a module path, run it alone, and run all suites from the root with `bun test`. Type checks, lint and formatting cover nested tests.
- The copy regression fails with the former behavior and passes with the fix. Cover first entry, an existing Exercises stack, the reverse copy, and a failed write. Keep the source draft and destination stack intact.
- A passing unit test does not replace Android verification of native navigation, focus or touch behavior. Preserve a short Fold7 reproduction for the copy case.

[Implementation plan](plan/implementation.md) | [Workflow](../../README.md#active-stories)
