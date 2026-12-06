# Refresh NativeWind 4 and Tailwind 3

## Implementation Notes

- Follow [NativeWind 4’s installation guidance](https://www.nativewind.dev/docs/getting-started/installation). Review the existing [Metro config](../../../../../metro.config.js), [Babel config](../../../../../babel.config.js), and [Tailwind config](../../../../../tailwind.config.ts). Treat NativeWind 5 and Tailwind 4 as a future migration once the native SDK is aligned.

## Validation

- Build the Android bundle and compare representative screens on the Fold7 in both postures. Run the style checks and review any changed CSS output.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
