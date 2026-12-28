# Log bodyweight sets

## Implementation

1. Adapt the [set editor](../../../../../src/features/workouts/sets/set-editor.tsx), [metric input](../../../../../src/features/workouts/sets/metric-input.tsx) and Save schemas to the [load contract](../../2026-12-28-track-bodyweight-loads/README.md). Use the saved representation for an existing measurement and exercise settings for a fresh set. Keep drafts local until Save.
2. Distinguish an empty adjustment from an explicit choice of no adjustment. Clear or isolate the amount when switching direction. Show the calculation only when all required inputs are valid. Preserve accessible labels, large tap targets, decimal entry and keyboard access.
3. Update [completion status](../../../../../src/features/workouts/exercises/set-history.ts) and [set rows](../../../../../src/features/workouts/exercises/set-list-item.tsx). A completed bodyweight set can lack the old weight field. A measured duration alone cannot complete a missing load.
4. Use the shared load calculation for the warning. Group affected sets by Session and exercise slot for [exercise rows](../../../../../src/features/workouts/exercises/exercise-list-item.tsx) and [Session rows](../../../../../src/features/workouts/session-list-item.tsx). Keep the info button separately accessible from the row and pencil. Preserve selected state, effort colors and rest timing.

## Verification

- Cover all transitions, missing inputs, decimals, invalid values, pending details, corrections and mixed history. Verify that a failed write retains the draft and a discarded edit leaves the saved record unchanged.
- Check exact zero with decimal inputs, multiple affected sets and repeated exercise titles. Correct one set, delete another and edit the percentage. Verify the remaining warnings in each Session without re-saving history. Check the popup and separate tap targets at narrow widths in both themes and languages.
- On Android, log three consecutive sets with different adjustments, a unilateral set and a timed hang. Reopen history, edit one load and compare timestamps, rest and side. Repeat an ordinary lift and a legacy correction.

[Story](../README.md)
