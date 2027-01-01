# Apply the January 1 SDK 58 and tooling updates

## Changes

The [January 1 review](2027-01-01-review-expo-dependencies.md) records the original findings, release dates and dependency paths. Review the changes separately against `6243d54`.

| Commit | Scope |
| --- | --- |
| `5b5b7c8` | Patch both ws majors and both js-yaml majors. Keep the EAS ws override scoped to its existing parent. |
| `333ab94` | Pin Expo 58.1.5, expo-modules-core 58.2.4, expo-dev-client 58.0.23, expo-file-system 58.0.18, expo-sharing 58.0.25, expo-splash-screen 58.0.16, React Native 0.88.2, screens 4.31.0 and worklets 0.13.3. |
| `d0df5cb` | Refresh minimatch 3.1.4 to 3.1.5 and 11.0.10 to 11.0.23, its nonrecursive matcher to 1.1.11 and the matching brace-expansion dependency. |

The [manifest](../../../package.json) retains the audio and navigation bar pins, TypeScript validation exclusion and EAS tar patch. The [seven-day rule](../../../bunfig.toml) applies unchanged. All 81 distinct package versions added to the [lockfile](../../../bun.lock) compared with the baseline matched npm integrity values and were old enough at 12:05 UTC on January 1. The newest was minimatch 11.0.23, published December 25 at 00:35 UTC.

## Unfiltered Bun 1.5.0 audit

Run `bun audit --json` and `bun audit --production --json`. Each exited 1 with findings. Counts below are entries. A shared advisory can affect several installed versions.

| Revision | Full | Critical | High | Moderate | Low | Production | Production high |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | 65 | 0 | 25 | 27 | 13 | 49 | 24 |
| ws and js-yaml | 55 | 0 | 15 | 27 | 13 | 40 | 15 |
| Native updates | 55 | 0 | 15 | 27 | 13 | 40 | 15 |
| File matchers | 50 | 0 | 15 | 24 | 11 | 40 | 15 |

The full scan went from 59 unique advisory URLs to 50, with no new URLs. Production includes Expo tooling. Of the flagged package names, only semver appeared in the Android and iOS production Hermes maps, through Reanimated's patched 7.8.6. This check covers bundled JavaScript only. The remaining high findings involve node-forge (13) and domutils (2). The [follow-up tasks](../README.md#dependency-updates) separate the next release windows from work blocked by parents. The [audit workflow](2026-12-29-audit-bun-dependencies.md) has no new exemptions.

## Verification

Both the native and matcher revisions passed frozen installation, Expo dependency validation with the existing TypeScript exclusion, `bun run check` and all 337 Bun tests. The file matching checks loaded minimatch via ESLint, eslint-plugin-import, TypeScript ESTree and glob. They checked nested paths, braces, negation, dotfiles and extension exclusions.

Android and iOS production exports passed. The [QA builder](../../../tests/e2e/build.ts) used a disposable ARM64 archive of `d0df5cb`. The first packaging attempt failed. The same Gradle task succeeded on retry without edits and a second clean archive completed all 864 tasks. Both APK signatures verified. Both permission lists matched the previous workout QA release. No hosted build, physical phone or native iOS run was involved.

## Fold7 API 36

All 20 targeted scenarios passed with disposable synthetic profiles at 411 dp dark and 320 dp light with 130% text. The five focused scenarios at each width used English on the cover and Russian on the narrow layout. The five [repository scenarios](../../../tests/e2e/flows.ts) at each width used English.

- Swipe between weeks and back. Check timed set cues, wait past the upper limit, stop manually and verify recorded time. Audio was disabled on the emulators, so the check covers cue UI and timer behavior only.
- Change appearance independently of Android, switch away, restart and return to System. Check the status and navigation icons when the system theme changes.
- Import, mark, share and reimport a Program. Verify fresh IDs and reset Taken marks on the copy. Open and close grouped history, resume a sequence and inspect the Template editors.
- Run `program`, `backup`, `recovery`, `progress` and `draft` with the [Android runner](../../../tests/e2e/android.ts).

The first narrow run showed dim Android navigation controls with a fixed dark app theme on light Android, including after restart. The earlier APK and this revision produced matching bright controls on the same comparison emulator. The clean build repeated the swipe, cue and appearance sequence with matching colors. A rerun on the original emulator also matched. The cause remains unclear. Include this combination in the planned physical Fold7 trial.
