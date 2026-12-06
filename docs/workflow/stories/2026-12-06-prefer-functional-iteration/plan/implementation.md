# Prefer functional iteration

## Implementation

- Inventory `for`, `for...in`, `for...of`, and `for await...of` again at implementation so changes from intervening stories are covered.
- Use the collection method that fits each loop. Use `map` for transformation, `filter` for selection, `find` or `some` when traversal can stop early, `reduce` for a straightforward accumulation, and `forEach` for simple synchronous effects. [Weekly stats](../../../../../src/features/stats/weekly-stats.ts)
- For workout validation and storage recovery, preserve incremental traversal where the code currently processes items one at a time. A callback traversal can visit each nested set in order and propagate the first failure. Preserve storage write and rollback order, including sequential effects. [Workout decoder](../../../../../src/store/persistent-store/workout-json.ts) · [Store files](../../../../../src/store/persistent-store/store-files.ts)
- Report every covered `for` form as an ESLint error across authored JS and TS under `src/`, with no directory exemptions or local suppressions. Document the convention in [AGENTS.md](../../../../../AGENTS.md). [ESLint configuration](../../../../../eslint.config.js)

## Verification

- Exercise the configured rule with ordinary collection methods and each covered `for` form, including `for await...of`. Verify the migrated source contains no covered loops, scope exemptions, or rule suppressions. Confirm the existing enum and re-export checks still apply.
- Run `bun run check` and `bun test`. Check version 0 and version 1 workout data, import and profile deletion recovery, and weekly totals. [Workout and recovery tests](../../../../../tests/workout-migration.test.ts)
