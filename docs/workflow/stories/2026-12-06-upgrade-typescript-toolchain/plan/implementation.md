# Update the TypeScript toolchain

## Implementation Notes

- Use the [TypeScript 7 release and migration notes](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/). Coordinate after the lint tooling update and align `@types/react` with the runtime React version.

## Validation

- Run compiler and ESLint probes against typed routes, imports, and declarations. Compare diagnostics and `bun run check` on each candidate.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
