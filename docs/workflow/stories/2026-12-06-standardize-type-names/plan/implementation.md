# Standardize interface and type names

## Change

Require PascalCase interface names with an `I` prefix and PascalCase type alias names with a `T` prefix. Suggested commit title `Require interface and type alias prefixes`.

## Implementation Notes

- Configure `@typescript-eslint/naming-convention` for the `interface` and `typeAlias` selectors in the existing TypeScript ESLint config. Keep the installed parser and preset.
- Rename DYELry declarations and update their exports, imports, and other type references. Imported library type names are references to external declarations.
- If an external library requires a DYELry declaration to have a specific name, place a comment next to it naming the library and explaining that requirement. If ESLint flags the required name, use a suppression scoped to that declaration and put the explanation in the suppression comment.
- Document both prefixes and the exception rule in [the contributor guidance](../../../../../AGENTS.md).

## Validation

- Verify that ESLint accepts correctly prefixed interfaces and aliases and rejects unprefixed ones. Review any exceptions against the external library’s naming requirement.
- Run `bun run check` and review source changes for type-level renames and any necessary exception comments.
