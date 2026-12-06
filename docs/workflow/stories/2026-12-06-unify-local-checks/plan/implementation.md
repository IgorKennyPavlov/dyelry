# Unify local checks

## Change

Suggested commit title `Add a single Bun check command`.

## Implementation Notes

- Start from the formatter story’s passing baseline. Keep the package scripts small and reuse existing entry points.
- Use the same source glob for Prettier check and write. Document the commands in the root README.

## Validation

- Run `bun run check` and confirm the working tree is unchanged by the command.
- In disposable scratch copies of the affected source, try one known error per check and verify the aggregate command fails. Confirm the explicit write command fixes a formatting-only deviation.
