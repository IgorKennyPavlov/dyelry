# Update the TypeScript toolchain

## Compiler and ESLint

`bun run type-check` runs TypeScript `7.0.2` with `--noEmit`. The `typescript-native` alias pins that release, and the script invokes `node ./node_modules/typescript-native/bin/tsc` directly because Bun `1.4.2` can link the unqualified `tsc` command to TypeScript 6. [Package scripts and pins](../../../package.json) [Local checks](2026-12-06-unify-local-checks.md)

The `typescript` alias pins `@typescript/typescript6@6.0.2`. It supplies the TypeScript `6.0.3` JavaScript API to ESLint and exposes `bun run tsc6 --noEmit` for checking with the compatibility compiler. TypeScript 7.0 ships without that API, so putting it at `typescript` causes ESLint to fail at startup. DYELry uses the `typescript-native` name because the installed parser’s optional `@typescript/native` peer targets the experimental TypeScript 7.1 API. [Microsoft’s side-by-side setup](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-60) [ESLint TypeScript compatibility](2026-12-06-upgrade-eslint-toolchain.md#typescript-compatibility) [Lockfile](../../../bun.lock)

## Expo and React declarations

The project extends `expo/tsconfig.base`, enables strict and unused declaration checks, and includes Expo Router’s generated declarations under `.expo/types/`. `compilerOptions.types` explicitly loads `expo/types` for CSS imports and Metro’s `module` declaration before Expo generates `expo-env.d.ts`. React `19.1.0` uses `@types/react@19.1.17`. [TypeScript configuration](../../../tsconfig.json) [Expo configuration](../../../app.json) [React pins](../../../package.json)

The locked `@expo/require-utils@55.0.8` config helper declares an optional TypeScript 5 peer. Its TypeScript config loader resolved and used the `6.0.3` API successfully in a local transpilation probe. [Lockfile](../../../bun.lock)

## Editor configuration

LSP clients can launch `node ./node_modules/typescript-native/bin/tsc --lsp --stdio`. The VS Code TypeScript 7 extension can use `./node_modules/typescript-native` as `js/ts.tsdk.path`. Editors using the classic TypeScript SDK can point to `./node_modules/@typescript/old/lib` for the `6.0.3` `tsserver.js`. [VS Code TypeScript 7 extension](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview)

## Verification

- A clean frozen install, `bun run check`, and all 89 Bun tests passed on macOS Arm64 with Bun `1.4.2` and Node.js `26.14.0`. The macOS run executed the native compiler and LSP server. A frozen install on the same host with `--os=linux --cpu=x64` selected the Linux compiler executable.
- `bun run check` passed before and after `expo customize tsconfig.json` generated route declarations identical to the TypeScript `5.9.3` baseline. TypeScript `6.0.3` and `7.0.2` agreed on the project file graph. Both accepted valid static and dynamic routes, project alias and CSS imports, and NativeWind’s React Native declarations. Both reported the expected diagnostics for invalid routes and parameters, missing side-effect imports, strict null and implicit-any cases, and unused locals and parameters.
- The native LSP and classic TypeScript server reported the expected type and invalid-route diagnostics in the project. ESLint parsed the TypeScript fixtures and reported the expected type-only import, array shorthand, and type-name violations.
- The baseline and updated Android Metro exports each bundled 1,760 modules. The exports produced with `--no-bytecode` matched byte for byte. A separate export successfully generated Hermes bytecode, which varied across repeated exports from the same lockfile.
- All 23 added or updated lock entries matched registry integrity metadata and met the minimum release age. The audit returned the same 37 findings before and after. [Dependency update policy](../README.md#dependency-updates) [Prior advisory baseline](2026-12-06-upgrade-eslint-toolchain.md#dependency-audit)
