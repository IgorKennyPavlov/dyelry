# Prescribe and copy workouts

[Template targets](../../../src/app/workouts/set-editor/target-fields.tsx) use the same prescriptions as Programs. [Copying](../../../src/app/workouts/copy-to-template.ts) remaps positions after Exercise selection and keeps instructions separate from personal comments. Inserting a copy appends it. It cannot change the source.

See the [full behavior](2026-12-31-compose-workouts-from-templates.md#use-a-template-for-all-or-part-of-a-workout) and the [combined review](../README.md#one-review-for-all-nine-stories).

## Verification

[Projection tests](../../../tests/unit/app/workouts/copy-to-template.test.ts) cover fresh IDs, omissions and independent structure. The Fold7 scenario copies actuals over an original target.
