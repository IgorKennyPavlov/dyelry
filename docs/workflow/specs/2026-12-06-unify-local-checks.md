# Unify local checks

`bun run check` is DYELry’s read-only local validation command. It runs `type-check` (TypeScript with `--noEmit`), `lint` (ESLint on `src/`), and `format:check` (Prettier in check mode) in that order. It stops at the first failing check and returns a nonzero exit status. [Package scripts](../../../package.json)

`bun run format:check` and `bun run format` both target `.ts` and `.tsx` files under `src/` and use DYELry’s Prettier configuration. Run `bun run format` to apply Prettier formatting and `bun run fix` to apply ESLint fixes. [Source formatting rules](2026-12-06-source-formatting.md) [Local command reference](../../../README.md#development-workflow)

## Verification

`bun run check` passed locally with Bun 1.4.2 and left worktree files unchanged. In disposable copies, a type error, an ESLint rule violation, and a formatting deviation each caused a nonzero exit at the expected stage and left files unchanged. Both Prettier commands included TypeScript and TSX files under `src/` and excluded JavaScript inside `src/` and TypeScript outside it. The explicit `format` and `fix` commands each corrected the formatting deviation.
