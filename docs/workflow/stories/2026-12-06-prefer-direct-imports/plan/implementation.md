# Prefer imports from defining modules

## Change

Ban source re-exports and migrate consumers to the modules that define their dependencies. Suggested commit title `Ban re-exports and use direct imports`.

## Implementation Notes

- Inventory re-exports and callers across `src/`. Work through leaf modules before top-level barrels. Import values and types from their defining modules.
- Check indirect module initialization before removing barrels and preserve intentional side-effect imports explicitly. Remove the unused default re-export from [the i18n setup](../../../../../src/global/i18n/i18n.ts) and retain its initialization import in [the app layout](../../../../../src/app/_layout.tsx).
- Use a focused ESLint rule that rejects star, namespace, named, default, and type re-exports, including bindings imported and then exported separately. Allow exports of locally defined values and types, including the default exports of Expo Router route components.
- Document the rule in [the contributor guidance](../../../../../AGENTS.md).
- Run this cleanup after the type-only imports and filename changes to reduce repeated path edits.

## Validation

- Verify the lint rule rejects re-exports and accepts locally defined exports. Check for stale barrel paths.
- Run `bun run check` and boot Android. Verify default tabs, editor navigation, locale loading, and store hydration.
