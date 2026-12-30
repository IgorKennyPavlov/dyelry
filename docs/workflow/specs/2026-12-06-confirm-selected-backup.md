# Confirm the selected backup before replacing data

The [system picker](../../../src/store/file-system.ts) captures the active UUID before selecting the document. [Preview and confirmation](../../../src/app/impex/backup-selection.tsx) use the same validated snapshot. The user can choose readable collections and cancel before any write. A changed destination blocks replacement. [Selective backup and restore](2026-12-28-back-up-profile-preferences.md) defines the supported formats and transaction.

## Historical verification

- `bun run check`, all 99 Bun tests, and `git diff --check` passed. The store tests cover pending profile switches, deletion and recreation, a source edit after validation, and recovery when installing a confirmed backup fails. Independent review also checked the three collection bindings and repeated the full local checks. [Store tests](../../../tests/integration/workout-migration.test.ts)
- The signed standalone Expo SDK 58 APK opened Android Documents first on a disposable Android API 36 Fold7. Both prompts showed the exact filename `Session backup 100% & progress.json`, the localized collection, and `TestAlpha`. Back from the picker, prompt Cancel, hardware Back, and an outside tap preserved both synthetic profiles and the source files byte for byte.
- Wrong-collection, malformed, and unsupported-version files showed an error before confirmation. A confirmed version 1 import replaced only TestAlpha’s Sessions. A version 0 import migrated and replaced only TestAlpha’s Templates. A permissions failure reported an import error and preserved the files. After restoring permissions, retry replaced only TestAlpha’s Exercise Data. The inactive profile and the source files retained their original bytes.
- Canceling Clear preserved the stored bytes. Export delivered `sessions-TestAlpha.json` and its exact stored bytes to the local Android share receiver.
