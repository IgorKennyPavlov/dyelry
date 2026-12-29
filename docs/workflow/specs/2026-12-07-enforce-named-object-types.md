# Enforce named object types

Give object shapes names beside the component, route, or module that owns the contract. Use `I` for interfaces and `T` for type aliases. Give each nested object shape its own declaration. [Contributor conventions](../../../AGENTS.md)

## ESLint enforcement

`bun run lint` rejects `TSTypeLiteral:not(TSTypeAliasDeclaration > TSTypeLiteral)` in authored `.ts`, `.tsx`, `.cts`, and `.mts` files under `src/`. Named interfaces and direct object type aliases pass. Inline parameter and return annotations, generic arguments, and nested anonymous object shapes produce errors. The existing enum, functional iteration, `attempt`, filename, and import rules retain their coverage. [ESLint configuration](../../../eslint.config.ts)

## Type contracts

Route parameter aliases stay beside their consumers and preserve the required path IDs and optional editor and timer parameters. List item props retain their React Native render item types. `TResult<T>` keeps its `ok` discriminant, generic success value, and `unknown` failure error. Workout persistence keeps the distinct loaded account, session, and exercise shapes used during loading and validation. [Timer params](../../../src/features/workouts/session/timer.tsx) · [Set list item](../../../src/features/workouts/exercises/set-list-item.tsx) · [Attempt result](../../../src/global/attempt.ts) · [Workout store](../../../src/store/persistent-store/create-workout-store.ts) · [Workout decoder](../../../src/store/persistent-store/workout-json.ts)

## Verification

- The inventory at [`b2451e8`](https://github.com/IgorKennyPavlov/dyelry/commit/65f04d2034705ee0832128d2c1fab472f50fe4eb "Same files at 65f04d2034") found 19 anonymous object types across 17 files. All 93 source files checked by ESLint pass after the migration. All 42 implementation fixtures passed, and the existing lint settings matched the base across 21 paths. Independent review observed all 24 expected TS and TSX fixture diagnostics and confirmed that named declarations pass and tooling stays outside the new rule.
- `bun run check` and all 177 Bun tests passed in implementation and independent review. Native TypeScript passed 28 type equality assertions and 46 expected rejections across the 17 changed files. Existing imports and exported names matched the base.
- TypeScript emitted byte-identical JavaScript for all 92 app TypeScript modules against [`b2451e8`](https://github.com/IgorKennyPavlov/dyelry/commit/65f04d2034705ee0832128d2c1fab472f50fe4eb "Same files at 65f04d2034"). Production Expo Babel output matched for all 93 app source modules on Android and iOS. Independent review also matched generated Expo route declarations and all 92 TypeScript JavaScript output hashes against the base.
