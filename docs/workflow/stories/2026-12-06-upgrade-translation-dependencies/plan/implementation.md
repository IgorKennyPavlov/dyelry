# Upgrade the translation libraries together

## Implementation Notes

- Confirm the build Node decision before pinning the modern pair. Check the [current initialization](../../../../../src/global/i18n/i18n.ts), profile and locale screens, and the [react-i18next migration guide](https://www.i18next.com/react/latest/migrating-v17-to-v18). Use the [i18next advisory](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) to verify the patched floor.

## Validation

- Run the app on Android with both locales. Exercise switching, persisted selection, missing keys, and interpolated strings. Confirm the selected versions resolve on the build Node version.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
