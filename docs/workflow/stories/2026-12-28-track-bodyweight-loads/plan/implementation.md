# Track bodyweight loads

## Implementation

1. Define the load variants in the [workout types](../../../../../src/global/types.ts). Separate a plan, an incomplete set and a completed measurement. Distinguish explicit Bodyweight only from a missing adjustment. Make effective load a derived value with one tested calculation.
2. Extend the [workout decoder](../../../../../src/store/persistent-store/workout-json.ts) and validation for the next format. Keep version 2 explicitly supported when advancing the version constant. Scope old defaulting rules to the versions that need them. Keep the original single value readable even if Exercise Data arrives later.
3. Use the existing [local recovery](../../../specs/2026-12-06-move-workout-data-to-documents.md) and [backup confirmation](../../../specs/2026-12-06-confirm-selected-backup.md) paths. Preserve the chosen file and captured destination profile. Check exports before enabling new writes in the editors.

## Verification

- Test the example loads, fractions, unavailable inputs, conflicting representations, and regular signed kg. Compare old report results before and after an upgrade with unchanged settings.
- Extend [migration tests](../../../../../tests/workout-migration.test.ts) for every supported version, mixed records, repeat decoding, independent import order, unrelated saves, unknown versions, profile changes and failure recovery.
- On a disposable Android profile, cold-start with older files, export all three collections, restore to a second profile, then reopen and compare values. Use synthetic records only.

[Story](../README.md) | [Open questions](../questions.md)
