# Upgrade the ESLint toolchain

## Implementation Notes

- Follow the [ESLint 10 migration guide](https://eslint.org/docs/latest/use/migrate-to-10.0.0). Compare `eslint --print-config` before and after. Check the type-name prefixes, type-only import rule, re-export ban, source file length, React Hooks rules, and Prettier integration.

## Validation

- Run positive and negative probes for the local rules and run `bun run check` across the repo. Review the lockfile and check that the chosen Node version supports ESLint 10.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
