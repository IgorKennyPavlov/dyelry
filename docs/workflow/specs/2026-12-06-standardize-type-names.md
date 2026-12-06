# Standardize interface and type names

DYELry interfaces use `I` followed by a PascalCase name, such as `ISessionProps`. Type aliases use `T` followed by a PascalCase name, such as `TInterval`. The name after the prefix starts with a letter. ESLint reports violations as errors in `.ts` and `.tsx` files through the `interface` and `typeAlias` selectors of `@typescript-eslint/naming-convention`. [ESLint configuration](../../../eslint.config.js) [Shared interfaces](../../../src/global/types.ts) [Helper types](../../../src/global/helpers.ts)

The rule applies to project interface and type alias declarations. Library types can be imported under their published names. If a library requires a specific local declaration name, identify the library and explain the requirement at the declaration. Scope any necessary ESLint suppression to that declaration. [Contributor guidance](../../../AGENTS.md)

## Verification

- ESLint accepted compliant names and identifiers outside the rule's scope. In both `.ts` and `.tsx`, it rejected examples with missing, swapped, or bare prefixes, invalid casing, underscores, or digits immediately after the prefix.
- The migration renamed 23 interfaces and 6 type aliases. Review confirmed that the changes in all 29 source files were limited to type declarations and their references. No library spelling exceptions were needed.
- The Android runtime check compared Expo Babel output before and after the renames. Independent review confirmed byte-identical JavaScript for all 29 changed source files.
- `bun run check` passed TypeScript, ESLint, and Prettier, including during independent review. [Local checks](2026-12-06-unify-local-checks.md)
