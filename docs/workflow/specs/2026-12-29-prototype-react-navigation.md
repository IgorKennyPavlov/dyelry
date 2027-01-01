# Prototype React Navigation

This branch evaluates explicit navigation and screen ownership against GitHub main at `1a14d62`. Adoption is still open. The prototype keeps Expo SDK 58, the existing storage format, workout calculations and assets. No user data migration or release is part of this experiment.

## Find the map

Follow the [training tabs](../../../src/app/training-tabs.tsx) to the [Progress stack](../../../src/app/progress/progress-stack.tsx), then [Progress screen](../../../src/app/progress/progress-screen.tsx), [muscle overview](../../../src/app/progress/muscles/muscle-overview.tsx) and [muscle map](../../../src/app/progress/muscles/muscle-map/muscle-map.tsx). Its [geometry](../../../src/app/progress/muscles/muscle-map/muscle-geometry.ts) lives beside it. On main the route was called `stats` and the map shared one flat directory with 30 other files.

- Each stack or tab registers the screens it owns. A private child can sit next to its parent without becoming a route. A new screen needs registration and can infer its parameters from its component.
- [Sessions](../../../src/app/sessions/sessions-stack.tsx) and [Templates](../../../src/app/library/templates/templates-stack.tsx) share [five workout screens](../../../src/app/workouts/workout-screens.ts). The Sessions stack owns the timer. [Library](../../../src/app/library/exercises/exercises-stack.ts) and Progress open one [Exercise Data editor](../../../src/app/exercise-data-editor/exercise-data-editor-screen.tsx).
- [App components](../../../src/app/components/) know about navigation destinations. [Shared UI](../../../src/shared/components/) can be used without importing a screen. [State and files](../../../src/store/), [native plugins](../../../plugins/) and [Play assets](../../../publishing/google-play/) have separate roots. [Unit tests](../../../tests/unit/) mirror the code they exercise.

## Measured cost

| Measure | Main | Prototype |
| --- | ---: | ---: |
| TypeScript files | 166 | 166 |
| Lines with blanks | 9,268 | 9,038 |
| Nonblank lines | 8,365 | 8,173 |
| Files importing a navigation package directly | 47 | 35 |
| Direct dependencies | 35 | 37 |
| Direct development dependencies | 13 | 14 |
| Android Hermes bytecode in bytes | 5,606,810 | 5,115,818 |

Count tracked `.ts` and `.tsx` under `src/`, plus `index.ts` and `plugins/` when present. Use the same scope for direct imports from `expo-router` and `@react-navigation/*`. Both exports used Bun 1.5.0, the revision's frozen lockfile and production `expo export --platform android`. The byte counts cover only the generated Hermes bundle. They say nothing about startup time or installed APK size.

Seven navigators take 170 lines. The shared workout registration adds 13. Main's 28 route files also contained UI, so the whole-source totals above are the fairer comparison. The prototype removes `expo-router` and `expo-linking` from direct dependencies. It adds React Navigation native, native stack, bottom tabs and elements. Router tests use the public routers package as a development dependency.

The line count covers both the router swap and the directory reorganization. The more important difference is where a developer makes a change. Editing the SVG touches the map directory alone. Adding another Progress screen requires a registration in its stack. Moving Play assets or grouping a flat folder would also be possible with Expo Router.

## Behavior to review

- The [root stack](../../../src/app/root-stack.tsx) conditionally registers profile and signed-in screens. Settings is available from either. The [draft guard](../../../src/shared/hooks/use-editor-draft.ts) blocks removal until confirmation or a successful write.
- [Copying between tabs](../../../src/app/workouts/copy-navigation.ts) switches to the existing destination stack so a draft can survive a round trip. [Session warning shortcuts](../../../src/app/workouts/set-history-routes.ts) create missing parents for Back. A set opened from Progress returns to that report.
- The [Progress stack](../../../src/app/progress/progress-stack.tsx) opens [muscle](../../../src/app/progress/muscles/muscle-detail/muscle-detail-screen.tsx) and [exercise](../../../src/app/progress/exercises/exercise-detail/exercise-detail-screen.tsx) details using the same header as the workout screens. Its [provider](../../../src/app/progress/progress-provider.tsx) shares one period and derived report. [Progress navigation](2026-12-27-organize-progress-navigation.md) describes selection, shortcuts and editor returns.
- Android still registers the custom scheme. Incoming URLs no longer select a screen. Main's previous cold and warm route checks remain historical evidence for Expo Router. Decide whether to restore specific paths before adopting this branch.

## Verification

### Initial prototype

- With the [tested app revision](https://github.com/IgorKennyPavlov/dyelry/commit/5a92e96f0f73825be80862fa2bc6574455ab41c1), frozen install, `bun run check`, 289 Bun tests and production Android and iOS exports passed. Native iOS and web behavior were not tested.
- The [Android suite](../../../tests/e2e/android.ts) passed all 14 runs on a disposable Fold7 API 36 emulator with synthetic data. Each of the seven flows ran on a 411 dp dark cover display and a 320 dp light display with 1.3x text. They cover copies into fresh and previously visited tabs, cancellation, search, bodyweight records, unsaved drafts and Progress navigation.
- Additional emulator checks covered resizing from the cover to 1968 x 2184 and back, returning through the correct parents from a negative load warning, and signing out and back in. Settings and Import & export returned to Sessions. Back and Resume preserved the set start time. Stopping the timer opened the editor with the tabs restored and exactly one recorded set.
- Tapping the Pecs region and its list row opened the same muscle detail. The header arrow and Android Back returned to the map. Opening Exercise Data from an incomplete Volume report and going back retained Volume. The live rest timer prevented a reliable UI Automator read on the intermediate exercise screen, so that step was verified by screenshot.

### Progress stack details

- At [app revision aa4e4ff](https://github.com/IgorKennyPavlov/dyelry/commit/aa4e4ff68e8b0a9b5e7aabc2e9759f72e831acc5), `bun run check`, 289 Bun tests and production Android and iOS exports passed. Native iOS, web and spoken TalkBack remain untested.
- All six targeted runs passed on a disposable Fold7 API 36 emulator with synthetic data. The `progress`, `details` and `assignment` flows each ran at 411 dp in dark mode and 320 dp in light mode with 1.3x text. They covered returning from set review, changing dates to an empty period and back, and both canceling and saving an exercise assignment. The first run exposed a route name in Android's Back label. The shared header now supplies the translated label.
- Tapping Pecs on the map and in the list opened the same detail. Android Back dismissed the period and target dialogs before leaving the screen. The same detail stayed open when resizing from 1080 x 2520 to 1968 x 2184 and back. Returning through Exercise Data and the header arrow preserved the list's scroll position.
- The exercise chart retained Total volume through an Exercise Data visit and a round trip to Sessions. The header arrow returned to the selected Bench row with the Name A-Z sort intact.
