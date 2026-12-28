# Remediate locked dependency advisories

DYELry resolved the transitive fixes below within their parent packages’ declared ranges using the 14-day minimum release age in effect at the time. Expo `54.0.33`, Zod `4.6.7`, and Babel `7.29.13` are exact direct pins. [Lockfile](../../../bun.lock) [Manifest](../../../package.json) [Bun configuration](../../../bunfig.toml) [Zod and Babel patch](2026-12-06-patch-zod-and-babel.md)

## Audit comparison

On December 6, 2026, fresh `bun audit --json` runs against the baseline and revised lockfiles returned the following counts. Bun can report separate entries for the same advisory when it applies to multiple release lines. The revised lockfile cleared 150 entries and introduced zero new entries.

| Severity | Before | After |
| --- | ---: | ---: |
| Critical | 3 | 1 |
| High | 118 | 23 |
| Moderate | 51 | 10 |
| Low | 13 | 1 |
| Total | 185 | 35 |
| Package names reported | 29 | 10 |

## Resolutions

The remediation covers 57 lock entries across 28 package names. All 57 entries matched npm publication and integrity metadata and met the 14-day minimum on the audit date.

| Package | Locked version change | Immediate parent range | Audit entries cleared |
| --- | --- | --- | ---: |
| `@humanfs/node` | `0.16.7` → `0.16.8` | ESLint `^0.16.6` | 1 |
| `@xmldom/xmldom` | `0.8.11` → `0.8.15` | `@expo/plist` and `plist` `^0.8.8` | 15 |
| `ajv` | `6.12.6` → `6.14.0` | ESLint and `@eslint/eslintrc` `^6.12.4` | 1 |
| `baseline-browser-mapping` | `2.9.19` → `2.11.0` | Browserslist `^2.9.0` before and `^2.10.44` after | 1 |
| `brace-expansion` | `1.1.12` → `1.1.21`, `2.0.2` → `2.1.7`, `5.0.2` → `5.0.12` | Minimatch 3 `^1.1.7`, 9 `^2.0.1` before and `^2.0.2` after, and 10 `^5.0.2` | 22 |
| `browserslist` | `4.28.1` → `4.28.7` | `@babel/helper-compilation-targets` `^4.24.0`, Expo Metro config `^4.25.0`, `core-js-compat` `^4.28.1`, and `update-browserslist-db` peer `>=4.21.0` | 2 |
| `compression` | `1.8.1` → `1.8.2` | Expo CLI `^1.7.4` | 1 |
| `fast-uri` | `3.1.0` → `3.1.9` | Expo Dev Launcher’s `ajv@8.18.0` `^3.0.1` | 12 |
| `flatted` | `3.3.3` → `3.4.2` | `flat-cache` `^3.2.9` | 2 |
| `js-yaml` | `3.14.2` → `3.15.2`, `4.1.1` → `4.3.2` | `@istanbuljs/load-nyc-config` `^3.13.1`, `@eslint/eslintrc` `^4.1.1`, and `@expo/xcpretty` `^4.1.0` | 8 |
| `minimatch` | `3.1.2` → `3.1.4`, `9.0.5` → `9.0.9`, `10.2.0` → `10.2.3` | ESLint chain and `test-exclude` with `^3.1.2` or `^3.0.4`, `glob@7` with `^3.1.1`, Expo CLI, Fingerprint, and Metro config with `^9.0.0`, `typescript-estree` with `^9.0.5`, and `glob@13` with `^10.2.0` | 9 |
| `nanoid` | `3.3.11` → `3.3.18` | React Navigation Core, Native, and Routers `^3.3.11`, Expo Router `^3.3.8`, and PostCSS `^3.3.7` or `^3.3.16` after the split | 3 |
| `node-forge` | `1.3.3` → `1.4.3` | Expo CLI and `@expo/code-signing-certificates` `^1.3.3` | 25 |
| `picomatch` | `2.3.1` → `2.3.2`, `3.0.1` → `3.0.2`, `4.0.3` → `4.0.4` | `anymatch` `^2.0.4`, `jest-util` `^2.2.3`, `micromatch` `^2.3.1`, `readdirp` `^2.2.1`, Expo CLI `^3.0.1`, `fdir` peer `^3` or `^4`, `tinyglobby` `^4.0.3`, and `ts-declaration-location` `^4.0.2` | 6 |
| `postcss` | `8.4.49` → `8.5.23` for Tailwind and its plugins, with `8.4.49` scoped to Expo Metro config | Tailwind `^8.4.23`, plugin peers `^8.0.0`, `^8.4.21`, `>=8.0.9`, and `^8.2.14`, and Expo Metro config `~8.4.32` | 0 because the Expo copy remains |
| `postcss-selector-parser` | `6.1.2` → `6.1.5` | `postcss-nested` `^6.1.1` and Tailwind `^6.0.11` | 2 |
| `shell-quote` | `1.8.3` → `1.11.0` | React DevTools Core `^1.6.1` | 2 |
| `source-map-js` | `1.2.1` → `1.2.2` | Both PostCSS versions `^1.2.1` | 1 |
| `tar` | `7.5.7` → `7.5.21` | Expo CLI `^7.5.2` | 9 |
| `terser` | `5.46.0` → `5.51.3` | `metro-minify-terser` `^5.15.0` | 1 |
| `undici` | `6.23.0` → `6.29.1` | Expo CLI `^6.18.2` | 19 |
| `ws` | `6.2.3` → `6.2.7`, `7.5.10` → `7.5.14`, `8.19.0` → `8.23.0` | React Native and dev middleware `^6.2.3`, Metro `^7.5.10`, React DevTools Core `^7`, and Expo CLI `^8.12.1` | 7 |
| `yaml` | `2.8.2` → `2.8.3` | `metro-config` `^2.6.1` and `postcss-load-config` `^2.3.4` | 1 |

