# Movements

## What a Movement represents

A Movement names an activity in one profile. An Exercise is one occurrence of that activity in a Session, Template or Program step. Repeated occurrences have independent IDs, positions, sets and instructions. Only the Movement settings are shared.

The [name rules](../../../src/shared/movements.ts) trim typed names, reject empty input and preserve case, punctuation and internal spaces. Search ignores case. "Bench", "bench" and "Bench press" can coexist. Backup titles retain their exact spelling.

## Library and recording

[Library > Movements](../../../src/app/library/exercises/exercise-data.tsx) and [autocomplete](../../../src/app/use-movement-names.ts) combine independent saves with references in all workouts, including untaken Program steps. An exact name appears once. A reference alone disappears when its last occurrence goes away.

[Create movement](../../../src/app/library/exercises/create-movement-screen.tsx) can save just the name. A duplicate opens the existing definition. Typing the same name in a workout adds a fresh occurrence. All configuration shortcuts open the [Movement editor](../../../src/app/exercise-data-editor/exercise-data-editor-screen.tsx).

A name-only entry in Exercise Data uses `{ "nameOnly": true }`. It keeps ordinary recording defaults and contributes no muscle assignments. Saving the defaults explicitly counts as a configuration. Both independent saves survive deletion of their last reference and travel in the Exercise Data collection.

## Removing a saved Movement

Deletion removes an unused save. With references, removing the definition leaves each occurrence and its history in place. A name without a separate save has nothing to delete. Removing settings uses the [impact review](2026-12-31-protect-movement-settings.md). Exercise totals survive. Muscle totals depend on the current assignments.

An occurrence edit affects just that Exercise. A [profile-wide rename or merge](2026-12-31-rename-and-merge-exercises.md) is explicit. Restoring an earlier name uses its current exact match. There is no alias history.

## Verification

[Movement tests](../../../tests/unit/shared/movements.test.ts) cover distinct names, retention, unconfigured saves and reporting. The Fold7 review covers name-only creation, reuse after restart, existing definitions and removal with references.

[Workout implementation order](../README.md#workout-implementation-order)
