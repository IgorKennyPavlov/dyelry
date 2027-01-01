# Track tension time

**Track by** in Exercise Data controls whether sets use **Reps** or **Time**. **Tension time (%)** estimates how much of an exercise's timed interval puts the target muscles under tension, accounting for pauses and positions that unload them.

## Exercise Data and set logging

- Exercise Data is keyed by exact exercise title. A missing mode resolves to Reps. New entries prefill 75% for Reps and 100% for Time. Changing the mode updates that default until the user edits the percentage. Editing an existing entry opens its saved percentage. Save requires a finite number from 0 to 100, including 0. Blank input fails validation. [Exercise Data editor](../../../src/app/exercise-data-editor/exercise-data-editor-screen.tsx) · [Form schemas](../../../src/shared/schemas.ts)
- Both modes use the existing Session timer. Time replaces reps with the completed timer duration in set history and the set editor. A new timed set saves without reps. A historical placeholder rep remains in the stored record and contributes no rep volume while the exercise uses Time. Weight, effort, comment, and the applicable side control remain available. [Session timer](../../../src/app/sessions/set-timer/set-timer-screen.tsx) · [Set editor](../../../src/app/workouts/set-editor/set-editor.tsx) · [Set history](../../../src/app/workouts/exercise-detail/set-list-item.tsx)
- [Timed Templates](2026-12-28-plan-bodyweight-sets.md) keep set positions and sides. Copying a Template creates fresh IDs, preserves that structure, and marks the copied sets as pending. Starting a copied set clears its pending status and records the start. Its timer supplies the actual duration when the set finishes. [Template copy](../../../src/app/workouts/copy-template-to-session.ts) · [Session timer](../../../src/app/sessions/set-timer/set-timer-screen.tsx)
- Session List, Session titles, and Progress read the same Session start. If the first slot has no start, they use the first recorded start in exercise and set order. The Session end comes from the last set of the last exercise, so an unfinished final slot leaves the end unavailable. [Session interval](../../../src/shared/helpers.ts) · [Session List week selection](../../../src/app/sessions/session-list/use-selected-week.ts)

[Voice control and Stop timestamp capture](../stories/2026-12-07-control-set-timer-by-voice/README.md) are tracked separately.

## Workout file version 2

- [Version 3](2026-12-28-track-bodyweight-loads.md) retains the version 2 timer fields. [Local reads](../../../src/store/workout-files.ts) and [portable backups](2026-12-28-back-up-profile-preferences.md) accept only version 3 workout collections.
- Exercise Data requires a finite numeric `tensionPercentage` between 0 and 100 on each entry. A `trackingMode` may be `Reps` or `Time`. An omitted mode resolves to Reps. A missing percentage fails validation. An explicit 0% is valid. New copied Session sets use `planned: true` until their start is recorded. [Workout types](../../../src/shared/types.ts) · [Workout decoder](../../../src/store/workout-json.ts)

## Progress metrics

The [Progress period](2026-12-27-choose-progress-period.md) selects whole Sessions by their local start date. Stats calculate from logged sets and the current Exercise Data for each exact title. Editing the mode, tension percentage or muscle shares recalculates sets already inside the reporting window. Editing the body-weight rate affects only sets with a separate body weight. Pending Template copies become eligible when started.

| Metric                              | Calculation per set                                          |
| ----------------------------------- | ------------------------------------------------------------ |
| Working seconds                     | Recorded end minus recorded start, in seconds                |
| Estimated tension seconds           | Working seconds × tension fraction                           |
| Credited tension seconds per muscle | Estimated tension seconds × muscle share                     |
| Estimated load exposure per muscle  | Credited tension seconds × effective kg      |
| Rep volume per muscle               | Effective kg × reps × muscle share, for Reps |

Each percentage is divided by 100. A recorded weight already gives the effective kg. A [structured load](2026-12-28-report-bodyweight-progress.md) applies the rate to body kg once, then counts the full external adjustment. For these sets, a missing rate or a negative result leaves the weight contribution unavailable. A set without a valid completed interval keeps its set count and applicable rep volume. A set with a completed interval and missing weight contributes tension time, with exposure unavailable. An unavailable weight or rep count contributes zero to rep volume. Sided sets credit the recorded side. An unsided bilateral hold counts as one set, credits the same interval to both sides, and displays a shared value when the side totals match. Values are summed before rounding for display in seconds, kg·s, and kg·reps. [Weekly calculation](../../../src/app/progress/report/workload.ts) · [Stats row](../../../src/app/progress/muscles/muscle-detail/load-exposure.tsx)

A 45-second squat recorded at 100 kg with 60% tension and 85% quad credit contributes 22.95 s and 2,295 kg·s to the quads. A 30-second bilateral hold of `Вис на перекладине` at 97 kg with 100% tension and 100% forearm credit contributes 30 s and 2,910 kg·s to the forearms.

## Verification

- `bun run check` and 192 Bun tests passed at [`5bd3051`](https://github.com/IgorKennyPavlov/dyelry/commit/b9b81c3aa8843c9d74e77e8df215e825086c5377 "Same files at b9b81c3aa8"). Coverage includes both calculation examples, mixed and incomplete sets, side routing, changes to Exercise Data, out-of-order Session dating, version 1 local loads, version 0 and 1 backup imports, and version 2 round trips. [Tension time tests](../../../tests/unit/app/progress/report/workload.test.ts) · [Workout migration tests](../../../tests/integration/workout-migration.test.ts)
- An early standalone APK from [`96d1e09`](https://github.com/IgorKennyPavlov/dyelry/commit/7aa233d8829b556068d4734f6cfcac3ebaec8610 "Same files at 7aa233d882") plus uncommitted feature changes preceding the draft-preservation fix used an isolated package and fixtures on the API 36 Fold7. It verified the narrow weekly layout and both calculation examples, new Reps and Time defaults, blank and out-of-range rejection, a newly timed rep set, a reopened legacy hang, and version 1 local migration.
- The standalone APK matching [`ce5cda1`](https://github.com/IgorKennyPavlov/dyelry/commit/40f72a2f76425bef00bb3e9b8a4b35ec6acbb651 "Same files at 40f72a2f76") source verified that an explicitly entered percentage survives mode switches and reopening. It also verified a timed Template copy with a 97 kg hold, its recorded duration, exclusion of a second pending hold, and a version 0 backup imported, reopened, and exported as version 2 without changing the source backup. APK SHA-256 `3dc744aca21fb57b2f03ba11b9a3da67d531cc1de4fc1c8e7f3352cbce32541e`.
- The standalone APK built from [`5bd3051`](https://github.com/IgorKennyPavlov/dyelry/commit/b9b81c3aa8843c9d74e77e8df215e825086c5377 "Same files at b9b81c3aa8") used the same isolated package and a separate synthetic profile on the API 36 Fold7. Completing the second copied set first dated the Session, kept it out of the previous week, and counted one timed hold in weekly stats. The first planned set remained pending. APK SHA-256 `8d27fc607880c5f313ae9bb1a132d5e264f29b0920e46efe307d567726e45172`.
- The iOS production JavaScript bundle exported from the [`ce5cda1`](https://github.com/IgorKennyPavlov/dyelry/commit/40f72a2f76425bef00bb3e9b8a4b35ec6acbb651 "Same files at 40f72a2f76") source. No iOS Simulator runtime was installed for UI checks.
