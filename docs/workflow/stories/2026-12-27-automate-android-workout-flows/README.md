# Automate Android workout flows on the Fold7 emulator

I want to rerun the parts of phone verification that have an unambiguous result. When a tap opens the wrong list, a draft disappears or a guard fails, the check should show exactly where the flow diverged.

## Direction

- Keep device flows, synthetic fixtures and the local runner under `tests/e2e/`. Keep [unit tests](../../tasks/2026-12-27-mirror-source-in-unit-tests.md) fast. `bun test` and `bun run check` work without a device. Provide a separate documented command for Android.
- Target an explicitly selected disposable Fold7 emulator and an isolated test build from the revision under review. Never select a physical phone, reuse personal data, or change another emulator's state.
- Start with the [Library copy regression](../../specs/2026-12-27-organize-training-tabs.md). Open Exercises, switch to a Session editor, enter a draft and copy the saved Session to Templates. Assert that Templates is selected and the copy exists exactly once. Create a Session from that Template, verify the saved result and check that returning preserves the draft.
- Also exercise Android Back, a canceled destructive action and a list match beyond the first ten items. Use stable accessible controls or test IDs and wait for observable state. Keep visual judgment, touch comfort and screen reader audio in manual review.

## Acceptance direction

- One command runs the scenarios individually or together from a known state. Two consecutive runs give the same results without manual setup between runs.
- A wrong selection fails even when the write succeeds. Failure identifies the scenario, step, expected and actual state, build revision and emulator configuration. Keep screenshots, view hierarchy and relevant logs local and out of Git.
- With no suitable emulator, an ambiguous destination or an unexpected app identity, the command stops before changing device data. Cleanup affects only test resources.

[Implementation plan](plan/implementation.md) | [Workflow](../../README.md#active-stories)
