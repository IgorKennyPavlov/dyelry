# Refresh Prettier and its formatting baseline

DYELry pins Prettier `3.10.3` as a development dependency. The December 28 update required no source reformatting. The root configuration sets `singleQuote: true`, `semi: false`, `trailingComma: "all"`, and `printWidth: 150`. Both `bun run format` and `bun run format:check` cover `src/**/*.{ts,tsx}` and the tooling and test files in the local check scope. ESLint uses the same configuration and reports `prettier/prettier` at warning severity. [Manifest](../../../package.json) [Lockfile](../../../bun.lock) [Prettier configuration](../../../.prettierrc.json) [ESLint configuration](../../../eslint.config.ts) [Local check scope](2026-12-06-unify-local-checks.md)

## December 7 release selection

Prettier `3.10.1` was published on November 12, 2026 and was the newest stable 3.x release that met DYELry’s 14-day minimum on December 7. Prettier `3.10.2` was published on December 3 and would have reached the 14-day cutoff on December 17 at 13:35:33 Tashkent time. [Release-age policy](../../../bunfig.toml) [npm registry metadata](https://registry.npmjs.org/prettier) [Prettier 3.10.1 release](https://github.com/prettier/prettier/releases/tag/3.10.1)

## Verification

- Both full formatting passes left the 83 tracked TS and TSX files byte-identical to base revision [`8a0005e`](https://github.com/IgorKennyPavlov/dyelry/commit/3a615abe9f0a7cc21029328842abf64a0c1d7b84 "Same files at 3a615abe9f"). Fresh Prettier `3.10.1` output from that revision matched the worktree for all 83 files. The upgrade produced zero source changes.
- The CLI rejected a deliberately misformatted TSX fixture and ESLint reported four `prettier/prettier` warnings. ESLint’s dry-run fix matched the CLI output byte-for-byte. Both checks accepted the result, including the inline type comment and no-semicolon style.
- The frozen install passed with Bun `1.4.2`. With Node.js `26.14.0` on PATH, `bun run check` passed with zero lint warnings, and all 89 Bun tests passed. The whitespace check passed.
- The base and updated lockfiles returned the same 37 advisory records from `bun audit --json`. Prettier had zero findings.
