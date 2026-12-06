# Add Light, Dark, and System appearance settings

## Implementation

- Set Expo `userInterfaceStyle` to `automatic`. Add and pin the SDK-compatible `expo-system-ui` dependency under the project’s release-age policy. Configure NativeWind 4 for manual color-scheme selection. [Expo color themes](https://docs.expo.dev/develop/user-interface/color-themes/)
- Store `light`, `dark`, or `system` as an app-wide AsyncStorage preference. Load it at startup before showing the themed screen. Use System when there is no valid saved setting. Pass the resolved theme to NativeWind, navigation, and system bar styling.
- Add a localized single-choice Appearance control to Settings and apply each choice immediately. Define dark values for the shared color roles. Verify text, form controls, icons, and navigation contrast against their actual surfaces.

## Verification

- Run `bun run check` and `bun test`. In an Android development or standalone build, cycle through all three choices and restart with each choice selected. Change the device theme while the app is open and confirm System updates while the explicit choices hold.
- Open Settings from the profile picker and the profile menu. Check the main screens, an editor with the keyboard open, a picker or dropdown, and the timer for contrast, system bar legibility, and light flashes during transitions.
