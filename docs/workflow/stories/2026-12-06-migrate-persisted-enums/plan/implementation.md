# Replace workout enums and migrate saved data

## Change

Suggested commit title `Migrate stored workout enums to stable values`.

## Implementation Notes

- Resolve [the data compatibility questions](../questions.md) before finalizing the codec. Inventory the legacy values in [constants.ts](../../../../../src/global/constants.ts). For the proposed version 1 format, use explicit mappings for all numeric feel and side values and for every stringified muscle key. Preserve catalog order for UI options and use translation keys only for display. Follow the project’s type naming convention for the derived unions.
- Walk nested sets for sessions and templates and transform `loadingDistribution` for exercise data. Handle optional fields, empty stores and sparse distributions. Preserve the session store’s existing date encoding and reviver.
- Share one version-aware decoder between local hydration and [file import](../../../../../src/store/persistent-store/file-system.ts). Convert and validate before recording a new version or replacing the live store. Initialize each store’s empty collection when reading the version 0 placeholder created by local storage. For imports, require the expected store key so validation can distinguish sessions, templates, and exercise data. Include a clear path for malformed envelopes, unexpected collection types and unsupported future versions.
- Prefer migrating a store when its key is loaded. Keep writes tied to the file key that was read, including during an account switch. Preserve the source until conversion and replacement succeed, and prevent ordinary writes from overwriting a file whose migration failed.
- Replace numeric coercion and truthiness checks in set editing, Exercise Data and weekly stats with typed comparisons. A left set contributes to the left side, a right set to the right side, and an unsided set contributes to both.
- Ship the migration, runtime changes, enum rule and regression tests in one commit so every new write has a compatible reader.

## Validation

- Use synthetic version 0 and version 1 fixtures for all three stores. Cover all legacy values, including zeros, absent values, empty collections, date payloads, a sparse muscle distribution, corrupt and future-version input, and repeated reads.
- Exercise failure before replacement, retry, and import/export round trips. Verify that a rejected import leaves the existing file and store state intact.
- On the Fold7 emulator, upgrade a disposable seeded install. Check two users and the default store, restart, import legacy and current backups through ImpEx, edit both sides of a set, reopen a template and Exercise Data, and check weekly totals. Run `bun run check`.
