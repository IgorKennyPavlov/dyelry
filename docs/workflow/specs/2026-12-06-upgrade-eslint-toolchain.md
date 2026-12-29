# Upgrade the ESLint toolchain

DYELry pins ESLint `10.17.0`, Universe `16.1.2`, React Hooks `7.1.1`, and `@eslint/compat` `2.1.1`. All 312 effective rules for `src/app/root-stack.tsx` matched the previous configuration on December 28 with Node.js `26.14.0`. [Manifest](../../../package.json) [Lockfile](../../../bun.lock) [Release-age policy](../../../bunfig.toml) [Local Node.js version](../../../README.md#build)

## Effective lint scope

`bun run lint` and `bun run fix` cover `src/`, the root tooling files, local rules, and tests. The root flat config applies environment settings to the relevant tooling and test files. [Local check scope](2026-12-06-unify-local-checks.md) [ESLint configuration](../../../eslint.config.ts)

| Rules | Scope and severity |
| --- | --- |
| Chained parent imports and re-exports | Errors in JS, JSX, TS, and TSX under `src/`. One parent hop is allowed and paths starting with `../../` use the `@/` alias. Export locally defined values and types. |
| File length | An error after 300 lines in TS and TSX under `src/`, counting blank lines and comments. |
| Enums, type names, and type-only imports | Errors in TS and TSX. Use a const catalog and derived union for enums, `I` for interfaces, `T` for type aliases, and `import type` for type-only imports. |
| React Hooks | `rules-of-hooks` is an error. `exhaustive-deps` is a warning in JS, JSX, TS, and TSX. DYELry filters the extra React Compiler rules from Universe’s Hooks preset. |
| Prettier, import names, and restricted globals | `prettier/prettier`, `import/no-named-as-default`, and `no-shadow-restricted-names` are warnings. `reportGlobalThis: false` retains the ESLint 9 behavior for local declarations named `globalThis`. |

## Plugin compatibility

ESLint’s official `fixupConfigRules` wraps Universe’s native flat config and adapts inherited plugin rules to the current rule context API. `eslint-plugin-react` calls `context.getFilename`, which ESLint 10 removed. An unwrapped run crashed while loading a React rule. Universe’s `eslint-plugin-react` `7.37.5` and `eslint-plugin-import` `2.32.0` declare peer support through ESLint 9. The wrapped plugins passed DYELry’s checks and probes under ESLint 10. [ESLint compatibility utilities](https://eslint.org/blog/2024/05/eslint-compatibility-utilities/#fixing-an-imported-configuration) [ESLint 10 migration guide](https://eslint.org/docs/latest/use/migrate-to-10.0.0#removal-of-deprecated-context-members)

The re-export test verifies the precise column and span of the exported binding. ESLint 10 removed `LintMessage.nodeType`. [Re-export tests](../../../eslint-rules/no-re-exports.test.ts) [ESLint diagnostic changes](https://eslint.org/docs/latest/use/migrate-to-10.0.0#removal-of-nodetype-property-in-lintmessage-objects)

## TypeScript compatibility

Universe resolves `@typescript-eslint/parser` and `@typescript-eslint/eslint-plugin` at `8.76.0`, matching the direct `@typescript-eslint/utils` pin. Both accept ESLint 10 and a TypeScript JavaScript API in `>=4.8.4 <6.1.0`. The `typescript` alias supplies the supported 6.0.3 API for linting. `bun run type-check` uses the separate TypeScript 7.1.2 compiler. [TypeScript compiler and API](2026-12-06-upgrade-typescript-toolchain.md#compiler-and-eslint) [Lockfile](../../../bun.lock)

## December 7 dependency audit

The December 7, 2026 `bun audit --json` comparison moved from 36 to 37 findings. The added low-severity advisory affects `minimatch` `11.0.9`, resolved by ESLint and `@eslint/config-array` through `^11.0.5` and by `typescript-estree` through `^11.0.1`. All three ranges admit the fix in `11.0.10`, which meets the release minimum on December 15, 2026 at 00:39 Tashkent time. [Minimatch advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w) [Registry metadata](https://registry.npmjs.org/minimatch)

The 36 baseline findings persisted at that review. ESLint `10.15.0` and `@expo/spawn-async` `1.7.2` both resolve `cross-spawn` `7.0.6`. [Advisory follow-up](2026-12-06-remediate-locked-dependency-advisories.md#remaining-critical-and-high-findings)

## Verification

- The full effective configs matched across nine representative file paths, including TypeScript, an Expo TSX route, synthetic source JS, and tooling JS. Differences were parser and plugin version metadata plus equivalent options. `comma-dangle` is off, `object-shorthand` and `radix` use `always`, and ESLint 10 serializes three existing `false` defaults for `no-unused-vars`. Hooks reports `7.0.0` in its plugin metadata while Universe resolves package `7.1.1`.
- The two runs covered the same 83 source files and reported zero diagnostics. A suppressed import warning matched aside from the retired `nodeType` field. All 32 implementation probes and 15 independent probes matched in diagnostics. The probes covered local rule and file scope, React Hooks, React imports and JSX, Prettier, and restricted globals.
- All 42 newly locked versions matched registry integrity metadata and met the release minimum. Independent review matched all 1,969 checked app dependency resolution paths.
- Frozen installs, `bun run check`, and all 89 Bun tests passed through normal invocation and with official Node.js `26.14.0` on PATH. The 37 re-export tests also passed directly with that Node.js version.
