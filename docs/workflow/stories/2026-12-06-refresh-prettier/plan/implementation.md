# Refresh Prettier and its formatting baseline

## Implementation Notes

- Read the [Prettier 3.9 notes](https://prettier.io/blog/2026/06/27/3.9.0.html) and [3.10.1 release](https://github.com/prettier/prettier/releases/tag/3.10.1). Review modules with JSX and comments under the configured no-semicolon style.

## Validation

- Run formatting twice to confirm the output is stable. Run lint, type checks, and `bun run check` after inspecting the mechanical diff.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
