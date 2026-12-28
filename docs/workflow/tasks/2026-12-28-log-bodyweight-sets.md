# Log bodyweight sets

I want to log an unassisted set quickly and change the load between sets without editing the exercise.

## Direction

- For a [bodyweight exercise](../tasks/2026-12-28-configure-bodyweight-exercises.md), replace the normal Weight input with Body weight (kg) and a single choice of Bodyweight only, Weighted or Assisted. With no suggestion, start on Bodyweight only.
- Show one extra kg input for resistance or assistance only when relevant. The user enters a positive amount. The selected option supplies the sign. Show the effective load as a read-only result.
- Keep the [existing set flow](../specs/2026-12-27-redesign-set-entry.md). Reps sets keep their recorded duration. Timed sets keep their timer and omit reps. Side, effort, comments, rest and Save remain available as today.

## When assistance exceeds the estimated load

- Allow zero. If the calculated load is negative, keep the actual measurements and let the user save without an interruption. Show the signed result. Never silently change the assistance or round a negative load up to zero.
- Highlight the affected set, its exercise within that Session and the Session in history. Give each affected row an info button. Keep the usual row and pencil actions. The warning belongs to the workout entries and stays out of the Exercise Data editor.
- Open the explanation only when the user taps the info button. From a Session or exercise, list the affected sets and let the user tap one to open that exact set in the existing editor. Show the calculation and suggest checking the recorded assistance, body weight and exercise percentage.
- Count the set, reps, duration and tension. Exclude a negative effective load from weight-based statistics. Let users [review the excluded sets in Progress](2026-12-28-report-bodyweight-progress.md#review-excluded-sets).
- Derive the warning from the recorded inputs and current Exercise Data each time they change. Store no flags or counts. A missing measurement, a pending plan or a signed legacy weight alone cannot establish excess assistance.

## Acceptance direction

- At 80 kg and 65%, plain, weighted by 10 kg and assisted by 10 kg show 52, 62 and 42 kg. Switching back to Bodyweight only removes any external contribution. Switching between assistance and resistance cannot silently reverse an entered adjustment.
- At 80 kg and 65%, 52 kg assistance yields 0 kg with no warning. With 55 kg assistance, show -3 kg and mark all three levels. Changing the percentage to 70% yields 1 kg without rewriting the set. Each parent clears its warning once its last affected set is resolved.
- A missing required measurement stays visibly incomplete. Save validates the chosen mode. Reopening a completed set shows the original inputs and adjustment direction. History distinguishes assistance from resistance even without color.
- Ordinary sets retain their existing editor. Opening or correcting unrelated fields on a legacy set preserves its original weight and timestamps. Starting and stopping remain independent of load entry.

## Implementation

1. Adapt the [set editor](../../../src/features/workouts/sets/set-editor.tsx), [metric input](../../../src/features/workouts/sets/metric-input.tsx) and Save schemas to the [load contract](../tasks/2026-12-28-track-bodyweight-loads.md). Use the saved representation for an existing measurement and exercise settings for a fresh set. Keep drafts local until Save.
2. Distinguish an empty adjustment from an explicit choice of no adjustment. Clear or isolate the amount when switching direction. Show the calculation only when all required inputs are valid. Preserve accessible labels, large tap targets, decimal entry and keyboard access.
3. Update [completion status](../../../src/features/workouts/exercises/set-history.ts) and [set rows](../../../src/features/workouts/exercises/set-list-item.tsx). A completed bodyweight set can lack the old weight field. A measured duration alone cannot complete a missing load.
4. Use the shared load calculation for the warning. Group affected sets by Session and exercise slot for [exercise rows](../../../src/features/workouts/exercises/exercise-list-item.tsx) and [Session rows](../../../src/features/workouts/session-list-item.tsx). Keep the info button separately accessible from the row and pencil. Preserve selected state, effort colors and rest timing.

## Verification

- Cover all transitions, missing inputs, decimals, invalid values, pending details, corrections and mixed history. Verify that a failed write retains the draft and a discarded edit leaves the saved record unchanged.
- Check exact zero with decimal inputs, multiple affected sets and repeated exercise titles. Correct one set, delete another and edit the percentage. Verify the remaining warnings in each Session without re-saving history. Check the popup and separate tap targets at narrow widths in both themes and languages.
- On Android, log three consecutive sets with different adjustments, a unilateral set and a timed hang. Reopen history, edit one load and compare timestamps, rest and side. Repeat an ordinary lift and a legacy correction.
