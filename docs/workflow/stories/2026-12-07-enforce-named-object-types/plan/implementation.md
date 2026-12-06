# Enforce named object types

## Implementation

- Add `TSTypeLiteral:not(TSTypeAliasDeclaration > TSTypeLiteral)` as an error selector in the existing TypeScript `no-restricted-syntax` rule. Retain the existing restrictions. [ESLint configuration](../../../../../eslint.config.js)
- Rerun the inventory at implementation. Name each object type near its owner and reuse an existing type where it already represents the same contract. Preserve generic parameters, optional fields, and modifiers. Extract a nested shape into its own declaration where needed. [Example storage types](../../../../../src/store/persistent-store/workout-json.ts)
- Record the convention in [AGENTS.md](../../../../../AGENTS.md).

## Verification

- Verify ESLint rejects inline props, inline object generic arguments, and anonymous nested object shapes. Check that named interfaces and direct object aliases pass. Exercise the existing enum restriction alongside the new selector.
- Run `bun run check` and `bun test`. Review the source diff for type-only changes and confirm the normal lint command reports no inline object types.
