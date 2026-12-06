# Convert local rules and tests to TypeScript

## Implementation

- Convert the rule and tests using ESLint’s rule types and explicit types for fixtures and mocks where inference is insufficient. Verify the moved files are included in TypeScript, ESLint, and Prettier. Update links and commands that name their old paths. [TypeScript configuration](../../../../../tsconfig.json)
- Update the import from the JavaScript [ESLint config](../../../../../eslint.config.js) to the typed rule, using a loading path supported by both the intended Node runtime and Bun. Keep TypeScript syntax at that boundary compatible with the loader. Preserve the existing rule name and registration.

## Verification

- Run `bun run check` and `bun test`. Confirm the converted tests retain their coverage of rule behavior, backup round trips, account isolation, and file recovery.
- Invoke the installed ESLint CLI through Node with the project config. Verify the rule accepts a valid module and rejects a re-export through the normal lint entry point.
