# Expo SDK 58 and Bun audit review - January 1, 2027

Take the tooling patch in 5b5b7c8 first. Keep the [audit workflow](2026-12-29-audit-bun-dependencies.md) unfiltered. The [main run](https://github.com/IgorKennyPavlov/dyelry/actions/runs/53127461819) at 6243d54 and the local Bun 1.5.0 full scan agree on totals. GitHub logs expose high warnings and totals. Local JSON provides the detailed comparison.

| Scan | Entries | Unique GHSA URLs | Critical | High | Moderate | Low |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Base full | 65 | 59 | 0 | 25 | 27 | 13 |
| Base production | 49 | 45 | 0 | 24 | 18 | 7 |
| Patch full | 55 | 54 | 0 | 15 | 27 | 13 |
| Patch production | 40 | 40 | 0 | 15 | 18 | 7 |

Repeat with `bun audit --json` and `bun audit --production --json`. Each returned 1 with findings. Count rows for CI and distinct URLs for issues. Four [ws](https://registry.npmjs.org/ws) advisories each cover two majors. [js-yaml](https://registry.npmjs.org/js-yaml) has one advisory across two majors. [GHSA-69rp-mmxg-f33g](https://github.com/advisories/GHSA-69rp-mmxg-f33g) spans minimatch and its matcher. Production includes Expo tooling.

## Tooling patch

Bun updated only ws 7.5.14 to 7.5.16 (Metro, RN debugger and DevTools), 8.23.0 to 8.23.4 (Expo CLI and the existing EAS override), and js-yaml 3.15.2 to 3.15.3 (oclif help and update plugins) and 4.3.2 to 4.3.3 (xcpretty Podfile.lock). npm published both ws patches December 18 and both YAML patches December 6. CLI server input can exhaust resources and malformed YAML can stall builds. The scoped override supersedes EAS's exact 8.21.1. Other consumers accept the patches in range.

Frozen installs, checks, 337 tests and Android and iOS production Hermes exports passed before and after. Each platform's bytecode matched byte for byte. A loopback ws 8 client echoed through a ws 7 server and xcpretty parsed a synthetic pod. No native module changed. No APK, emulator, hosted build or signing test ran.

## Remaining exposure

- [node-forge](https://registry.npmjs.org/node-forge) accounts for 30 entries including 13 highs. Expo CLI, certificate helpers, PKCS12 and jks-js use 1.4.4. EAS pins 1.4.3. Credential parsing and signing involve certificates and keys. Restrict inputs to trusted credentials. Recheck 1.5.0 after December 27 plus seven days on January 3. Test disposable certificate generation, parsing and signing across both paths before overriding. [EAS 28.5.0](https://registry.npmjs.org/eas-cli/28.5.0) retains the six relevant pins including forge, ws, tar, diff, semver and ts-deepmerge.
- react-native-svg -> css-select requires domutils ^3.0.1 (six entries, two high) and css-what ^6.1.0 (three moderate). Wait for parents accepting [domutils 4.1.2](https://registry.npmjs.org/domutils/4.1.2) and [css-what 8.1.0](https://registry.npmjs.org/css-what/8.1.0). DYELry draws local shapes. Neither selector chain appeared in production maps. Reassess before accepting external markup.
- Expo config and prebuild globs (three), fingerprint, glob and lint minimatch (seven) and its matcher (one) process build paths and lint patterns. A disposable minimatch update to 11.0.23 and compatible older lines removed five entries but leaves affected 10.x and 11.x. [11.0.25](https://registry.npmjs.org/minimatch) reaches seven days January 1 at 21:29 UTC. Retry after that with lint and file selection fixtures. Glob 10 and 13 cannot take 15.0.14 in range.
- EAS patch parsing (diff), config merging (ts-deepmerge), range parsing (EAS and eas-json semver) and UUID generation (xcode and Expo telemetry) account for one each. Seek parent upgrades for diff 8.0.3+, ts-deepmerge 8, semver 7.8.6 and uuid 11.1.1+. EAS archive handling adds one low. Trial [tar 8.2.1](https://registry.npmjs.org/tar) exchanged one finding for another. Recheck 8.2.2 from January 3 with archive and stream fixtures against the existing patch.
- Production maps showed Reanimated's patched semver 7.8.6 and Expo's own uuid directory. Neither matched vulnerable npm copies. No other flagged package appeared. Maps cover bundled JS only.

## Native group

[Expo validation](https://docs.expo.dev/more/expo-cli/#dependency-validation) recommended these exact targets. Dates come from npm publication times in December 2026.

| Published | Pins |
| --- | --- |
| 4 | react-native-screens 4.31.0 |
| 7 | react-native 0.88.2 |
| 12 | expo-dev-client 58.0.23, expo-file-system 58.0.18 |
| 15 | react-native-worklets 0.13.3 |
| 22 | expo 58.1.5, expo-modules-core 58.2.4, expo-sharing 58.0.25, expo-splash-screen 58.0.16 |

All clear seven days. A disposable resolution over the patch passed frozen installation and online expo install --check with the existing TypeScript exclusion. Direct peers against app dependencies matched, including React 19.3.0 against ^19.3.0, RN 0.88 against Worklets 0.86 - 0.88 and Worklets against core >=0.13.0. Full audit stayed at 55 with 15 high. Keep [expo-audio 58.0.12](https://registry.npmjs.org/expo-audio/58.0.12) for workout cues with recording disabled and [expo-navigation-bar 58.0.4](https://registry.npmjs.org/expo-navigation-bar/58.0.4) for appearance and contrast configuration.

Review the nine pins together in a separate native change. The trial covered dependency resolution only. Before adoption repeat checks and exports, build Android and verify startup, gestures, drawer animations, timed cues, navigation contrast and Program sharing/import on both Fold7 widths. Recheck iOS when available.
