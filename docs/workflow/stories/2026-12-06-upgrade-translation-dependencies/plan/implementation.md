# Upgrade the translation libraries together

## Implementation Notes

- Keep dependency management and supported scripts on Bun. For Node-only build tooling, choose the newest supported Node LTS release that satisfies the selected packages, Expo SDK, and EAS build image. Use Node 22 or newer and keep the documented local version and relevant EAS build profiles aligned.
- Check the [current initialization](../../../../../src/global/i18n/i18n.ts), profile and locale screens, and the [react-i18next migration guide](https://www.i18next.com/react/latest/migrating-v17-to-v18). Use the [i18next advisory](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) to verify the patched floor.

## Validation

- Run the app on Android with both locales. Exercise switching, persisted selection, missing keys, and interpolated strings. Confirm the selected versions resolve under Bun and verify the chosen Node version in the local and EAS build environments.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
