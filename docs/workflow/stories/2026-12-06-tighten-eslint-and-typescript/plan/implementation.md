# Tighten ESLint and TypeScript checks

## Change

Suggested commit title `Tighten native lint and TypeScript checks`.

## Implementation Notes

- Prefer the existing TypeScript-aware rule to enabling the core unused-variable rule a second time on the same files.
- Retain the JSON reviver’s two-argument callback signature. Use an underscore-prefixed placeholder if the configured unused checks accept it.
- If the line limit finds a violation after formatting, inspect its size and find a cohesive split only if needed.

## Validation

- Use ESLint’s `--print-config` for a regular component and an Expo route. Verify the rule settings and the native preset are active.
- Run `bun run check`.
