# Share session and template store actions

The session and template hooks use one typed initializer for their ten workout, exercise, and set actions. `useSessionsStore` exposes the `sessions` collection and `useTemplatesStore` exposes the `templates` collection. The nine actions for adding, editing, and deleting records return a typed outcome. The clear action is typed as `void`. [Session hook](../../../src/store/persistent-store/sessions-store.ts) [Template hook](../../../src/store/persistent-store/templates-store.ts) [Shared initializer](../../../src/store/persistent-store/create-session-store.ts)

## Mutation and persistence contracts

- Adding the first exercise or set initializes its parent’s optional array. Partial edits preserve fields outside the edit. Mutations with missing targets or parents return failure and preserve the live state and file. Clearing a collection replaces its array even when it is already empty. [Workout write outcomes](2026-12-07-navigate-after-successful-workout-writes.md) [Shared initializer](../../../src/store/persistent-store/create-session-store.ts)
- The persistence wrapper loads and writes each collection under its existing key for the active profile. It publishes the file before updating live state, and a failed write preserves the previous data. Loading, recovery, and versioned backups follow the existing storage contracts. Exercise Data uses its own actions. [Persistence wrapper](../../../src/store/persistent-store/create-workout-store.ts) [Persistent storage](2026-12-06-move-workout-data-to-documents.md) [Workout format](2026-12-07-track-tension-time.md#workout-file-version-2)

## Verification

These checks describe the original shared-action refactor.

- The frozen Bun install, `bun run check`, all 93 Bun tests, and `git diff --check` passed. The four new store tests also passed against the original hooks. Bun verified backup round trips for both collections. Independent review repeated the full checks and matched live state, exact file bytes, filesystem operations, and alerts across 38 baseline and refactored operations. [Workout tests](../../../tests/integration/workout-migration.test.ts)
- On a disposable API 36 Fold7 running Expo Go 58.0.6, both normal editors saved edits that reopened after a cold restart. Denying collection directory writes produced an error in each editor and preserved the SHA-256 hashes of all ten fixture files. Switching between the two synthetic profiles showed their own sessions and templates and preserved all nine workout files byte for byte.
- ImpEx exported the exact saved JSON for both collections to a local share receiver. Clearing either collection changed only the active profile’s file for that collection. Expo Go’s file-system module denied read access to the file returned by DocumentPicker, preventing a native import round trip in this run. The original revision produced the same error byte for byte, and both attempts preserved their destination files. The SDK 58 upgrade previously verified standalone Android picker round trips. [SDK 58 native verification](2026-12-06-upgrade-expo-sdk-and-native-dependencies.md#native-verification)
