# Update the TypeScript toolchain

## Implementation Notes

- Check each compiler candidate against the lint parser and plugin peer ranges, and align `@types/react` with the runtime React version. [ESLint TypeScript compatibility](../../../specs/2026-12-06-upgrade-eslint-toolchain.md#typescript-compatibility) [TypeScript 7 migration notes](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)

## Validation

- Run compiler and ESLint probes against typed routes, imports, and declarations. Compare diagnostics and `bun run check` on each candidate.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
