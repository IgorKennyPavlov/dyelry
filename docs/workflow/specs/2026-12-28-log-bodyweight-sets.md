# Log bodyweight sets

[Set entry](../../../src/app/workouts/set-editor/set-editor.tsx) keeps the existing timer, side, effort, notes and Save. Ordinary and historical single weights retain their original field. For a new bodyweight set or an existing structured measurement, [body fields](../../../src/app/workouts/set-editor/body-fields.tsx) show body kg, adjustment direction and calculated load. Only Weighted and Assisted ask for a positive amount. Switching direction clears the amount. Reps and Time both keep measured duration. Time hides reps.

## When assistance exceeds the estimated load

Save preserves measurements even when the calculated load is negative. Zero is valid. An info button explains a negative result on request. [Affected sets](../../../src/shared/load-issues.ts) highlight the Session, exercise and set. Their [review list](../../../src/app/components/load-warning.tsx) opens the identified set using all three IDs. Editing an input or the exercise percentage recalculates the warning. A stored signed ordinary weight does not imply assistance.

## Verification

[Android checks](../../../tests/e2e/android.py) open a -3 kg result from the Session warning, lower assistance from 55 to 50 kg, verify 2 kg and check the saved inputs after a restart. [Reporting checks](../../../tests/integration/bodyweight-report.test.ts) cover corrections, sides and exclusions.

On Android, changing Assisted to Weighted cleared the amount. Adding 2.5 kg to 80 kg at 65% showed 54.5 kg. Returning to Bodyweight only showed 52 kg. Discarding that draft left the recorded assistance intact.
