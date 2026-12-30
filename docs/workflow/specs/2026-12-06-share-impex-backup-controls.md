# Share ImpEx backup controls

[Selective backup and restore](2026-12-28-back-up-profile-preferences.md) replaces the original per-collection screen. The [shared row](../../../src/app/impex/collection-row.tsx) displays the collection state in Export and Import. [Manage data](../../../src/app/settings/manage-data-screen.tsx) owns the destructive actions.

## Historical verification

These checks were recorded for the shared-controls refactor, when Import prompted before opening the picker. [Verification of selective import](2026-12-28-back-up-profile-preferences.md#verification)

- `bun run check`, all 93 tests in `bun test`, and `git diff --check` passed. The component comparison matched the baseline’s nine labels, colors, action bindings, and dialog settings. Each captured Clear callback suppressed the action after a profile switch and dispatched it with the original profile active.
- On a disposable Android API 36 Fold7, the standalone Expo SDK 58 APK matched the baseline’s nine button bounds and rendered the control area pixel for pixel. All three exports opened the native chooser and delivered the expected filenames and exact stored bytes to a local share receiver.
- For each collection, confirming Clear emptied only the selected collection, and importing a valid backup through Android Documents restored only that collection. Canceling Clear, canceling Import before opening the picker, and backing out of the picker preserved both synthetic profiles byte for byte. Selecting a Templates backup for Sessions produced a validation error and preserved both profiles.
- The standalone APK completed the picker reads that earlier Expo Go 58.0.6 checks could not complete because of a file-system read error. [Earlier Expo Go picker verification](2026-12-06-share-session-and-template-store-actions.md#verification)
