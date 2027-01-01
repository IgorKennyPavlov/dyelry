# Take program steps

[The step list](../../../src/app/library/programs/program-steps-screen.tsx) distinguishes Next and Taken. [Preview](../../../src/app/library/programs/program-preview-screen.tsx) provides a way to resolve missing settings. [Taking a step](../../../src/store/program-actions.ts) checks compatibility and saves the independent Session and updated progress together.

See the [full behavior](2026-12-28-share-training-programs.md#choosing-a-workout) and the [combined review](../README.md#one-review-for-all-nine-stories).

[Jump to Next](../../../src/app/library/programs/step-offset.ts) shows up to two preceding steps when the suggested step still fits. Returning from a search or filter clears it and measures the full list again. A step can be Next and Taken independently.

## Verification

[Integration tests](../../../tests/integration/workout-migration.test.ts) cover step creation. Both Fold7 layouts reach the end of a two-step plan after restart. The [long list check](../../../tests/e2e/flows.ts) opens a 96-step Program at step 32, searches by Movement and jumps back to the suggestion. Toggling Taken leaves Next at 32 after restart.
