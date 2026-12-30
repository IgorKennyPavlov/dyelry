# Implementation plan

## Storage and startup

1. Write tests for the [new layout](../README.md#file-layout) first. Define versioned schemas for the index, profile preferences and shared settings. Validate UUIDs before constructing paths and use fixed collection filenames. Read profiles from the index. Keep unregistered directories and temporary writes out of the picker.
2. Replace name-based [keys](../../../../../src/store/keys.ts), the shared target index and old cache relocation in [startup](../../../../../src/shared/hooks/use-hydrated.ts). Remove the old internal storage paths and their upgrade logic. Keep the [workout decoder](../../../../../src/store/workout-json.ts) for explicitly selected backup files, including supported older versions.
3. Reuse the [staging helpers](../../../../../src/store/staged-file.ts) for the new paths. Recover interrupted writes before loading the affected files. Preserve rollback for [profile deletion and paired load conversions](../../../../../src/store/store-files.ts). Distinguish first use from corruption. Preserve damaged files for [raw recovery](../../2026-12-30-recover-unreadable-workout-files/README.md).
4. Carry the ID through [profile state](../../../../../src/store/users-store.ts), [workout stores](../../../../../src/store/create-workout-store.ts), [paired load conversions](../../../../../src/store/convert-loads.ts), [target edits](../../../../../src/app/progress/muscles/muscle-detail/target-editor/target-editor.tsx), deletion and [current ImpEx actions](../../../../../src/app/impex/backup-section.tsx). Keep the existing backup format and show display names in confirmations.

## App settings

1. Load one validated snapshot of `dyelry/settings.json` before [appearance](../../../../../src/shared/appearance/appearance-preference.ts), [language](../../../../../src/shared/i18n/i18n.ts) or [prefill](../../../../../src/app/settings/prefill-preference.ts) initializes. These readers currently start at module load. Keep them independent of sign-in.
2. Save each change against the latest snapshot. Preserve the other choices, including explicit `false` for prefill. Keep the last saved value on write failure and allow retry.
3. Remove `@react-native-async-storage/async-storage` from the manifest, lockfile and runtime. Verify the native dependency list in a fresh build. Skip all reads of the old settings.

## Verification

- Adapt the [storage tests](../../../../../tests/integration/workout-migration.test.ts) to the new paths. Retain old backup import cases. Test fresh and signed-out starts, settings saves, interrupted writes, index corruption, paired conversions and a pending import during deletion and recreation.
- Update the [Android fixtures](../../../../../tests/e2e/fixtures.ts) and [device setup and readback](../../../../../tests/e2e/device.ts) to use a fixed synthetic UUID and the new files. Keep one isolated check with old files present. Confirm startup ignores them and leaves their bytes unchanged.
- Create "Alex B" and "Alex_B" with different workouts and targets. Edit and delete one, restart and verify the other. Check settings from both entry points, the current backup round trip and a second launch with the new layout. Run the [shared PR checks](../../../README.md#profile-storage-and-impex).

[Story](../README.md)
