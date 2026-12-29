# Refresh project dependencies

The [manifest](../../../package.json) and [EAS profiles](../../../eas.json) pin Bun `1.5.0`. The [lockfile](../../../bun.lock) keeps the Expo SDK 58 and React Native versions from [`0b976f9`](https://github.com/IgorKennyPavlov/dyelry/commit/7d37e8931d3dc7d6f50ff36f96c9fb16cc5238dd "Same files at 7d37e8931d"). All 66 newly resolved package versions matched npm integrity metadata and met the [seven-day minimum](../../../bunfig.toml).

## Security fixes

| Unfiltered Bun audit | Critical | High | Moderate | Low | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Before | 1 | 22 | 16 | 3 | 42 |
| Compatible lockfile updates | 0 | 20 | 14 | 2 | 36 |
| EAS archive update and final pins | 0 | 2 | 13 | 2 | 17 |

The baseline has 41 distinct advisories because semver has two affected ranges under one ID. Compatible paths now use cross-spawn `7.1.1`, minimatch `11.0.10`, node-forge `1.4.4`, postcss-selector-parser `6.1.6` and semver `6.3.2` or `7.8.6`. Some parents still require older versions. The suggested glob `13.0.7` update would introduce a [second glob advisory](https://github.com/advisories/GHSA-qxr8-q827-836c), so the lock keeps the previous glob versions.

The [EAS-only tar override and patch](2026-12-06-pin-eas-cli.md#archive-compatibility) cleared 19 findings. Both remaining high findings come through react-native-svg and css-select in [domutils traversal](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) and [feed parsing](https://github.com/advisories/GHSA-67qx-9g9r-35qr). The audit covers the entire dependency tree and does not measure runtime exposure.

## Verification

- Frozen installs, type checks, ESLint, formatting, 262 tests and `git diff --check` passed. The root layout retained all 312 effective rule settings.
- Before and after the four app library updates, local fixtures produced identical language writes, form submissions and profile snapshots. A simulated failed save left the previous state intact.
- Node `26.14.0` resolved all four EAS profiles for both platforms. Local fixtures covered archive creation, listing, file extraction, streamed template extraction and upload metadata.
- Offline Android prebuild and the production Hermes export passed in a disposable checkout. No emulator, hosted build or native APK compilation was part of this check.

Recheck the online Expo recommendations on December 30 before updating the native package group. Keep the [compiler and ESLint aliases](2026-12-06-upgrade-typescript-toolchain.md) separate.
