# Remove the custom storage JSON parser

## Implementation

- Change `decodeWorkout` and `decodeUsers` to use `JSON.parse` and pass the parsed data through their existing validation. Preserve the workout decoder’s contextual errors. Delete the shared helper and remove both imports. [Workout decoder](../../../../../src/store/persistent-store/workout-json.ts) · [Profile decoder](../../../../../src/store/persistent-store/users-json.ts)
- Retire the fixtures and assertions specific to duplicate-key scanning. Keep coverage for malformed JSON, invalid fields, version 0 migration, version 1 imports, and recovery. Update the current parsing contract in the [workout migration spec](../../../specs/2026-12-06-migrate-persisted-enums.md). [Workout and profile storage tests](../../../../../tests/workout-migration.test.ts)

## Verification

- Run `bun run check` and `bun test`. Verify that workout backup round trips, profile load and recovery, and rejection of invalid files still pass.
- Search for `parseUniqueJson` and references to `store-json.ts` after implementation. Confirm the storage readers go through the remaining workout and profile decoders.
