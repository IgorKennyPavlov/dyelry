# Patch Zod and Babel security advisories

## Implementation Notes

- Verify the patched floors against [the Zod advisory](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) and [the Babel advisory](https://github.com/advisories/GHSA-4x5r-pxfx-6jf8). Keep Babel on major 7 for the current Expo preset.
- Treat the listed versions as audit snapshots. Recheck release dates and choose exact pins that meet the project age rule.

## Validation

- Run the form and workout-import tests with valid and rejected input. Build an Android bundle and compare the before-and-after audit.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
