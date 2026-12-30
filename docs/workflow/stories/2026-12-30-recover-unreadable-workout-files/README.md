# Export a raw copy of unreadable workout data

When DYELry cannot open my workout history, I want to save the original file so I can inspect or repair it on another device before resetting the app.

Implement recovery separately after [UUID profile storage](../../specs/2026-12-30-isolate-profile-storage.md) and the [ImpEx redesign](../../specs/2026-12-28-back-up-profile-preferences.md).

## Why this matters

An older Sessions file contained an empty string for a set's side. Loading and exporting both failed validation even though the original bytes could still be read from storage.

## Recovery controls

Cover Sessions, Templates, Exercise Data and Profile preferences, including weekly targets. Each has its own file in the profile's UUID directory. Appearance, language and prefill remain available through regular backup and restore. Revisit raw recovery for app settings if their scope grows.

Offer "Save original file" when a saved collection fails validation during [workout loading](../../../../src/shared/hooks/use-hydrated.ts) or Export. Keep Cancel and Retry available. If several files failed, let the user choose the affected collection. Identify the profile and collection and explain that the file may need repair before import. Show no recovery controls during normal use.

## Acceptance

- Share a copy only on explicit request. Preserve the exact bytes of the file that failed validation.
- If the current file fails validation, never substitute an older copy. Only offer a previous file when it is the sole committed copy and the loader failed on that file. Identify it clearly. Never offer an unfinished `.pending` write.
- Copy the file without decoding, rewriting, clearing or creating replacement data. Cancellation or a failed copy leaves the original intact.
- If the original is missing or cannot be read, report that outcome. Never substitute an empty collection.
- Limit recovery to the affected profile's four files. Exclude other profiles, the shared index, app settings and all old storage paths. Any future import still goes through normal validation and confirmation.

This covers files already on the device. Selecting valid collections from a partially damaged backup belongs to regular Import. Automatic repair and relaxed import validation are outside this story.

[Implementation plan](plan/implementation.md) | [Workflow](../../README.md#profile-storage-and-impex)
