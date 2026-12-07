# Implementation plan

## Exercise Data and set logging

1. Add optional tracking mode and tension percentage fields to the exercise data keyed by exact title. Read entries without a mode as Reps and use 100% for timed exercises with an unset percentage. Accept finite percentages from 0 to 100. Use TanStack Form for the Exercise Data draft and Zod validation at Save. Round-trip the fields through the workout decoder and Exercise Data backups. Resolve the rep-based default and history treatment before implementing the calculation. [Exercise Data editor](../../../../../src/features/exercise-data/exercise-data-editor.tsx) · [Types](../../../../../src/global/types.ts) · [Form schemas](../../../../../src/global/schemas.ts) · [Workout decoder](../../../../../src/store/persistent-store/workout-json.ts)
2. Resolve the mode in the Session and Template set editors and the set list. For Time mode, show duration where the session has a completed timer interval and omit reps from the new set save. Keep the existing weight, effort, comment, and side controls. Determine whether a timed record is already saved using its applicable fields, since the editor currently uses the presence of weight and reps. Decide whether the Template editor needs a target duration before adding a field to template data. [Set editor](../../../../../src/features/workouts/sets/set-editor.tsx) · [Exercise detail](../../../../../src/features/workouts/exercises/exercise.tsx) · [Set list item](../../../../../src/features/workouts/exercises/set-list-item.tsx)

## Weekly calculation

Use the duration between a completed set’s start and end for both modes. Read existing timing as recorded and use the resolved history policy for the tension percentage. Timed sets with a legacy placeholder rep contribute duration through Time mode. When a set lacks a valid completed interval, retain its applicable set count and rep-based volume and leave its time and exposure unavailable.

| Metric                              | Calculation                                             |
| ----------------------------------- | ------------------------------------------------------- |
| Working seconds                     | Recorded end minus recorded start, in seconds           |
| Estimated tension seconds           | Working seconds × tension fraction                      |
| Credited tension seconds per muscle | Estimated tension seconds × muscle share                |
| Estimated load exposure per muscle  | Credited tension seconds × logged kg × body-weight rate |

Convert each percentage to a multiplier by dividing by 100. A missing body-weight rate uses the existing factor of 1. Apply the muscle share once to exposure. Treat kg·s as an estimate based on logged load, time, and muscle credit. A set with duration and missing weight contributes set count and tension time. Calculate exposure when the set has a logged weight. Use the existing weekly window and side routing. A logged bilateral hold contributes one set and one interval of wall-clock time. Sum values before rounding for display. Show kg·reps for rep-based volume and show the new time and kg·s values with their units. Finalize the layout after reviewing it on a narrow Android screen. [Weekly stats calculation](../../../../../src/features/stats/weekly-stats.ts) · [Weekly stats screen](../../../../../src/features/stats/stats.tsx) · [Time under tension and volume load](https://www.jssm.org/volume05/iss4/cap/jssm-05-707.pdf)

## Verification

- Run `bun run check` and the affected Bun tests. Cover both calculation examples, mixed weeks, incomplete timers, unilateral and bilateral routing, legacy records with missing metadata, and Exercise Data backup round trips.
- Verify Android flows with a rep-based set, a timed hang, and a Template set copied to a Session. Exercise Save, reopen, and import the older sample format. Keep Android as the required native check and record iOS results when available.

[Story](../README.md) · [Open questions](../questions.md)
