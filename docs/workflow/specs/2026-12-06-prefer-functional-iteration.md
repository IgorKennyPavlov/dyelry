# Prefer functional iteration

Use collection methods that express the operation. Use `map` to transform, `filter` to select, `find` or `some` to stop at a match, `reduce` to accumulate, and `forEach` for ordered synchronous effects. [Project conventions](../../../AGENTS.md)

## ESLint enforcement

`no-restricted-syntax` rejects `for`, `for...in`, `for...of`, and `for await...of` throughout authored `src/`. It covers `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts`, and `.mts`, including the TypeScript Android appearance plugin. Tests and tooling may use loops. The enum, re-export, `attempt`, and chained parent import checks retain their existing coverage. [ESLint configuration](../../../eslint.config.ts) · [Android appearance plugin](../../../src/global/appearance/with-android-appearance.ts)

## Traversal behavior

- Workout validation and date revival visit sessions, exercises, and sets in order. For Sessions and Templates, schema validation runs before value migration. Set migration checks `feels` before `side` and stops at the first invalid value. Exercise Data validates entries and loading distribution values in `Object.entries` order. [Workout decoder](../../../src/store/persistent-store/workout-json.ts) · [Workout file version 2](2026-12-07-track-tension-time.md#workout-file-version-2)
- Profile deletion stages and verifies the backups before publishing the recovery marker and removing originals. Recovery visits one file at a time in cache-before-documents order, checking pending, previous, and current files for each collection. An error stops recovery at the current file and leaves the marker for retry. Profile switching loads Sessions, Templates, and Exercise Data in that order. [Store files](../../../src/store/persistent-store/store-files.ts) · [Hydration](../../../src/global/hooks/use-hydrated.ts)
- Period totals sum contributions before display rounding. Results are sorted by set count, with tied entries in muscle catalog order. [Progress metrics](2026-12-07-track-tension-time.md#progress-metrics)

## Verification

- The AST inventory covered 93 authored files. The base at [`e1e9ba7`](https://github.com/IgorKennyPavlov/dyelry/commit/7873447f74b72dbe800ea7af6c475e7267c14ffd "Same files at 7873447f74") contained 22 synchronous `for...of` statements across six files. The implemented source contains none of the four forbidden forms. The configured linter issued 32 expected diagnostics across the eight file extensions and accepted functional methods and loops outside `src/` in the tooling and test probes.
- `bun run check` and all 122 tests passed. Independent review matched base and candidate runtime hashes for 103 decoding, timestamp, and weekly totals cases. Five independent storage probes matched write and rollback order and error identity. Additional failure probes matched recovery operation traces and saved bytes through retry. [Local checks](2026-12-06-unify-local-checks.md) · [Workout and recovery tests](../../../tests/integration/workout-migration.test.ts)
- Signed standalone Expo SDK 58 builds matched on seven screens and four saved-file checkpoints on a disposable Android API 36 Fold7. Both rejected an invalid nested set before confirmation and preserved all seven seeded files. Confirming a valid version 0 Sessions backup wrote the expected version 1 bytes to the captured profile. Both source backups retained their bytes. The import persisted across a cold launch, and switching profiles opened the other profile's Sessions list. The candidate APK SHA-256 was `f519c965c85645be55328873a726bb10694ebc6be91d7b731b25497beda402bf`.
