# Recover unreadable profile files

A failed load or [Export](../../../src/app/impex/backup-selection.tsx) offers [recovery](../../../src/shared/components/recovery-dialog.tsx) for unreadable Sessions, Templates, Exercise Data, Programs and profile preferences. The dialog identifies the active profile and lists each failed collection separately. Cancel leaves it untouched. Retry checks storage again. Healthy files have no recovery controls.

## Source and sharing

[Recovery](../../../src/store/recovery.ts) captures the UUID, collection, committed source and original bytes at validation failure. [File selection](../../../src/store/store-files.ts) gives the current file precedence even if an older file is valid. Only a sole committed `.previous` source can be shared as a previous version. A pending write, shared settings, profile index, unregistered directory or old name-based file cannot be selected.

"Save original file" rechecks ownership, the transaction marker, file choice and exact bytes. If the source has changed, disappeared or cannot be read, the action reports failure. It never synthesizes an empty collection. A verified copy goes to the native share sheet. [Temporary sharing](../../../src/store/file-system.ts) removes its private cache directory when the share operation finishes or fails.

## Import a repaired copy

Keep the original intact. Repair a copy outside DYELry and validate it against the current collection schema. For an older workout file, convert the data to version 3 before importing. Changing the version number alone cannot fix incompatible fields.

Place the whole repaired file object under the matching key in `collections`, as in the [portable backup example](2026-12-28-back-up-profile-preferences.md#portable-file). Omit other keys to leave those collections untouched. Import rejects standalone files and checks each collection before offering replacement.

## Verification

[Integration tests](../../../tests/integration/workout-migration.test.ts) cover all four collections, invalid targets, unsupported versions, malformed JSON, pending and previous files, changed contents, interrupted transactions, failed copies and stale owners. The [Fold7 flow](../../../tests/e2e/flows.ts) exercises a malformed set side and invalid targets together. It compares the shared Sessions bytes, checks the preferences copy and verifies that direct import of a raw file fails without changing the original on restart. It then repairs the copies externally, imports both in one portable backup and verifies both after another restart.

The recovery flow passed at both widths on `dd6f989`. Its app and test files match `bbc2651` after restacking. Local checks and 284 Bun tests passed.

The earlier Android QA build used `7f3ac10`. All 12 cases passed at 411 dp dark and 320 dp light with larger text on disposable API 36 Fold7 emulators. A temporary local Android receiver read both originals through the share sheet. Each matched the committed source byte for byte. The share cache was empty after returning from each action. The receiver also read a five-collection portable backup that restored under a different UUID on a second emulator.

Local checks, 287 Bun tests, Markdown links and whitespace checks passed. iOS was not run.

[Workflow](../README.md#profile-storage-and-impex)
