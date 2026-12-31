# Store and exchange programs

The [import preview](../../../src/app/impex/program-import.tsx) presents [per-title decisions](../../../src/shared/programs/conflicts.ts). [Import](../../../src/store/program-actions.ts) checks the active profile and records before replacing the affected files in one transaction. [Programs](../../../src/store/programs-store.ts) are independent of Sessions on restore. Sharing leaves personal progress behind.

See the [full behavior](2026-12-28-share-training-programs.md#import-and-revisions) and the [combined review](../README.md#one-review-for-all-nine-stories).

## Verification

[Integration tests](../../../tests/integration/workout-migration.test.ts) check failures and atomic writes. Fold7 scenarios share a marked Program and reimport a new copy.
