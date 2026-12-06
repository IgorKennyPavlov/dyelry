# INSTALL

Use Bun 1.4.2 and run `bun install`. Direct dependencies are pinned to exact versions.
Bun applies a 14-day minimum release age when resolving new npm versions and reuses existing lockfile resolutions.

# SERVE

`npx expo start --go -a`

When environment is loaded, press `r` in console to rebuild the app one more time - works better.

# BUILD

Install dependencies with `bun install --frozen-lockfile`.
Use Node.js 26.14.0 LTS for Expo and the pinned EAS CLI.
The EAS build profiles select Node.js 26.14.0 and use Bun 1.4.2 to install from the shared lockfile.

| Command | Android build profile |
| --- | --- |
| `bun run build:android` | `preview` |
| `bun run build:prod:android` | `production` |

## Development workflow

Run `bun run check` to check types, lint, and formatting without changing files.
The command stops at the first failing check.

| Command | Purpose |
| --- | --- |
| `bun run type-check` | Check the app and the local rules and tests in separate TypeScript projects. |
| `bun run lint` | Run ESLint on `src/` and the tooling and test files below. |
| `bun run format:check` | Check formatting of `.ts` and `.tsx` files under `src/` and the tooling and test files below. |
| `bun run fix` | Apply ESLint fixes to the same files as `lint`. |
| `bun run format` | Apply Prettier formatting to the same files as `format:check`. |

The tooling and test scope includes `eslint.config.js`, `babel.config.js`, `metro.config.js`, `tailwind.config.ts`, `nativewind-env.d.ts`, and `.js` and `.ts` files under `eslint-rules/` and `tests/`.

[Workflow and current stories](docs/workflow/README.md)
