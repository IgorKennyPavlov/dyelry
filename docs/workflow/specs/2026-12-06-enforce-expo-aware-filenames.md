# Enforce Expo-aware source filenames

`bun run lint` reports a non-fixable `dyelry/filename-kebab-case` error for an invalid authored filename under `src/`. It covers `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts`, and `.mts`. An ordinary basename uses lowercase letters and digits with single hyphens between segments. The rule checks the name before the language extension, an optional `.android`, `.ios`, `.native`, or `.web` platform suffix, and a TypeScript declaration suffix where applicable. [Contributor conventions](../../../AGENTS.md) · [ESLint configuration](../../../eslint.config.ts) · [Filename rule](../../../eslint-rules/filename-kebab-case.ts)

## Expo Router filenames

The rule uses the physical filename to apply route exceptions to `.js`, `.jsx`, `.ts`, and `.tsx` files in the actual `src/app/` tree. Ordinary route names still use kebab-case. Route group directories and parameter names follow Expo Router’s conventions. [Expo Router notation](https://docs.expo.dev/router/basics/notation/)

- Layouts, not-found screens, and complete dynamic or catch-all segments use names such as `_layout.tsx`, `+not-found.tsx`, `[sessionID].tsx`, and `[...slug].tsx`. The rule recognizes their platform variants. Expo Router requires the corresponding file without a platform suffix. [Platform-specific routes](https://docs.expo.dev/router/advanced/platform-specific-modules/)
- The route root permits `+html`, `+middleware`, `+native-intent`, and the `_sitemap` override. HTML, middleware, and native-intent files use the exact reserved name before the language extension. [HTML document](https://docs.expo.dev/router/web/server-rendering/) · [Middleware](https://docs.expo.dev/router/web/middleware/) · [Native intent](https://docs.expo.dev/router/advanced/native-intent/) · [Reserved paths](https://docs.expo.dev/router/reference/reserved-paths/)
- API routes put `+api` after a kebab-case static name or a complete dynamic or catch-all segment. Static API route stems can use dot-separated kebab-case segments for URL suffixes, as in `favicon.ico+api.ts`. The rule rejects platform suffixes before or after `+api`, PascalCase static stems, and arbitrary `+` prefixes. [API routes](https://docs.expo.dev/router/web/api-routes/)

## Verification

- `bun run check` and all 177 Bun tests passed. The normal `bun run lint` command accepted 18 temporary files and issued one filename error each for 19 invalid names. Independent review confirmed 53 filename probes through configured ESLint, including all eight extensions, suffixes, reserved route names, and lookalike directories. Existing rule settings matched the base across the eight extensions. [Filename tests](../../../eslint-rules/filename-kebab-case.test.ts)
- Expo Router 58.0.32 resolved the supported conventions. The 24 tracked route files and regenerated `router.d.ts` matched the base byte for byte. Independent review confirmed that 21 route parser cases preserved their paths, source files, and parameters.
