# Prefer imports from defining modules

## Change

Suggested commit title `Replace internal barrels with direct imports`.

## Implementation Notes

- Resolve [the re-export question](../questions.md) first. Inventory callers and work through leaf modules before top-level barrels.
- Check indirect module initialization from store and global barrels before removing them. Preserve intentional side-effect imports explicitly.
- Run this cleanup after the type-only imports and filename changes to reduce repeated path edits.

## Validation

- Run `bun run check`, inspect the remaining re-export statements, and boot Android. Verify default tabs, editor navigation, locale loading, and store hydration.
