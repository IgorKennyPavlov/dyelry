# Track bodyweight loads

## Implementation

1. Define the load variants in the [workout types](../../../../../src/global/types.ts). Separate a plan, an incomplete set and a completed measurement. Distinguish explicit Bodyweight only from a missing adjustment. Make effective load a derived value with one tested calculation.
2. Extend the [workout decoder](../../../../../src/store/persistent-store/workout-json.ts) and validation for the next format. Keep version 2 explicitly supported for Sessions and Exercise Data when advancing the version constant. Scope old defaulting rules to the versions that need them. Keep the original single value readable even if Exercise Data arrives later.
3. Use the existing [local recovery](../../../specs/2026-12-06-move-workout-data-to-documents.md) and [backup confirmation](../../../specs/2026-12-06-confirm-selected-backup.md) paths. Preserve the chosen file and captured destination profile. Check exports before enabling new writes in the editors.

## Verification

- Test the example loads, fractions, unavailable inputs, conflicting representations, and regular signed kg. Compare old report results before and after an upgrade with unchanged settings.
- Edit the percentage with tracking still enabled and restore Exercise Data independently. Verify that historical loads update in both cases and that Session and Template exports stay unchanged. Test [confirmed conversion](../../2026-12-28-configure-bodyweight-exercises/README.md#turning-off-bodyweight-tracking) separately.
- Extend [migration tests](../../../../../tests/integration/workout-migration.test.ts) for every supported version, mixed records, repeat decoding, independent import order, unrelated saves, unknown versions, profile changes and failure recovery.
- On a disposable Android profile, cold-start with older Sessions and Exercise Data, export both collections, restore to a second profile, then reopen and compare values. Test new Template backups in the [Template story](../../2026-12-28-plan-bodyweight-sets/README.md). Use synthetic records only.

[Story](../README.md)
