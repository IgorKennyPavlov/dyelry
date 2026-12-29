# Prefer imports from defining modules

Source code under `src/` imports values and types directly from their defining modules. The migration removed 16 pass-through modules and preserved explicit type-only imports. [Contributor guidance](../../../AGENTS.md)

ESLint rejects star, namespace, named, default, and type re-exports in JavaScript and TypeScript source. It catches imported bindings exported in a separate statement and member access rooted in imports, including nested access, bracket notation, and optional chaining. Local declarations, members of local objects, and values computed by calls can be exported. [ESLint configuration](../../../eslint.config.ts) [Rule implementation](../../../eslint-rules/no-re-exports.ts)

The root layout loads the stylesheet and initializes i18n through bare imports. The hydration hook imports the user, session, template, and exercise-data stores from their defining modules. Expo Router route paths are preserved. [App layout](../../../src/app/root-stack.tsx) [Hydration hook](../../../src/shared/hooks/use-hydrated.ts)

## Verification

- `bun run check` and all 37 cases in `node --test eslint-rules/no-re-exports.test.ts` passed. Independent review passed 22 syntax probes and confirmed that 228 local symbol bindings resolve to their original definitions and that bare imports and route paths match the base. [Local checks](2026-12-06-unify-local-checks.md) [Rule tests](../../../eslint-rules/no-re-exports.test.ts)
- The Android Metro source map matched the worktree source and included all 27 Expo Router files, both locale dictionaries, compiled CSS, and all four persisted stores. It excluded all 16 removed barrels.
- Expo Go on `emulator-5554` cold-launched to Session List with the saved profile and session. All five tabs opened, and the session, template, exercise, and exercise-data editors opened and closed without saving drafts. All four stores reported successful hydration. The selected profile had saved exercise data and an empty template store. The Session List rendered in English and Russian, and the original English locale and profile were confirmed at the end of the check.
