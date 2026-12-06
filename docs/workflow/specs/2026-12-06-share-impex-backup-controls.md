# Share ImpEx backup controls

ImpEx renders Sessions, Templates, and Exercise Data through one feature-owned section. Each section uses the same Clear, Export, Import order, button styling, and spacing between collections. The screen supplies the translated button labels and binds each operation to its collection and profile. [ImpEx screen](../../../src/features/impex/impex.tsx) [Shared section](../../../src/features/impex/backup-section.tsx)

## Backup actions

- **Clear** opens a localized confirmation. Confirming clears the collection only if the profile captured for the prompt is still active. Canceling or dismissing the prompt leaves the collection intact. [Clear confirmation](../../../src/features/impex/backup-section.tsx)
- **Export** immediately opens the native share chooser with the collection’s backup for the captured profile, or the default collection when no profile is selected. [File operations](../../../src/store/persistent-store/file-system.ts) [Profile routing](../../../src/store/persistent-store/create-workout-store.ts)
- **Import** captures the destination when tapped and opens the native document picker. After a valid selection, it asks the user to confirm the displayed filename, localized collection, and captured profile before replacing the saved data. [Import confirmation and profile handling](2026-12-06-confirm-selected-backup.md)

## Verification

These checks were recorded for the shared-controls refactor, when Import prompted before opening the picker. [Verification of the current import flow](2026-12-06-confirm-selected-backup.md#verification)

- `bun run check`, all 93 tests in `bun test`, and `git diff --check` passed. The component comparison matched the baseline’s nine labels, colors, action bindings, and dialog settings. Each captured Clear callback suppressed the action after a profile switch and dispatched it with the original profile active.
- On a disposable Android API 36 Fold7, the standalone Expo SDK 58 APK matched the baseline’s nine button bounds and rendered the control area pixel for pixel. All three exports opened the native chooser and delivered the expected filenames and exact stored bytes to a local share receiver.
- For each collection, confirming Clear emptied only the selected collection, and importing a valid backup through Android Documents restored only that collection. Canceling Clear, canceling Import before opening the picker, and backing out of the picker preserved both synthetic profiles byte for byte. Selecting a Templates backup for Sessions produced a validation error and preserved both profiles.
- The standalone APK completed the picker reads that earlier Expo Go 58.0.6 checks could not complete because of a file-system read error. [Earlier Expo Go picker verification](2026-12-06-share-session-and-template-store-actions.md#verification)
