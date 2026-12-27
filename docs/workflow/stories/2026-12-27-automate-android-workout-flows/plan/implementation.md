# Automate Android workout flows on the Fold7 emulator

## Implementation

1. Start from [the current navigation contract](../../../specs/2026-12-27-organize-training-tabs.md) and [draft behavior](../../../specs/2026-12-07-make-back-navigation-predictable.md). Choose a local driver that can inspect Android accessibility state and control the app offline. Prove the copy case first. Keep the driver replaceable and document prerequisites, the test build, and how to run one flow or all flows.
2. Check the emulator serial, virtual device identity and isolated application ID before setup. Start from disposable storage and a deterministic profile with a named Session, an exercise and more than ten distinct Templates. Fix locale, clock inputs where needed, appearance, font scale and window size. Reset owned state between runs. Use real navigation and stores. Keep fixture installation out of production.
3. Locate controls by role, state and name or by stable identifiers when repeated labels require disambiguation. Use bounded waits for the correct screen, selected list, saved row or dialog. Avoid pixel coordinates, arbitrary delays, real training data and network services. Use an independent expected result.
4. Verify both copy directions and retained draft text. Cancel a deletion and check the original row after relaunch. Search the full Library, open a result and return with Android Back. Use a narrow window and the Fold7 cover. Keep later flows small enough to rerun separately.
5. Keep device scenarios outside Bun's default test discovery. Include authored runner code in appropriate static checks. Document how to inspect a failure, capture synthetic evidence and dispose of the test environment even after interruption.

## Verification

- Run the local checks and the full device suite twice from clean state. Compare results on both widths. Run at least one scenario by itself. Check that a missing or wrong target leaves devices untouched.
- Prove the copy scenario catches the earlier wrong-list behavior in an isolated build. Verify the failure report identifies the wrong selected list and preserves the screenshot and hierarchy. Rerun on the fixed revision.
- Run `bun test` and `bun run check` with no emulator available. Check Git status for generated files and run `git diff --check`.

[Story](../README.md)
