# INSTALL

Use Bun 1.5.0 and run `bun install`. Direct dependencies are pinned to exact versions.
Bun applies a 7-day minimum release age when resolving new npm versions and reuses existing lockfile resolutions.

# SERVE

`npx expo start --go -a`

When environment is loaded, press `r` in console to rebuild the app one more time - works better.

# BUILD

Install dependencies with `bun install --frozen-lockfile`.
Use Node.js 26.14.0 LTS for Expo and the pinned EAS CLI.
The EAS build profiles select Node.js 26.14.0 and use Bun 1.5.0 to install from the shared lockfile.

| Command | Android build profile |
| --- | --- |
| `bun run build:android` | `preview` |
| `bun run build:prod:android` | `production` |

## Source layout

Start at the [root stack](src/app/root-stack.tsx) and [training tabs](src/app/training-tabs.tsx). Each tab owns its screens. For example, [Progress](src/app/progress/progress-screen.tsx) normally opens the [muscle overview](src/app/progress/muscles/muscle-overview.tsx), with the [body map and geometry](src/app/progress/muscle-map/) next to each other. See the [prototype comparison](docs/workflow/specs/2026-12-29-prototype-react-navigation.md) for the measured tradeoffs.

## Workout plans

In Settings, enable Gamification to open [Overview](docs/workflow/specs/2027-01-01-gamify-progress-overview/README.md) first. Tap Refresh to calculate XP and medals. Muscles and Exercises work with either setting. [Share reports](docs/workflow/specs/2027-01-01-share-progress-reports/README.md) as pictures or JSON. Only portable backups can restore a profile's training data.

See [Program version 1](docs/programs/v1/README.md) for the public JSON schema and examples. The [workout specs](docs/workflow/README.md#workout-implementation-order) describe Movements, Templates, guided recording and personal Program progress. Optional [Android timer cues](src/app/workouts/workout-cues.tsx) play bundled cowbell sounds through Expo Audio.

## Development workflow

Run `bun run check` to check types, lint, and formatting without changing files.
The command stops at the first failing check.

| Command | Purpose |
| --- | --- |
| `bun run type-check` | Check the app and the tooling and tests in separate TypeScript projects. |
| `bun run lint` | Run ESLint on `src/` and the tooling and test files below. |
| `bun run format:check` | Check formatting of `.ts` and `.tsx` files under `src/` and the tooling and test files below. |
| `bun run fix` | Apply ESLint fixes to the same files as `lint`. |
| `bun run format` | Apply Prettier formatting to the same files as `format:check`. |

The tooling and test scope includes `index.ts`, `plugins/`, `eslint.config.ts`, `babel.config.ts`, `metro.config.ts`, `tailwind.config.ts`, `nativewind-env.d.ts`, and `.js` and `.ts` files under `eslint-rules/` and `tests/`.

[Workflow and current stories](docs/workflow/README.md)

### Tests

Mirror each source path under `tests/unit/`. Run one suite with `bun test tests/unit/app/workouts/copy-navigation.test.ts`. Cross-feature scenarios and shared storage mocks belong in `tests/integration/`. Keep ESLint rule tests with their rules. Run all device-free suites with `bun test`. Native scenarios live in `tests/e2e/` and run separately.

### Android checks

Use a fresh, disposable English Fold7 AVD named `Fold7_DYELry_E2E` with the API 36 ARM64 Android image. Do not load personal data. Use Bun 1.5.0, Android SDK tools on PATH, a JDK, and the dependencies from the checkout. Run `bun run build:android:e2e` from a clean checkout. It builds HEAD in a temporary directory with a separate application ID and debugging enabled for fixture installation. Keep this APK local. Never distribute it.

After starting that AVD, check its serial with `adb devices` and confirm the name with `adb -s "$SERIAL" emu avd name`. Set APK to the printed path and REV to the printed revision. Install with `adb -s "$SERIAL" install -r "$APK"`. Run both widths with the following command.

```sh
bun run test:android --serial "$SERIAL" --apk "$APK" --revision "$REV"
```

Use `--flow overview`, `steps`, `prefill`, `program`, `effort`, `recovery`, `backup`, `copy`, `fresh`, `cancel`, `search`, `bodyweight`, `draft`, `progress`, `details`, `profiles` or `assignment` and optionally `--width cover` or `narrow` for one case. The runner verifies the installed APK hash, serial, AVD and package before clearing only the QA app. It sets the disposable display to 411 dp dark or 320 dp light with larger text. The profiles case starts with only legacy files. Other cases seed a synthetic profile by UUID. Inspect the printed temporary failure directory for the screenshot, hierarchy, step, app log and build details. Run `bun run test:android --help` for options. `bun run check` covers the TypeScript runner and builder without a device. Review appearance, touch comfort and spoken feedback separately.

On completion or interruption, close the named AVD, delete that disposable AVD in Device Manager and remove the printed temporary build and evidence directories when no longer needed.
