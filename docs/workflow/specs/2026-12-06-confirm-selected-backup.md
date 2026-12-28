# Confirm the selected backup before replacing data

ImpEx captures the destination collection and profile when the user taps Import, then opens the native document picker. After a valid selection, it displays a replacement confirmation with the picker's exact display filename, the localized collection name, and the captured profile. The prompt is available in English and Russian. [ImpEx screen](../../../src/features/impex/impex.tsx) [Backup section](../../../src/features/impex/backup-section.tsx) [English strings](../../../src/global/i18n/en-US.json) [Russian strings](../../../src/global/i18n/ru-RU.json)

## Import contract

- The loader decodes and validates the backup before showing the prompt. Supported older versions migrate to [version 3](2026-12-28-track-bodyweight-loads.md). Unreadable, invalid, mismatched, or unsupported backups report an import error before confirmation. [Backup loader](../../../src/store/persistent-store/file-system.ts) [Workout file version 2](2026-12-07-track-tension-time.md#workout-file-version-2)
- Canceling the picker, choosing Cancel, or dismissing the prompt preserves the stored collection and source file. Confirming uses the decoded contents from that attempt, even if the selected file changes while the prompt is open. Import leaves the source file intact. [Backup loader](../../../src/store/persistent-store/file-system.ts)
- A profile switch during the picker or confirmation keeps the original destination. The store publishes the replacement to live state only if the captured profile is active. Deleting the captured profile while the import is pending prevents the write, even if the same name is recreated. [Workout store](../../../src/store/persistent-store/create-workout-store.ts)
- A failed replacement reports an import error and uses the established file recovery path. [Persistent storage](2026-12-06-move-workout-data-to-documents.md)

## Verification

- `bun run check`, all 99 Bun tests, and `git diff --check` passed. The store tests cover pending profile switches, deletion and recreation, a source edit after validation, and recovery when installing a confirmed backup fails. Independent review also checked the three collection bindings and repeated the full local checks. [Store tests](../../../tests/integration/workout-migration.test.ts)
- The signed standalone Expo SDK 58 APK opened Android Documents first on a disposable Android API 36 Fold7. Both prompts showed the exact filename `Session backup 100% & progress.json`, the localized collection, and `TestAlpha`. Back from the picker, prompt Cancel, hardware Back, and an outside tap preserved both synthetic profiles and the source files byte for byte.
- Wrong-collection, malformed, and unsupported-version files showed an error before confirmation. A confirmed version 1 import replaced only TestAlpha’s Sessions. A version 0 import migrated and replaced only TestAlpha’s Templates. A permissions failure reported an import error and preserved the files. After restoring permissions, retry replaced only TestAlpha’s Exercise Data. The inactive profile and the source files retained their original bytes.
- Canceling Clear preserved the stored bytes. Export delivered `sessions-TestAlpha.json` and its exact stored bytes to the local Android share receiver.
