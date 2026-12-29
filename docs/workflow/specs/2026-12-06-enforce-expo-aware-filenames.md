# Enforce kebab-case source filenames

`bun run lint` reports a non-fixable `dyelry/filename-kebab-case` error for an invalid authored filename under `src/`. It covers `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts`, and `.mts`. An ordinary basename uses lowercase letters and digits with single hyphens between segments. The rule checks the name before the language extension, an optional `.android`, `.ios`, `.native`, or `.web` platform suffix, and a TypeScript declaration suffix where applicable. [Contributor conventions](../../../AGENTS.md) · [ESLint configuration](../../../eslint.config.ts) · [Filename rule](../../../eslint-rules/filename-kebab-case.ts)

Screens and navigators use the ordinary rule, including under `src/app/`. The [filename tests](../../../eslint-rules/filename-kebab-case.test.ts) exercise both valid names and the former routing exceptions.

## Verification

- `bun run check` and all 177 Bun tests passed. The normal `bun run lint` command accepted 18 temporary files and issued one filename error each for 19 invalid names. Independent review confirmed 53 filename probes through configured ESLint, including all eight extensions, suffixes, reserved route names, and lookalike directories. Existing rule settings matched the base across the eight extensions. [Filename tests](../../../eslint-rules/filename-kebab-case.test.ts)
- Expo Router 58.0.32 resolved the supported conventions. The 24 tracked route files and regenerated `router.d.ts` matched the base byte for byte. Independent review confirmed that 21 route parser cases preserved their paths, source files, and parameters.
