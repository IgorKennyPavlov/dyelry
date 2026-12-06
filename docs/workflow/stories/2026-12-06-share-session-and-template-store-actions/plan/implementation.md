# Share session and template store actions

## Implementation

- Define the common state and actions once, keyed by `SESSIONS` or `TEMPLATES`. Use the existing workout types and Immer mutation patterns. Preserve array initialization, partial edits, and missing-ID behavior.
- Use the shared initializer from both hook modules. Keep the existing persistence wrapper responsible for loading, account routing, writes, recovery, and backups. Exercise Data continues using its own actions. [Persistence wrapper](../../../../../src/store/persistent-store/create-workout-store.ts) · [Store keys](../../../../../src/store/keys.ts)

## Verification

- Run `bun run check` and `bun test`. Exercise the shared actions through both hooks, including creating the first exercise and set, editing and deleting nested records, missing IDs, and clearing one collection while the other remains populated.
- Verify the existing profile and backup round trips. On Android, edit and reopen a session and a template through their normal screens. [Workout migration tests](../../../../../tests/workout-migration.test.ts)
