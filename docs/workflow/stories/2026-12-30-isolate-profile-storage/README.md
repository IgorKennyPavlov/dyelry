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

The versioned `profiles/index.json` lists profile IDs, display names and the active ID, which can be absent when signed out. Each UUID directory owns its three workout files and a `preferences.json` containing only that profile's [weekly targets](../../specs/2026-12-27-edit-weekly-muscle-targets.md).

The versioned `settings.json` holds app-wide appearance, language and new set prefill. These settings work while signed out and survive profile changes and deletion. Remove AsyncStorage in this PR.

## First launch

Closed testing starts fresh. When only the old layout is present, open the empty profile picker. Default to System appearance, the supported device language or English, and prefill enabled. Leave the old index, workout files, cache and AsyncStorage values untouched. No discovery, conversion, fallback or cleanup of old internal data runs in the app.

Keep explicit import of supported single-collection backups. The [one-time personal restore](../../README.md#one-time-personal-restore) is handled externally.

## Acceptance

- A fresh install and an update from the old layout start in the same state. Subsequent launches retain the new profiles, active or signed-out state, workouts, targets and settings.
- "Alex B" and "Alex_B" can independently record, export, import, clear and delete data. Changing one profile's targets leaves the other profile and the index unchanged.
- Deleting and recreating a display name gives it a new UUID. Pending operations for the deleted ID cannot affect the replacement. Switching profiles cannot redirect a pending import.
- Preserve committed data across failed writes, interrupted deletion and paired bodyweight conversions. Report unreadable files in the new layout and preserve their bytes. Never silently reset an unreadable index, setting or collection.
- Existing ImpEx controls work with the new paths until the [ImpEx redesign](../2026-12-28-back-up-profile-preferences/README.md). Adding a rename control is outside this story.

[Implementation plan](plan/implementation.md) | [Workflow](../../README.md#profile-storage-and-impex)
