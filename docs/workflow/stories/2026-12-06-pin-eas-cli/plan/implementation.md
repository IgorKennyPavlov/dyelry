# Pin the Android build CLI

## Implementation Notes

- Read [package.json](../../../../../package.json), [eas.json](../../../../../eas.json), and [README.md](../../../../../README.md). Check the selected CLI against the build profiles and inspect additions to the lockfile for reported advisories.

## Validation

- Use the local CLI to confirm its version and read-only build configuration for preview and production. Run the common checks.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
