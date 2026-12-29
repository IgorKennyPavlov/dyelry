# Shared phone controls

## Phone layout

- Use the [shared circled pencil](../../../src/shared/components/action-icon.tsx) for editing. Standalone pencils use a 32 dp icon in a target at least 48 dp wide and tall. The Template Edit and Enter details buttons scale the same icon to fit beside their labels. In Progress, the exercise row opens Exercise Data and each target pencil opens its own range editor.
- [Light](../../../src/shared/styles/light-colors.ts) and [Dark](../../../src/shared/styles/dark-colors.ts) use warm white and graphite surfaces. System follows the device. [Navigation](../../../src/shared/appearance/appearance-provider.tsx) and NativeWind share semantic colors. Orange identifies the brand, navigation and selected options. Add, Create, Save, Update, Apply, Start and Resume use green. A play icon identifies Start and Resume. Stop uses a white square on red. Delete and Clear use red text and a trash icon on a neutral surface. The [confirmation](../../../src/shared/components/destructive-dialog.tsx) names the final action on a red button. Cancel, Back and tapping outside dismiss it without a write. The five effort colors retain their meanings.
- [Actions](../../../src/shared/components/action-button.tsx) are at least 62 dp tall and grow with their labels. Grouped buttons meet along straight edges. [Fields](../../../src/shared/components/forms) and [rows](../../../src/shared/styles/list-item-common-styles.ts) grow with scaled text. Numbers use tabular figures for dates and timers. Sessions and Progress share the [period navigator](../../../src/shared/components/period-navigator.tsx). Each arrow has a 48 dp wide target and translated label. The centered field opens the picker for its screen. The [weekly header](../../../src/app/sessions/session-list/session-list.tsx) scrolls with the list and grows with its date range and search field. Add session stays below the list.
- The [profile picker](../../../src/app/profiles/profile-picker-screen.tsx) keeps creation and the sorted profile list in one scrollable area. Names wrap. [Selection and deletion](../../../src/app/profiles/user-list-item.tsx) have separate targets. Deletion requires confirmation. [Settings](../../../src/app/settings/settings-screen.tsx) shows a check beside each selected preference. The [Session editor](../../../src/app/workouts/workout-editor/workout-editor-screen.tsx) refreshes its title when the language changes.

## Verification

General checks the JavaScript UI on a disposable Android Fold7 cover emulator with synthetic data. The existing SDK 58 training APK runs a locally rebuilt Hermes bundle. The native splash is outside this build.

- Coverage includes English and Russian, Light through System, Dark, Settings, language changes, restart, gesture and three-button navigation, and 1.35 font scale.
- Profile checks cover a two-line Cyrillic name, a separate delete confirmation and cancellation, a validation error, keyboard entry and profile creation.
- The accessibility tree shows labeled 126 px (48 dp) week arrows. Layout checks cover adjacent button rows and scrolling to the final row. iOS and TalkBack audio remain unverified.
- [Three training tabs](2026-12-27-organize-training-tabs.md) replace the five labels that could truncate. [Weekly sessions](2026-12-27-browse-weekly-sessions.md) show duration alongside the date under the session name.

Local checks include `bun run check`, `bun test` (224 tests), relative links and `git diff --check`.
