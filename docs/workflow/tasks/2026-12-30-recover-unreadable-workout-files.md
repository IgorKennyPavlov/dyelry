# Export a raw copy of unreadable workout data

When DYELry cannot open my workout history, I want to save the original file so I can inspect or repair it on another device before resetting the app.

Implement recovery separately after [UUID profile storage](../specs/2026-12-30-isolate-profile-storage.md) and the [ImpEx redesign](../specs/2026-12-28-back-up-profile-preferences.md).

## Why this matters

An older Sessions file contained an empty string for a set's side. Loading and exporting both failed validation even though the original bytes could still be read from storage.

## Recovery controls

Cover Sessions, Templates, Exercise Data and Profile preferences, including weekly targets. Each has its own file in the profile's UUID directory. Appearance, language and prefill remain available through regular backup and restore. Revisit raw recovery for app settings if their scope grows.

Offer "Save original file" when a saved collection fails validation during [workout loading](../../../src/shared/hooks/use-hydrated.ts) or Export. Keep Cancel and Retry available. If several files failed, let the user choose the affected collection. Identify the profile and collection and explain that the file may need repair before import. Show no recovery controls during normal use.

## Acceptance

- Share a copy only on explicit request. Preserve the exact bytes of the file that failed validation.
- If the current file fails validation, never substitute an older copy. Only offer a previous file when it is the sole committed copy and the loader failed on that file. Identify it clearly. Never offer an unfinished `.pending` write.
- Copy the file without decoding, rewriting, clearing or creating replacement data. Cancellation or a failed copy leaves the original intact.
- If the original is missing or cannot be read, report that outcome. Never substitute an empty collection.
- Limit recovery to the affected profile's four files. Exclude other profiles, the shared index, app settings and all old storage paths. Any future import still goes through normal validation and confirmation.

This covers files already on the device. Selecting valid collections from a partially damaged backup belongs to regular Import. Automatic repair and relaxed import validation are outside this story.

## Implementation plan

1. After the general ImpEx work, reproduce load and export failures with a synthetic Sessions file containing an empty side value. Cover all four profile files, including invalid weekly targets in `preferences.json`. Keep app-wide settings out of the recovery actions.
2. Capture the profile UUID, collection and failing file at the point of failure. Recheck that the source is still the same committed file in that profile's directory before copying it. Bypass any loader that can modify files. Share only on explicit request and clean up the temporary copy after use.
3. Verify byte equality for malformed JSON, unsupported versions and invalid fields. Cover absent, previous and pending files, failed reads, cancellation, profile changes, deletion and interrupted writes. Check that the source and unrelated data remain unchanged. Old name-based files must never appear as recovery candidates.
4. Run the [shared PR checks](../README.md#profile-storage-and-impex). On the Fold7 test "Save original file" from both load and Export errors, including multiple failed collections, Cancel, Retry and the local share flow. Check that recovery controls stay hidden on success. Verify a restart preserves the source and that regular import still rejects the malformed file.

[Workflow](../README.md#profile-storage-and-impex)
