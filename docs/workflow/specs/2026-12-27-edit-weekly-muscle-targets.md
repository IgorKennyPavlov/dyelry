# Edit weekly muscle targets

[Muscle detail](../../../src/app/progress/muscles/muscle-detail/muscle-detail.tsx) groups Sets, Volume, Time under tension and recorded Load exposure in one [section](../../../src/app/progress/report/report-section.tsx). Exercise contributions have their own heading and list. Each measured value is read-only and vertically centered beside its label. Load exposure has no target.

For the other three readings, the button below each value shows a circled pencil and either "Add weekly target" or the saved weekly range. The entire button opens that metric's editor and is at least 48 dp tall. Values and targets share the same units, including seconds for tension. Users can edit targets in any period. Comparisons appear only for seven local dates. Profiles start with no targets. Each edit or removal affects one range. An exact target displays a single value.

The [editor](../../../src/app/progress/muscles/muscle-detail/target-editor/target-editor.tsx) accepts whole Sets, Volume in kg·reps and Tension in minutes and seconds. Each time needs at least one field. A blank part counts as zero. Seconds must be 0-59. The [parser](../../../src/app/progress/muscles/muscle-detail/target-editor/target-range.ts) and [range schema](../../../src/store/weekly-targets.ts) require safe integers, a minimum of at least zero and a positive maximum at least equal to the minimum.

Cancel and Android Back discard the draft. Invalid entries and failed writes keep it open for correction or retry. The modal reserves keyboard space while the overview suspends keyboard scrolling.

## Profile storage

The [version 0 profile index](../../../src/store/users-json.ts) keeps the boolean map in `state.users`. Optional `state.weeklyTargets` maps `profile:<exact name>` to stable muscle IDs, then `sets`, `volume` or `tension` to inclusive pairs of integers. Tension uses seconds. Legacy profiles without this field start empty. The three workout backups exclude these local preferences. A [separate backup](../stories/2026-12-28-back-up-profile-preferences/README.md) is planned.

The [profile store](../../../src/store/users-store.ts) checks the active name and original target snapshot before writing. It publishes changes only after [index replacement](../../../src/store/store-files.ts) succeeds. Sign-out preserves ranges. Profile deletion removes them in the same index write, so a reused name starts fresh. Unreadable target preferences block editing for the affected profile while workout data remains available.

## Verification

- On the Android 36 Fold7 cover, all four readings aligned with their labels. The three weekly target buttons and two contributing exercises shared one pencil column. The Volume button opened its saved range. Removing it preserved the Sets range. The 30-day view retained its chart and weekly averages. At 320 dp with 130% Russian text, a long Volume range wrapped within its button.
- The [metric tests](../../../tests/unit/app/progress/report/metric.test.ts) check localized units, exact values and ranges. All 286 tests and local checks passed. On a disposable Android 36 Fold7, the same sample set showed 1 set below 8-12, 168 kg·reps within 150-250 and 11.25 s above 5-10. The three pencils opened their respective editors. Relaunch preserved the targets.
- Review covered map and list entry, both report Back arrows, a 30-day chart change, dark English on the cover and light English and Russian at 320 dp with 1.3x text. The Russian time editor read the saved seconds. Spoken TalkBack and iOS remain unverified.

- Bun covers validation, time conversion, independent edits, removal, legacy profiles, reload, isolation, failed writes and deletion recovery. [Range tests](../../../tests/unit/app/progress/muscles/muscle-detail/target-editor/target-range.test.ts) and [storage tests](../../../tests/integration/workout-migration.test.ts)
- Android 36 review on the Fold7 cover and at 320 dp in dark Russian with 1.3x text covered all measures. The editor rejected 60 seconds and stored 2:00-3:15 as 120-195 seconds. Save and Cancel stayed visible with the keyboard open. Back preserved the saved range, selected measure and overview position. Removal affected only Tension.
- A forced write failure preserved the draft and retry succeeded. A second profile retained its exact target after relaunch and lost it on deletion and recreation. Workout file hashes matched before and after. iOS was untested.
