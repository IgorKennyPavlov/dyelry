# Pin the Android build CLI

Both Android build scripts use EAS CLI `27.11.0` from the Bun lockfile. The manifest pins the development dependency and `eas.json` requires the same version. The `build:android` script selects the internal `preview` profile. The `build:prod:android` script selects the store `production` profile with auto-increment enabled. EAS CLI requires Node `^20.18.3 || >=22.0.0`. [Build commands](../../../README.md#build) [Manifest](../../../package.json) [EAS configuration](../../../eas.json) [Lockfile](../../../bun.lock)

EAS CLI `27.11.0` was published on November 19, 2026 and was the highest stable release that met DYELry’s 14-day minimum on December 6, 2026. The next stable release, `28.0.0`, was published on December 2. [Registry metadata](https://registry.npmjs.org/eas-cli) [Release-age policy](../../../bunfig.toml)

## Builder compatibility

The `development`, `development-simulator`, `preview`, and `production` profiles all select Bun `1.5.0` on Android and iOS. Bun writes lockfile format version 3 for parent-scoped overrides. The official Bun `1.2.20` binary, the SDK 54 Android image default, rejected this lockfile with `Unknown lockfile version` during a frozen install. A clean frozen install succeeded with Bun `1.4.2`. [Bun override format](https://bun.com/docs/pm/overrides#nested-overrides) [SDK 54 Android image](https://docs.expo.dev/build-reference/infrastructure/#android-server-images) [Expo Build Bun setting](https://docs.expo.dev/guides/using-bun/#customize-bun-version-on-expo-build)

## Archive compatibility

The [manifest](../../../package.json) overrides only EAS CLI `27.11.0` to use `tar@8.1.10` and `ws@8.23.0`. The tar update cleared 19 audit findings on December 28. The CLI still expects tar 7 in two places. The [version-specific Bun patch](../../../patches/eas-cli@27.11.0.patch) passes the template stream as extraction input and reads the fingerprint and binary plist before advancing to the next archive entry.

When updating EAS, check its own tar dependency first. Remove the patch when the CLI supports these APIs directly. Verify project archiving and listing, file extraction, template extraction with one path component stripped, and upload metadata using local fixtures. These checks passed with Node `26.14.0`.

## December 6 dependency selection

The overrides apply to the direct dependencies of `eas-cli@27.11.0`. The EAS CLI `28.2.0` release used the same published `tar` and `ws` pins when reviewed. [EAS CLI registry metadata](https://registry.npmjs.org/eas-cli)

- **`tar@7.5.21`** is a downgrade from the published `7.5.22` pin. The four added advisory ranges start at `7.5.22` and end before `8.0.0`, so `7.5.21` falls outside them. The highest eligible newer 7.x release at review, `7.5.23`, remains in those ranges. The published fixes for these four advisories start at `8.0.0`, eligible under the release-age policy on December 12, 2026 at 08:49:45 Tashkent time. The archive smoke test verifies ordinary CLI archive behavior with the scoped version. [tar release dates](https://registry.npmjs.org/tar) [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm) [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r) [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83) [GHSA-72fp-85cc-g945](https://github.com/advisories/GHSA-72fp-85cc-g945)
- **`ws@8.23.0`** replaces the published `8.21.1` pin and contains the advisory fix. It met the release-age policy at review. [ws release dates](https://registry.npmjs.org/ws) [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr)

Resolving from the original app lockfile preserved the installed versions on the existing app and development dependency paths. Expo CLI `54.0.28` still uses `tar@7.5.21` and `ws@8.23.0`. Metro `0.83.3` still uses `ws@7.5.14`, while React Native and its dev middleware `0.81.5` still use `ws@6.2.7`. Installing EAS CLI makes two optional peers available through hoisting. `@0no-co/graphql.web` can resolve `graphql@16.8.1`, and `postcss-load-config` can resolve `ts-node@10.9.2`.

## Dependency audit

`bun audit --json` on December 6–7, 2026 reported these counts by distinct GitHub advisory ID. The EAS-scoped graph cleared the five IDs listed above from the CLI graph and retained the same critical and high IDs as the base.

| Severity | Base [`98449ef`](https://github.com/IgorKennyPavlov/dyelry/commit/adf1894b89ff67349429f8ab6e17bb36f48302c4 "Same files at adf1894b89") | Published EAS pins | Scoped EAS overrides |
| --- | ---: | ---: | ---: |
| Critical | 1 | 1 | 1 |
| High | 23 | 28 | 23 |
| Moderate | 9 | 11 | 11 |
| Low | 1 | 2 | 2 |
| Total | 34 | 42 | 37 |

| Added package | Severity | Advisory ID |
| --- | --- | --- |
| `ts-deepmerge` | Moderate | [GHSA-87mf-gv2c-c62c](https://github.com/advisories/GHSA-87mf-gv2c-c62c) |
| `uuid` | Moderate | [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) |
| `diff` | Low | [GHSA-73rr-hh4g-fpgx](https://github.com/advisories/GHSA-73rr-hh4g-fpgx) |

Recheck the EAS CLI pins and these advisories when upgrading the CLI. The [dependency update queue](../README.md#dependency-updates) tracks related work. The remaining base findings and their patch floors are recorded in the [locked dependency advisory spec](2026-12-06-remediate-locked-dependency-advisories.md#remaining-critical-and-high-findings) and the [SDK 54 maintenance spec](2026-12-06-apply-expo-54-maintenance-patches.md#dependency-verification).

## Verification

- `bun run eas --version` reported `27.11.0` under Node `24.23.0`. The installed CLI’s local resolver returned Bun `1.4.2` and preserved the other settings for all eight platform and profile combinations. `eas build:inspect --help` and `eas config --help` also passed. Profile verification used the resolver directly because ordinary config inspection initializes account state. [EAS config resolver](https://github.com/expo/eas-cli/blob/v27.11.0/packages/eas-cli/src/commands/config.ts#L81-L93)
- The installed EAS archive helpers created a gzip archive from a benign local fixture and listed the expected entries. The smoke test checked ignored files and file and stream extraction with `tar@7.5.21`. The `7.5.22` patch broadened the optional `transform` return type. The inspected EAS call sites use options supported by both releases. [EAS archive helpers](https://github.com/expo/eas-cli/blob/v27.11.0/packages/eas-cli/src/build/utils/repository.ts) [tar patch diff](https://github.com/isaacs/node-tar/compare/v7.5.21...v7.5.22)
- `bun run check` and all 89 Bun tests passed. A clean-cache offline Android Metro export produced valid Hermes bytecode version 96. Its source hash matched the export with the published EAS pins. Verification covered local installs, profile resolution, archiving, and Android bundling.
