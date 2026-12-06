# Convert local rules and tests to TypeScript

## Implementation

- Convert the rules and tests using ESLint’s rule types and explicit types for fixtures and mocks where inference is insufficient. Verify the moved files are included in TypeScript, ESLint, and Prettier. Update links and commands that name their old paths. [TypeScript configuration](../../../../../tsconfig.json)
- Update the imports from the JavaScript ESLint config to the typed rules, using a loading path supported by both the intended Node runtime and Bun. Keep TypeScript syntax at that boundary compatible with the loader. Preserve the existing rule names and registrations. [ESLint config](../../../../../eslint.config.js)

## Verification

- Run `bun run check` and `bun test`. Confirm the converted tests retain their coverage of rule behavior, backup round trips, account isolation, and file recovery.
- Invoke the installed ESLint CLI through Node with the project config. Verify that valid imports and exports pass and that re-exports and chained parent imports fail through the normal lint entry point. [Re-export rule contract](../../../specs/2026-12-06-prefer-direct-imports.md) · [Chained parent import rule contract](../../../specs/2026-12-06-colocate-components-and-alias-imports.md#import-paths)
