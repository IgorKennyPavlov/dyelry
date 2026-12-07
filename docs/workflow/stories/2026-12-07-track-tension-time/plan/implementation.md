# Implementation plan

## Exercise Data and set logging

1. Add a tracking mode and a required tension percentage to Exercise Data, keyed by exact title. Resolve a missing tracking mode as Reps. Prefill new entries with the default for the selected mode, 75% for Reps and 100% for Time, and show the saved percentage when editing an existing entry. Use TanStack Form for the draft and Zod to require a finite numeric percentage from 0 to 100 at Save. A blank field fails validation. [Exercise Data editor](../../../../../src/features/exercise-data/exercise-data-editor.tsx) · [Types](../../../../../src/global/types.ts) · [Form schemas](../../../../../src/global/schemas.ts)
2. Resolve the mode in the Session and Template set editors and the set list. For Time mode, show the actual duration when the Session has a completed timer interval and omit reps from the new set save. Keep the existing weight, effort, comment, and side controls. Determine whether a timed record is already saved using its applicable fields, since the editor currently uses the presence of weight and reps. In Time mode, a Template holds the planned sets and their load. Carry that plan into the copied Session and record actual durations through its timer. [Set editor](../../../../../src/features/workouts/sets/set-editor.tsx) · [Exercise detail](../../../../../src/features/workouts/exercises/exercise.tsx) · [Set list item](../../../../../src/features/workouts/exercises/set-list-item.tsx)

## Data migration

Advance the workout file version through the existing decoder. When loading a local store or importing a backup in a supported older format, apply the existing migrations and fill each missing Exercise Data percentage with its tracking mode’s default. Entries without a mode get 75% as Reps. Preserve any valid explicit percentages, including 0%, and preserve the other exercise fields and workout records. Validate the complete migrated payload before replacing stored data. Keep the original import file intact and require the percentage in new saves and exports. [Workout decoder](../../../../../src/store/persistent-store/workout-json.ts) · [Local workout files](../../../../../src/store/persistent-store/workout-files.ts) · [Import and export](../../../../../src/store/persistent-store/file-system.ts)

## Weekly calculation

Calculate all weekly stats on demand from the logged sets and the current Exercise Data for each exercise title. Changes to the tension percentage, muscle shares, body-weight rate, and tracking mode apply to sets already logged in the reporting window. Keep exercise settings in Exercise Data and the recorded values on the set.

Use the duration between a completed set’s start and end for both modes. Use the required percentage for the estimate, including the migrated default for older Exercise Data. Timed sets with a legacy placeholder rep contribute duration through Time mode. When a set lacks a valid completed interval, retain its applicable set count and rep-based volume and leave its time and exposure unavailable.

| Metric                              | Calculation                                             |
| ----------------------------------- | ------------------------------------------------------- |
| Working seconds                     | Recorded end minus recorded start, in seconds           |
| Estimated tension seconds           | Working seconds × tension fraction                      |
| Credited tension seconds per muscle | Estimated tension seconds × muscle share                |
| Estimated load exposure per muscle  | Credited tension seconds × logged kg × body-weight rate |

Convert each percentage to a multiplier by dividing by 100. A missing body-weight rate uses the existing factor of 1. Apply the muscle share once to exposure. Treat kg·s as an estimate based on logged load, time, and muscle credit. A set with duration and missing weight contributes set count and tension time. Calculate exposure when the set has a logged weight. Use the existing weekly window and side routing. A logged bilateral hold contributes one set and one interval of wall-clock time. Sum values before rounding for display. Show kg·reps for rep-based volume and show the new time and kg·s values with their units. Finalize the layout after reviewing it on a narrow Android screen. [Weekly stats calculation](../../../../../src/features/stats/weekly-stats.ts) · [Weekly stats screen](../../../../../src/features/stats/stats.tsx) · [Time under tension and volume load](https://www.jssm.org/volume05/iss4/cap/jssm-05-707.pdf)

## Verification

- Run `bun run check` and the affected Bun tests. Cover both calculation examples, a rep-based calculation using the 75% default, mixed weeks, incomplete timers, and unilateral and bilateral routing.
- Recalculate a week after changing Exercise Data while using the same logged sets. Verify that a percentage edit updates tension time and load exposure for those sets, and that changing muscle shares or body-weight rate updates the applicable totals.
- Test the default for each mode, rejection of blank and out-of-range percentages, and preservation of explicit values including 0%. Load a version 1 local store and import version 0 and version 1 Exercise Data backups. Reopen and export the migrated data to verify the percentages and all unrelated data.
- Verify Android flows with a rep-based set and a timed hang. Save a timed Template set with its planned load, copy it to a Session, and verify that the load carries over and the actual duration appears after the set is timed. Verify the default in the editor for each mode, save and reopen a custom value, and use an older backup to verify import and the default after reopening. Keep Android as the required native check and record iOS results when available.

[Story](../README.md)
