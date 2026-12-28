# Use `attempt` helpers for app errors

## Result contract

`attempt` runs a synchronous callback. `attemptAsync` invokes the callback inside its error boundary and awaits its return value, so both synchronous throws and asynchronous rejections produce a failure result. The `ok` field of `TResult` narrows to a precisely typed `value` on success or an `unknown` `error` on failure. The helpers return the original thrown value or rejection reason. Callers handle the result at the operation boundary and add context where the feature needs it. [Shared helpers](../../../src/global/attempt.ts)

Workout backup import validates the selected file before asking for confirmation. Publication failure triggers immediate rollback when the current file is missing and the previous file exists. If rollback also fails, the app warns and propagates the original publication error. If publication succeeds but cleanup fails, the app warns and keeps the newly published file authoritative. Workout editors navigate after a successful write. Startup reports profile and workout load errors through their existing recovery paths. [Backup import and export](../../../src/store/persistent-store/file-system.ts) · [File replacement](../../../src/store/persistent-store/store-files.ts) · [Workout writes and navigation](2026-12-07-navigate-after-successful-workout-writes.md) · [Hydration](../../../src/global/hooks/use-hydrated.ts)

## ESLint enforcement

`dyelry/prefer-attempt` is an error in authored `src/**/*.{ts,tsx}`. It reports native `try` statements and calls to a statically identifiable `.catch()` property on a receiver TypeScript recognizes as a Promise. Zod and other unrelated `.catch()` methods remain valid. The TypeScript project service is enabled for that app source scope. [ESLint configuration](../../../eslint.config.ts) · [Rule](../../../eslint-rules/prefer-attempt.ts)

Only the two native error boundaries inside the helpers have local exemptions. Callers use the result to run cleanup before surfacing a failure.

- Profile deletion attempts recovery after index publication. Recovery failures are logged, and a publication failure is rethrown. [Profile deletion](../../../src/store/persistent-store/store-files.ts)
- Appearance settings attempt to restore the previous native appearance when saving fails. The provider clears the saving state before throwing the restoration or save error. [Appearance provider](../../../src/global/appearance/appearance-provider.tsx)
- Language settings clear the saving state before displaying the failure alert. [Language settings](../../../src/features/settings/language-settings.tsx)

## Verification

- The frozen Bun install, `bun run check`, lint with zero warnings, and all 122 Bun tests passed. Independent review confirmed 23 helper outcomes, five differential storage probes for write order and error identity, and 18 expected lint diagnostics in TS and TSX. [Helper tests](../../../tests/unit/global/attempt.test.ts) · [Storage tests](../../../tests/integration/workout-migration.test.ts) · [Rule tests](../../../eslint-rules/prefer-attempt.test.ts)
- In five paired runs of the repository lint command, median wall time was 2.82 seconds at the base revision and 3.82 seconds with typed linting enabled. In three paired ESLint API runs on the candidate, the medians were 2.75 seconds with both the project service and rule disabled and 3.52 seconds with both enabled.
- The signed standalone Expo SDK 58 baseline and candidate ran under the review package on a disposable Android API 36 Fold7. The candidate used the exact app source, assets, Tailwind configuration, frozen lockfile, and Android appearance plugin. Its APK SHA-256 was `0e02e5c7f6cbf833594992d7f84f5ac69c6ac77d624472e3aeb2f8b8b8798e94`. Independent review matched ten paired Android hierarchies, including both import error alerts.
- Both builds cold-loaded the same synthetic data with all seven saved files byte-identical. The native picker rejected a wrong-collection backup before confirmation. Confirming a valid backup with write access denied showed the filesystem error and preserved all seven files. Restoring access and retrying published exactly the selected Sessions backup. The other six saved files and the source backups retained their original bytes, and the restored session appeared after a cold start.
- On the candidate, a denied Session save kept the draft open and preserved the saved files. Retry saved the title and completed navigation. Dark appearance and Russian persisted across a cold restart. Both builds preserved all six profile workout files on profile switching and recovered from a corrupt synthetic profile index after restoring the original bytes and tapping Retry.
