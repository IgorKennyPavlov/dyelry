# Apply Expo SDK 54 maintenance patches

## Implementation Notes

- Finish the durable-storage move and verify recovery for older Expo Go data before applying the File System path change. Test Expo Go and the standalone app as separate containers.
- Check the [SDK 54 compatibility map](https://cdn.jsdelivr.net/npm/expo@54.0.38/bundledNativeModules.json), [File System notes](https://github.com/expo/expo/blob/sdk-54/packages/expo-file-system/CHANGELOG.md), and [Router notes](https://github.com/expo/expo/blob/sdk-54/packages/expo-router/CHANGELOG.md). Keep Router and Linking paired.

## Validation

- Run Expo’s compatible-package check, build the updated Android app, and upgrade a disposable seeded install. Exercise deep links, tabs, both profiles, and ImpEx.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
