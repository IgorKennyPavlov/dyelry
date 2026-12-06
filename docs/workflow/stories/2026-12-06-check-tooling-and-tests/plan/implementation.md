# Include tooling and tests in lint and formatting checks

## Implementation

- Extend both command pairs in [package.json](../../../../../package.json). Target the tracked root configs and declaration file explicitly. Include JavaScript and TypeScript rule and test files under `eslint-rules/` and `tests/` so the TypeScript follow-up stays covered.
- Configure the relevant CommonJS files for their Node environment, including `__dirname`. Keep the Bun workout tests on their existing module settings. Apply the established formatting and resolve remaining lint diagnostics. Update the [command reference](../../../../../README.md#development-workflow) and [local check spec](../../../specs/2026-12-06-unify-local-checks.md).

## Verification

- Run `bun run check` and `bun test`. Verify the lint and formatting commands include the listed root files, local rules, tests, and existing app inputs.
- In a disposable checkout, introduce a lint issue and a formatting deviation outside `src/`. Confirm `bun run check` fails at the expected stage without editing files and that each fix command targets the same scope as its check.
