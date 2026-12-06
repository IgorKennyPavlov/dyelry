# Replace workout enums and migrate saved data

## Change

Suggested commit title `Migrate stored workout enums to stable values`.

## Version and compatibility

- Write the current member names as exact, locale-independent strings. For example, persist `LikeNothing` for the feel, `Left` for the side, and `Pecs` as a loading-distribution key. Keep these serialized strings stable when code identifiers or display labels change.
- Detect versions on load and import. Apply the version 0 to version 1 migration automatically for version 0, and read version 1 directly. Write and export version 1 only.
- Reject the whole affected file if it contains an unknown enum value or conflicting keys. Report the store or import and the offending value or key. Keep the input file and live data intact.

## Implementation Notes

- Use explicit mappings from the numeric feel and side values and the stringified muscle keys in [constants.ts](../../../../../src/global/constants.ts). Preserve catalog order for UI options and use translation keys only for display. Follow the project’s type naming convention for the derived unions.
- Walk nested sets for sessions and templates and transform `loadingDistribution` for exercise data. Handle optional fields, empty stores and sparse distributions. Preserve the session store’s existing date encoding and reviver.
- Share one version-aware decoder between local hydration and [file import](../../../../../src/store/persistent-store/file-system.ts). Validate the entire affected file before updating live state or replacing a store file. Detect conflicting distribution keys before parsing or conversion could discard a value. Initialize each store’s empty collection when reading the version 0 placeholder created by local storage. For imports, require the expected store key. Reject malformed envelopes, unexpected collection types, and unsupported future versions.
- Migrate a store when its key is loaded. Keep writes tied to the key that was read, including during an account switch. Preserve the source until conversion and replacement succeed, and prevent ordinary writes from overwriting a store whose migration failed. Route exports through version-aware validation so even an untouched store exports version 1.
- Replace numeric coercion and truthiness checks in set editing, Exercise Data and weekly stats with typed comparisons. A left set contributes to the left side, a right set to the right side, and an unsided set contributes to both.
- Ship the migration, runtime changes, enum rule and regression tests in one commit so every new write has a compatible reader.

## Validation

- Use synthetic version 0 and version 1 fixtures for all three stores. Cover every legacy value including zeros, absent values, empty collections, date payloads, a sparse muscle distribution, corrupt and future-version input, and repeated reads.
- Test unknown enum values and conflicting keys during both load and import. Verify the error identifies the offending value or key, the original files stay intact, and live state is preserved. Exercise retries and import/export round trips. Verify that exports always contain version 1 and the exact member-name strings.
- On the Fold7 emulator, upgrade a disposable seeded install. Check two users and the default store, restart, import legacy and current backups through ImpEx, edit both sides of a set, reopen a template and Exercise Data, and check weekly totals. Run `bun run check`.
