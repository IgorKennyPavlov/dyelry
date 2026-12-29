# Audit locked Bun dependencies

The [GitHub Actions workflow](../../../.github/workflows/bun-audit.yml) checks the full [lockfile](../../../bun.lock), including transitive dependencies. On December 29, 2026, GitHub's dependency graph showed only the direct packages from `package.json`.

## Running the audit

The workflow runs daily at 04:17 UTC and on pull requests and pushes to `main` that change the workflow, manifest, lockfile, Bun configuration or patches. To run it manually, select **Actions > Bun dependency audit > Run workflow**. To inspect the same findings locally, run [`bun audit --json`](https://bun.sh/docs/pm/cli/audit).

The job has read-only repository access. It uses the Bun version in `package.json` and skips project dependency installation. The run summary lists every reported advisory. Any critical finding, any high finding outside the reviewed package and advisory pairs below, or a failed or invalid scan fails the job. Moderate and low findings remain visible. A successful run can still have open findings.

## Review on December 29, 2026

The full audit reported 4 high, 15 moderate and 5 low findings. All four highs also appeared with `--production`. Fresh Android and iOS production exports contained neither affected package in their Hermes source maps. This check covers the bundled JavaScript. Build tools run separately.

### domutils

`react-native-svg@15.16.0` brings in `css-select@5.2.2` and `domutils@3.2.2`. The app renders its own SVG shapes. It does not process external CSS or feeds through [removeSubsets](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) or [getFeed](https://github.com/advisories/GHSA-67qx-9g9r-35qr). Both issues concern excessive resource use.

Recheck if SVG input handling changes. Update through a compatible dependency chain that resolves `domutils` to 4.1.0 or later. The current selector library requires 3.x.

### node-forge

EAS CLI 27.11.0 pins 1.4.3 and the Expo toolchain also resolves 1.4.4. No use of the affected [HTTP hostname check](https://github.com/advisories/GHSA-9qhm-wq3j-j774) was found in the paths reviewed. Expo and EAS signing tools do use [PEM certificate parsing](https://github.com/advisories/GHSA-q5xr-2c22-5qfr). Use trusted signing inputs. Workout imports do not reach this tooling.

Prioritize 1.5.0 or later for both paths once the [seven-day release age](../../../bunfig.toml) allows it on January 3, 2027. Check the EAS pin separately and verify signing with disposable credentials before adopting any override.

## Verification

Run `bun why domutils` and `bun why node-forge` when either chain changes. Compare full audits, repeat production exports with source maps and remove each reviewed pair from the workflow as soon as the finding clears.

The workflow passed actionlint and local runs against the project and a clean lockfile. Synthetic reports covered new highs, critical severity changes, mismatched package names, malformed data and scanner failures. The frozen install, `bun run check` and `bun test` passed.
