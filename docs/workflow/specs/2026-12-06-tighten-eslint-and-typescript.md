# Tighten ESLint and TypeScript checks

DYELry extends the Universe native ESLint preset and reports these rules as errors. [ESLint configuration](../../../eslint.config.js)

| Rule | Scope | Requirement |
| --- | --- | --- |
| `eqeqeq` | `.js`, `.jsx`, `.ts`, and `.tsx` | Use `===` and `!==` with the `always` option. |
| `@typescript-eslint/array-type` | `.ts` and `.tsx` | Use array shorthand such as `string[]`. |
| `@typescript-eslint/no-unused-vars` | `.ts` and `.tsx` | Report unused declarations using the preset’s TypeScript rule and options. The core `no-unused-vars` rule is off for these files. |
| `max-lines` | `.ts` and `.tsx` under `src/` | Allow up to 300 lines, including blank lines and comments. |

TypeScript enables `noUnusedLocals` and `noUnusedParameters`. The compiler reports unused parameters and accepts underscore-prefixed placeholders. [TypeScript configuration](../../../tsconfig.json)

The two-argument session JSON reviver names its unused key `_key`. The session store persists `start` and `end` with the existing `revivingType: 'data'` wrapper and restores them as `Date` objects when reading. [Session store](../../../src/store/persistent-store/sessions-store.ts)

## Verification

- `bun run check` passed with Bun 1.4.2. [Local checks](2026-12-06-unify-local-checks.md)
- `eslint --print-config` confirmed all four error rules and the native preset settings on a component and an Expo route. Lint probes rejected loose equality, generic array syntax, and an unused local. The line limit accepted 300 lines and rejected 301 when the extra line was blank or a comment. The cap applied only to source TypeScript.
- A compiler probe reported an unused local and an unused parameter and accepted an underscore-prefixed placeholder.
- With in-memory file storage, the session store read existing dates, round-tripped newly persisted dates, and produced JSON that matched the base commit byte for byte.
