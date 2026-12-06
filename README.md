# INSTALL

Use Bun 1.4.2 and run `bun install`. Direct dependencies are pinned to exact versions.
Bun applies a 14-day minimum release age when resolving new npm versions and reuses existing lockfile resolutions.

# SERVE

`npx expo start --go -a`

When environment is loaded, press `r` in console to rebuild the app one more time - works better.

# BUILD

Install dependencies with `bun install --frozen-lockfile`.
Both Android build commands use the pinned EAS CLI, which requires Node `^20.18.3 || >=22.0.0`.
EAS build profiles use Bun 1.4.2 to install from the shared lockfile.

| Command | Android build profile |
| --- | --- |
| `bun run build:android` | `preview` |
| `bun run build:prod:android` | `production` |

## Development workflow

Run `bun run check` to check types, lint, and formatting without changing files.
The command stops at the first failing check.

| Command | Purpose |
| --- | --- |
| `bun run type-check` | Check TypeScript types. |
| `bun run lint` | Run ESLint on `src/`. |
| `bun run format:check` | Check formatting of `.ts` and `.tsx` files under `src/`. |
| `bun run fix` | Apply ESLint fixes in `src/`. |
| `bun run format` | Format `.ts` and `.tsx` files under `src/`. |

[Workflow and current stories](docs/workflow/README.md)
