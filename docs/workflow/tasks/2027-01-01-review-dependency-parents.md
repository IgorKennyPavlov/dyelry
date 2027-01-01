# Recheck dependencies blocked by parent versions

Revisit these independent groups when a compatible parent release or backport reaches seven days. See the [January 1 review](../specs/2027-01-01-review-expo-dependencies.md) for the starting constraints.

| Parent | Findings to recheck | Validation |
| --- | --- | --- |
| react-native-svg and css-select | domutils and css-what | Verify both Hermes maps. Build Android, open the muscle map at both widths, select front and back muscles and inspect the charts. Reassess before accepting external SVG. |
| EAS CLI and eas-json | diff, semver and ts-deepmerge | Exercise local config merging, version ranges and patch parsing on fixtures. Review the existing EAS patch and overrides on each CLI update. |
| xcode and Expo telemetry tooling | uuid | Validate generated project references and CLI startup with telemetry disabled. |

Take each group in its own change. Verify parent ranges, compare advisory IDs and run the [dependency checks](../README.md#dependency-updates). Keep incompatible major versions out of global overrides. Record which paths still require a parent upgrade.
