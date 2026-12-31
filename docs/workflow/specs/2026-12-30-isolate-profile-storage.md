# Isolate profile storage by UUID

The [profile picker](../../../src/app/profiles/profile-picker-screen.tsx) shows display names. Creating a profile generates a local UUID v4. Names must be nonempty and unique after trimming. Spaces and underscores are distinct. Reusing a deleted name creates a new ID.

## File layout

Under `Paths.document` the [storage adapter](../../../src/store/store-files.ts) accepts only the index, shared settings and fixed [collection filenames](../../../src/store/keys.ts) beneath a validated UUID.

```text
dyelry/
  settings.json
  profiles/
    index.json
    <uuid>/
      sessions.json
      templates.json
      exercise-data.json
      programs.json
      preferences.json
```

- The [version 1 index](../../../src/store/users-json.ts) stores `profiles` as a list of `{id, name}` and `activeId` as a registered ID or `null`. Duplicate names or IDs, a malformed index and dangling active IDs block access until retry. No folder scan populates the picker.
- The [profile store](../../../src/store/users-store.ts) saves version 1 preferences separately. `weeklyTargets` uses stable muscle IDs and optional pairs for Sets, Volume and Tension in seconds. Missing preferences mean no targets. A failed read blocks target editing. A save checks both the owner ID and the original target snapshot.
- [Workout stores](../../../src/store/create-workout-store.ts) bind live data and writes to a profile ID. A profile switch invalidates stale writes. [Workout JSON](../../../src/store/workout-json.ts) retains its version 3 envelope. The [portable backup](2026-12-28-back-up-profile-preferences.md) reader uses the same version 3 validation. Loading an incompatible file leaves its original bytes in place and blocks ordinary saves.
- [Shared settings](../../../src/store/app-settings.ts) store `version: 1`, `appearance`, `language`, `prefillNewSets` and optional `confirmStop` and `audibleCues`. Stop confirmation defaults on and audible cues default off. Startup defaults to System, the supported device locale or English, and enabled prefill. Settings work while signed out. Saves update the latest snapshot and publish after writing. A damaged settings file triggers a warning and blocks ordinary saves until readable.

## First launch and recovery

This is a deliberate storage break. [Startup](../../../src/shared/hooks/use-hydrated.ts) ignores the old user index, name-based workout files, cache stores and AsyncStorage. The dependency is removed. Closed testers start fresh. Existing internal files are left alone. The [personal restore](../README.md#one-time-personal-restore) is a separate manual step.

The current file wins even if damaged. A sole `.previous` file is authoritative when the current file is absent. A `.pending` file is never a source. Single writes stage and verify text before moving the original aside and installing the replacement.

Profile deletion and [paired load conversion](../../../src/store/convert-loads.ts) prepare all files before publishing a journal. Removing `transaction.json` commits the batch. An interruption while the journal exists restores previous bytes and removes newly created files before the next read. Each restored original consumes its own previous file, so interrupted rollback can retry. Deletion removes only the selected ID's profile files and index entry.

## Verification

[Integration tests](../../../tests/integration/workout-migration.test.ts) cover damaged indexes, independent preferences, failed saves, rollback, rejection of old backup formats and deletion during import. The generated Android autolinking list excludes AsyncStorage. The [Fold7 runner](../../../tests/e2e/flows.ts) starts the profiles case with legacy files, checks their bytes, changes prefill while signed out, creates "Alex B" and "Alex_B", opens distinct Sessions, deletes one profile and checks the survivor after restart.

The standalone QA release from `6808dea` passed all 10 cases at both 411 dp dark and 320 dp light with larger text on a disposable API 36 Fold7. The narrow profile case passed after the runner learned to scroll past the system navigation bar. Manual Android checks imported a supported Sessions file, confirmed the destination, reopened the Session after a cold start and opened system sharing. The local check, 276 Bun tests, whitespace and link checks passed. iOS was not run.

[Workflow](../README.md#profile-storage-and-impex)
