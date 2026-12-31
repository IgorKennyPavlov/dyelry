# Introduce Movements

I want to save "Cable fly" before my first workout, even if all I know is its name. At the gym I can still type the name of a new exercise and start lifting immediately.

## What a Movement represents

A **Movement** describes what I do. An **Exercise** is one occurrence in a Session, Template or [Program step](../stories/2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts). Two bench press entries can have different instructions, sets and positions in the same workout. Both use the same Movement settings. Keep the Session > Exercise > Set hierarchy and the existing occurrence IDs.

Use the exact name within the current profile. Trim surrounding whitespace on entry and rename, reject a blank name and preserve case, punctuation and internal spacing. Search can be case-insensitive. "Bench press", "bench press" and "Bench  press" can coexist. Leave imported titles intact. No Movement IDs, aliases, translation or guessed matches.

## Library and recording

Rename the Exercises section of Library to **Movements**. Offer **Create movement** there. Save a name alone or use the [existing editor](../specs/2026-12-27-redesign-exercise-data.md) to configure tracking, unilateral work, bodyweight, tension and muscle shares. All shortcuts open the same editor. A name alone uses the ordinary defaults and remains unconfigured. Explicitly saving the defaults counts as a configuration.

Library and exercise autocomplete use the same distinct names from Sessions, Templates, all Program steps once available, and independently saved Movements. An exact name already in use opens the existing Movement for configuration. Never overwrite settings on creation. In a workout, adding an Exercise with that name still creates a separate occurrence.

| Where a name comes from | When the last occurrence goes away |
| --- | --- |
| Typed in a workout, without a separate save in Library | The name disappears from Library and autocomplete. |
| Explicitly saved by name or with settings | Keep the saved Movement available for reuse. |

## Removing a saved Movement

With no occurrences, **Delete movement** removes the saved entry. With occurrences, explain that removing the saved definition leaves the name visible wherever it is still used. **Remove configuration** returns a configured Movement to ordinary defaults. For a name-only save, removing it just ends independent retention. A title drawn only from workouts has no separate record to delete.

Apply the [settings safeguards](../stories/2026-12-31-protect-movement-settings/README.md) before removing settings. Keep the Exercises, recorded times, history, eligible prefill and set counts by exercise. Without muscle assignments those sets no longer contribute to muscle totals. Explain any additional effects on recorded fields before confirming. Reconfiguring the same exact name applies again to all matching occurrences.

Editing one occurrence changes only that Exercise. A [profile-wide rename or merge](../stories/2026-12-31-rename-and-merge-exercises/README.md) is a separate action. If an old backup reintroduces a name after a rename, it uses whatever that exact name means now. Without accompanying settings, DYELry cannot tell that two identical names once meant different things. Accept that limitation and let the lifter resolve names explicitly.

## Acceptance

- Save "Cable fly" with no workouts. Find it after restart, add it to a Session and remove that Session. The name remains. Repeat with a spontaneous, unsaved title and verify it disappears.
- Use a Template-only title, a saved entry with no references and a repeated name in one Session. Verify one suggestion per exact name, profile isolation and independent Exercise IDs.
- Remove configuration from a Movement used in 150 Sessions. Verify the preview, surviving history, exercise totals and changed muscle coverage. Recreate the definition while the history still exists and verify coverage. In a separate example, remove the configuration and then the last reference. Verify the name disappears.
- Round-trip a name-only save and an explicitly configured default separately. Restore a Sessions-only backup without requiring a matching Library backup.

## Implementation

## One source of names

1. The [Library catalog](../../../src/app/library/catalog.ts) and [autocomplete input](../../../src/app/workouts/exercise-editor/use-all-session-data.ts) currently start from Sessions and Templates. Share a distinct-title selector with the keys in the profile's [Exercise Data store](../../../src/store/exercise-data-store.ts). Include Program occurrences when supported. Keep recorded recency separate from mere presence.
2. Retain the [current trimming behavior](../../../src/app/workouts/exercise-editor/exercise-editor-screen.tsx) at entry. Use exact keys for lookup, conflicts, [historical previews](../stories/2026-12-30-copy-set-values-from-history/README.md) and reports. [Automatic prefill](../../../src/app/workouts/set-editor/set-prefill.ts) stays tied to the current Exercise occurrence. Keep existing occurrence and set IDs. No rewrite of stored workout titles or new identifier mapping is required.
3. Reuse the [editor](../../../src/app/exercise-data-editor/exercise-data-editor.tsx) for Create movement and existing entries. Show saved names without workouts. Keep local title edits separate from global actions. Keep existing conversion safeguards. Deliver removal for referenced titles with the [shared preview](../stories/2026-12-31-protect-movement-settings/plan/implementation.md) in the next story.

## Saving a name without settings

Extend the existing title-keyed collection. Represent a name-only save explicitly and distinguish it from a fully configured entry, even when the values match the defaults. The [version 3 reader](../../../src/store/workout-json.ts) requires tensionPercentage and loadingDistribution. The [workload calculation](../../../src/app/progress/report/workload.ts) reads those values for every present key. An empty object is unsafe.

One implementation option is a validated representation with a distinct name-only marker and a common lookup that returns no configuration for that case. Keep existing configured entries readable, including saved defaults. Check the storage version, validation, profile switching, [backup](../../../src/store/backup.ts) and [restore](../../../src/store/restore.ts) together. Keep existing version 3 imports working. A private marker never travels in the public Program format.

## Verification

- Test exact comparisons, trimmed input, blank names, case variants, internal spaces, Cyrillic, duplicate occurrences, saved-only and reference-only names, last-reference removal and old-name reuse. Compare Library and autocomplete after each write and a restart.
- Check missing configuration, name-only and explicit defaults through selective backup and restore. Cover two profiles, failed saves and an older backup with no new marker. Verify the [acceptance examples](#acceptance) against actual history and Progress results.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check English and Russian, both themes and enlarged text. Record iOS results when available.

[Workout implementation order](../README.md#workout-implementation-order)
