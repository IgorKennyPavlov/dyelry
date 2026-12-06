# Use `attempt` helpers for app errors

## Implementation

- Start from the verified persistent-storage implementation. Add shared `attempt` and `attemptAsync` helpers returning a discriminated `TResult` with `ok` and either a `value` or an `unknown` `error`. The async helper invokes the callback inside the boundary and handles both synchronous throws and promise rejections. Use the synchronous helper for synchronous operations and inspect every result where the operation is called.
- Migrate call sites while preserving write order, cleanup, alert text, and error propagation. In particular, preserve the file replacement fallback and which error reaches the caller if restoring the previous file also fails. Document any local exception where native exception handling preserves the cleanup or recovery contract. [Workout persistence](../../../../../src/store/persistent-store/create-workout-store.ts) · [File replacement](../../../../../src/store/persistent-store/workout-files.ts)
- Enable `prefer-attempt` as an error for `src/**/*.{ts,tsx}`. Use TypeScript parser services in that scope to distinguish promise `.catch()` calls from schema methods. Exempt the helpers’ own exception boundaries and keep other exceptions at their individual call sites. [ESLint configuration](../../../../../eslint.config.js)

## Verification

- Cover successful results, synchronous thrown values, and promise rejections. Verify the configured rule flags `try` statements and typed promise `.catch()` while accepting the helpers and Zod’s `.catch()`.
- Run `bun run check` and `bun test`, including storage recovery and backup cases. On Android with disposable data, verify hydration and a failed backup import leave the current workout data available. [Workout migration and recovery tests](../../../../../tests/workout-migration.test.js)
