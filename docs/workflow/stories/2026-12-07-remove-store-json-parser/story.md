# Remove the custom storage JSON parser

Status: Story

## User Value

Workout backups and profile data use standard JSON parsing with the existing data validation. The storage code has one fewer parsing layer to maintain.

## Context

`store-json.ts` scans raw JSON for duplicate object keys before calling `JSON.parse`. The workout and profile decoders are its two callers. DYELry serializes objects when it writes these files, and the duplicate-key examples in the test suite are synthetic. [Custom parser](../../../../src/store/persistent-store/store-json.ts) · [Migration tests](../../../../tests/workout-migration.test.js)

## Scope

- Replace `parseUniqueJson` with `JSON.parse` in both decoders and delete `store-json.ts`. Repeated object properties follow standard `JSON.parse` behavior. The last value reaches schema validation.
- Keep the existing workout version migration, profile validation, and storage recovery behavior. Update the tests and documentation that describe the custom check.

## Acceptance Direction

- Valid workout files and backups in versions 0 and 1, and valid profile files, still load through their existing entry points.
- Invalid JSON syntax, invalid data shapes, and unsupported versions still fail through the existing error paths. Unknown workout values are still rejected before writing.

## Story Documents

- [Implementation plan](plan/implementation.md)
