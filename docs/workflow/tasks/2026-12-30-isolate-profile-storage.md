# Isolate profile storage by UUID

When I create a profile, I want its workouts and weekly targets to belong to that profile even if another name looks similar or I reuse a name after deletion.

The old storage layout turns spaces into underscores. "Alex B" and "Alex_B" can therefore share the same three workout files. The new layout keeps each profile's data together under a stable ID.

## Identity and storage

Give each profile an immutable, locally generated UUID. Keep the current display name rules, including spaces and underscores. Use the UUID to select, load, save and delete a profile and to identify the destination of pending work. Display names stay out of internal paths.

### File layout

Store the following files in the app's documents directory.

```text
dyelry/
  settings.json
  profiles/
    index.json
    <uuid>/
      sessions.json
      templates.json
      exercise-data.json
      preferences.json
```

The versioned `profiles/index.json` lists profile IDs, display names and the active ID, which can be absent when signed out. Each UUID directory owns its three workout files and a `preferences.json` containing only that profile's [weekly targets](../specs/2026-12-27-edit-weekly-muscle-targets.md).

The versioned `settings.json` holds app-wide appearance, language and new set prefill. These settings work while signed out and survive profile changes and deletion. Remove AsyncStorage in this PR.

## First launch

Closed testing starts fresh. When only the old layout is present, open the empty profile picker. Default to System appearance, the supported device language or English, and prefill enabled. Leave the old index, workout files, cache and AsyncStorage values untouched. No discovery, conversion, fallback or cleanup of old internal data runs in the app.

Keep explicit import of supported single-collection backups. The [one-time personal restore](../README.md#one-time-personal-restore) is handled externally.

## Acceptance

- A fresh install and an update from the old layout start in the same state. Subsequent launches retain the new profiles, active or signed-out state, workouts, targets and settings.
- "Alex B" and "Alex_B" can independently record, export, import, clear and delete data. Changing one profile's targets leaves the other profile and the index unchanged.
- Deleting and recreating a display name gives it a new UUID. Pending operations for the deleted ID cannot affect the replacement. Switching profiles cannot redirect a pending import.
- Preserve committed data across failed writes, interrupted deletion and paired bodyweight conversions. Report unreadable files in the new layout and preserve their bytes. Never silently reset an unreadable index, setting or collection.
- Existing ImpEx controls work with the new paths until the [ImpEx redesign](../stories/2026-12-28-back-up-profile-preferences/README.md). Adding a rename control is outside this story.

## Implementation plan

## Storage and startup

1. Write tests for the [new layout](#file-layout) first. Define versioned schemas for the index, profile preferences and shared settings. Validate UUIDs before constructing paths and use fixed collection filenames. Read profiles from the index. Keep unregistered directories and temporary writes out of the picker.
2. Replace name-based [keys](../../../src/store/keys.ts), the shared target index and old cache relocation in [startup](../../../src/shared/hooks/use-hydrated.ts). Remove the old internal storage paths and their upgrade logic. Keep the [workout decoder](../../../src/store/workout-json.ts) for explicitly selected backup files, including supported older versions.
3. Reuse the [staging helpers](../../../src/store/staged-file.ts) for the new paths. Recover interrupted writes before loading the affected files. Preserve rollback for [profile deletion and paired load conversions](../../../src/store/store-files.ts). Distinguish first use from corruption. Preserve damaged files for [raw recovery](../stories/2026-12-30-recover-unreadable-workout-files/README.md).
4. Carry the ID through [profile state](../../../src/store/users-store.ts), [workout stores](../../../src/store/create-workout-store.ts), [paired load conversions](../../../src/store/convert-loads.ts), [target edits](../../../src/app/progress/muscles/muscle-detail/target-editor/target-editor.tsx), deletion and [current ImpEx actions](../../../src/app/impex/backup-section.tsx). Keep the existing backup format and show display names in confirmations.

## App settings

1. Load one validated snapshot of `dyelry/settings.json` before [appearance](../../../src/shared/appearance/appearance-preference.ts), [language](../../../src/shared/i18n/i18n.ts) or [prefill](../../../src/app/settings/prefill-preference.ts) initializes. These readers currently start at module load. Keep them independent of sign-in.
2. Save each change against the latest snapshot. Preserve the other choices, including explicit `false` for prefill. Keep the last saved value on write failure and allow retry.
3. Remove `@react-native-async-storage/async-storage` from the manifest, lockfile and runtime. Verify the native dependency list in a fresh build. Skip all reads of the old settings.

## Verification

- Adapt the [storage tests](../../../tests/integration/workout-migration.test.ts) to the new paths. Retain old backup import cases. Test fresh and signed-out starts, settings saves, interrupted writes, index corruption, paired conversions and a pending import during deletion and recreation.
- Update the [Android fixtures](../../../tests/e2e/fixtures.ts) and [device setup and readback](../../../tests/e2e/device.ts) to use a fixed synthetic UUID and the new files. Keep one isolated check with old files present. Confirm startup ignores them and leaves their bytes unchanged.
- Create "Alex B" and "Alex_B" with different workouts and targets. Edit and delete one, restart and verify the other. Check settings from both entry points, the current backup round trip and a second launch with the new layout. Run the [shared PR checks](../README.md#profile-storage-and-impex).

[Workflow](../README.md#profile-storage-and-impex)