`@humanfs/node@0.16.8` raises the `@humanfs/core` floor to `0.19.2` and adds `@humanfs/types ^0.15.0`. Browserslist `4.28.7` requires the updated `caniuse-lite`, `electron-to-chromium`, and `node-releases` versions. `shell-quote@1.11.0` clears both baseline findings and a separate critical finding that affects `1.9.0`. [Baseline critical advisory](https://github.com/advisories/GHSA-w7jw-789q-3m8p) [Additional critical advisory](https://github.com/advisories/GHSA-pqg4-j6r4-53mv)

## Remaining critical and high findings

The blockers reflect the December 6 audit. Locate the named follow-up work items in the [dependency update queue](../README.md#dependency-updates).

| Locked package | Parent and blocker | Follow-up |
| --- | --- | --- |
| `cross-spawn@7.0.6` (1 critical, 2 high) | `@expo/spawn-async@1.7.2` allows `^7.0.3` and `eslint@9.39.2` allows `^7.0.6`. `7.1.0` clears two findings and `7.1.1` clears all three. Both were published on November 28 UTC. The complete fix meets the minimum on December 13 at 04:09:50 Tashkent time. | Refresh the lock once eligible. Recheck the Expo parent with the native dependency upgrade. [ESLint 10 audit](2026-12-06-upgrade-eslint-toolchain.md#december-7-dependency-audit) |
| `decode-uri-component@0.2.2` (1 high) | `query-string@7.1.3` requires `^0.2.2` and is the latest 7.x release. The high fix is `0.5.1`. Both `expo-router@6.0.23` and `@react-navigation/core@7.14.0` require `query-string ^7.1.3`. Expo Router keeps this path in the graph even with a newer React Navigation Core. | Upgrade Expo and its native dependency set. |
| `image-size@1.2.1` (2 high) | `metro@0.83.3` requires `^1.0.2`. Both fixes start at `2.0.3`. Expo’s SDK 54 Metro wrapper `@expo/metro@54.2.0` pins Metro `0.83.3`. | Upgrade Expo and its native dependency set. |
| `postcss@8.4.49` (2 high) | `@expo/metro-config@54.0.14` requires `~8.4.32`, and Expo `54.0.33` pins that config. The high fixes start at `8.5.12` and `8.5.18`. The SDK 54 `54.0.17` Metro config also requires `~8.4.32`. Tailwind and its plugins resolve `8.5.23`. | Upgrade Expo and its native dependency set. |
| `tar@7.5.21` (16 high) | `@expo/cli@54.0.23` requires `^7.5.2`. One finding is fixed in `7.5.24`, which would have met the 14-day cutoff on December 10 at 22:40:06 Tashkent time. Fourteen require `8.0.0` or newer. The last requires `8.0.2`. Both patched 8.x floors were under 14 days old at the audit. | Recheck `7.5.24` once eligible. The other 15 findings belong to “Upgrade Expo and its native dependency set” and require CLI support for a patched `tar` 8 release. |

- `cross-spawn` age blocker. [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) [Registry metadata](https://registry.npmjs.org/cross-spawn)
- Navigation, Metro, and Expo Metro config range blockers. [GHSA-qr28-fpjm-wq7f](https://github.com/advisories/GHSA-qr28-fpjm-wq7f) [GHSA-5p2g-fcmc-qvqq](https://github.com/advisories/GHSA-5p2g-fcmc-qvqq) [GHSA-w3rx-r6r6-pgpr](https://github.com/advisories/GHSA-w3rx-r6r6-pgpr) [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q) [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849)
- `tar` age blocker for `7.5.24`. [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp) [Registry metadata](https://registry.npmjs.org/tar)
- `tar` range blockers for `8.0.0`. [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh) [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27) [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339) [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9) [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x) [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f)
- `tar` range blocker for `8.0.2`. [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp)

## Other remaining findings

- The Expo CLI, Config, Config Plugins, Fingerprint, and Metro config all require `glob ^13.0.0` and resolve `13.0.3`. Moving to `13.0.7` would exchange one moderate finding for another. `14.0.6` clears both and falls outside those ranges and the `glob@7` ranges from React Native, Codegen, Rimraf and `test-exclude`. Recheck with the Expo SDK upgrade. [Finding in `13.0.3`](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) [Finding in `13.0.7`](https://github.com/advisories/GHSA-qxr8-q827-836c)
- Two `minimatch` findings require `11.0.8` to clear both. At this audit, the Expo CLI, Fingerprint, and Metro config required `^9.0.0`, `typescript-estree` required `^9.0.5`, and Expo’s `glob@13.0.3` required `^10.2.0`. Recheck the Expo ranges with the SDK upgrade. [ESLint 10 audit and new 11.x paths](2026-12-06-upgrade-eslint-toolchain.md#december-7-dependency-audit)
- The audited `i18next@24.2.3` pin preceded the `26.3.4` fix. The [translation library upgrade](2026-12-06-upgrade-translation-dependencies.md#dependency-audit) clears this advisory.
- At this audit, `xcode@3.0.1` required `uuid ^7.0.3`, while the patch started at `11.1.1`. The subsequent SDK 54 maintenance update removed the affected dependency path. [SDK 54 audit result](2026-12-06-apply-expo-54-maintenance-patches.md#dependency-verification)
- Expo CLI and Expo Code Signing Certificates allow `node-forge@1.4.4` through `^1.3.3`. It fixes the last low finding and meets the age minimum on December 7 at 10:37:28 Tashkent time. [Registry metadata](https://registry.npmjs.org/node-forge)
- The remaining moderate `decode-uri-component`, PostCSS, and `tar` findings follow the parent blockers above. The PostCSS fixes start at `8.5.10` and `8.5.23`, and the `tar` fix starts at `8.0.0`.

## Verification

- Clean `bun install --frozen-lockfile` passed for both lockfiles with Bun `1.4.2`. Review checked npm metadata, installed versions and 128 installed parent resolutions. The existing `react-dom@18.3.1` peer mismatch with React `19.1.0` was present in both lockfiles.
- `bun run check` passed TypeScript, ESLint and Prettier. `bun test` passed all 76 tests.
- Expo production export with Metro passed for Android under Node `24.23.0`. The exported 5,508,262-byte bundle has a valid Hermes header and bytecode version 96.
- Expo’s online `install --check` reported the same seven SDK 54 maintenance recommendations on both lockfiles. [SDK 54 maintenance pins](2026-12-06-apply-expo-54-maintenance-patches.md#exact-pins)
