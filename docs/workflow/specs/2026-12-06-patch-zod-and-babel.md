# Patch Zod and Babel security advisories

DYELry uses Zod for form and workout backup validation and Babel 7 for the Expo SDK 58 compiler. Each package has an exact direct pin and one resolved copy in the Bun lockfile. [Package manifest](../../../package.json) [Lockfile](../../../bun.lock) [Form schemas](../../../src/shared/schemas.ts) [Workout backup contract](2026-12-06-migrate-persisted-enums.md#validation-and-recovery)

| Package | Exact pin | Patched floor | Pin published (UTC) |
| --- | --- | --- | --- |
| Zod | `4.6.7` | [`4.6.6`](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) | [2026-10-12](https://registry.npmjs.org/zod) |
| `@babel/core` | `7.29.21` | [`7.29.6`](https://github.com/advisories/GHSA-4x5r-pxfx-6jf8) | [2026-12-18](https://registry.npmjs.org/@babel%2fcore) |

## December 6 dependency selection

Babel `7.29.13` was the newest stable Babel 7 release that met the project's 14-day minimum on December 6, 2026. It satisfies the `^7.20.0` range from `@expo/metro-config` `54.0.14` and the `^7.25.2` ranges from Metro `0.83.3` and `@react-native/babel-preset` `0.81.5`. Expo `54.0.33` uses `babel-preset-expo` `54.0.10`. [Babel registry metadata](https://registry.npmjs.org/@babel%2fcore) [Lockfile](../../../bun.lock)

## Verification

- On December 6, 2026, `bun audit --json` found 187 advisories before the patch and 185 afterward. Only the two targeted advisories cleared. The remaining findings cover 29 other packages. The lockfile changes cover 17 packages in the two dependency graphs, all of which met the 14-day minimum and matched npm integrity metadata.
- A frozen Bun install and `bun run check` passed with Bun `1.4.2` and Node `24.23.0`. All 39 workout tests and 37 ESLint rule tests passed. Form smoke checks exercised accepted and rejected inputs across all five schemas. [Workout tests](../../../tests/integration/workout-migration.test.ts) [ESLint rule tests](../../../eslint-rules/no-re-exports.test.ts)
- Expo exported an Android production bundle with Metro, and the exported `.hbc` file was verified as Hermes bytecode version 96.
