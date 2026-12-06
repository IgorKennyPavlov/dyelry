# Require explicit type-only imports

## Change

Suggested commit title `Use explicit type-only imports`.

## Implementation Notes

- Run a targeted ESLint dry run against [eslint.config.js](../../../../../eslint.config.js) with the rule enabled, then apply fixes limited to the intended rule.
- Review mixed type/value imports and verify that any module loaded for side effects retains an explicit runtime import.

## Validation

- Run `bun run check` and boot the Android app to confirm Metro still loads the affected modules.
