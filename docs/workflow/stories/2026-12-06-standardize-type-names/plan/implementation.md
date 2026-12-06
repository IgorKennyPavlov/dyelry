# Standardize interface and type names

## Change

Suggested commit title `Apply the agreed TypeScript naming convention`.

## Implementation Notes

- Resolve [the naming question](../questions.md) first. If adopted, restrict the lint configuration to the agreed selectors and apply names consistently across exports, imports and type references.
- Keep the installed ESLint parser and preset. Use the rule’s selector options for the naming policy.

## Validation

- If prefixes are adopted, run `bun run check` and review the diff for type-name-only edits.
