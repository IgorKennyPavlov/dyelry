# Unify local checks

`bun run check` is DYELry’s read-only local validation command. It runs `type-check` (TypeScript with `--noEmit`), `lint` (ESLint), and `format:check` (Prettier in check mode) in that order. It stops at the first failing check and returns a nonzero exit status. [Package scripts](../../../package.json)

`bun run lint` and `bun run fix` target `src/`. `bun run format:check` and `bun run format` target `.ts` and `.tsx` files under `src/` and use DYELry’s Prettier configuration. All four commands also target `eslint.config.js`, `babel.config.js`, `metro.config.js`, `tailwind.config.ts`, `nativewind-env.d.ts`, and `.js` and `.ts` files under `eslint-rules/` and `tests/`. Run `bun run format` to apply Prettier formatting and `bun run fix` to apply ESLint fixes. [Source formatting rules](2026-12-06-source-formatting.md) [Local command reference](../../../README.md#development-workflow)

## Verification

The original `bun run check` verification passed locally with Bun 1.4.2 and left worktree files unchanged. In disposable copies, a type error, an ESLint rule violation, and a formatting deviation each caused a nonzero exit at the expected stage and left files unchanged. The explicit `format` and `fix` commands each corrected the formatting deviation.

The tooling and test scope spec records verification for the expanded inputs. [Verification](2026-12-06-check-tooling-and-tests.md#verification)
