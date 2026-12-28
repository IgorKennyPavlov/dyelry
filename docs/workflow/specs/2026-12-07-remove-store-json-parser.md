# Remove the custom storage JSON parser

Workout stores, workout backups, and the profile index use `JSON.parse` before validation. When an object key is repeated, including when one spelling uses a JSON escape, the last value reaches validation. Invalid JSON syntax fails during parsing. DYELry writes these files by serializing objects with `JSON.stringify`. [Workout decoder](../../../src/store/persistent-store/workout-json.ts) [Profile decoder](../../../src/store/persistent-store/users-json.ts)

## Storage contracts

Workout files and backups use the current version 3 contract. Invalid collection shapes, unsupported versions, and unknown feel, side, or muscle values are rejected before writing. Workout errors identify the affected store or import. [Workout file version 3](2026-12-28-track-bodyweight-loads.md#workout-file-version-3) [Workout validation and recovery](2026-12-06-migrate-persisted-enums.md#validation-and-recovery)

The profile index stores version 0 and a `state.users` object that maps profile names to booleans. The optional [weekly targets](2026-12-27-edit-weekly-muscle-targets.md) in `state.weeklyTargets` are validated separately for the active profile. The version 0 placeholder with an empty `state` still loads as an empty profile list. An invalid final value causes profile validation to fail. [Profile decoder](../../../src/store/persistent-store/users-json.ts)

Workout loading, backup import and export, and file recovery use the workout decoder. Profile loading and recovery use the profile decoder. Per-profile file routing and recovery from interrupted writes follow the persistent storage contract. [Backup entry points](../../../src/store/persistent-store/file-system.ts) [Persistent storage](2026-12-06-move-workout-data-to-documents.md)

## Verification

- On December 7, 2026, `bun run check` passed and `bun test` passed all 89 tests. The storage tests used mocked Expo APIs for native file operations, document picking, and sharing. They covered final-value validation, malformed input, migration, backup round trips, profile loading, account isolation, and recovery after interrupted writes. [Storage tests](../../../tests/integration/workout-migration.test.ts)
- Independent review repeated the full checks and used focused probes for repeated keys in both workout versions, escaped spellings, invalid final values, malformed syntax, version handling, and the workout error context.
