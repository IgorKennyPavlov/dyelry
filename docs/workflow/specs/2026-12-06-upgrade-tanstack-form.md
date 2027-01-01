# Update TanStack Form

DYELry pins `@tanstack/react-form` and resolves form-core at `1.33.6`. Both use Store `0.11.3` through the same dependency tree. The December 28 check verified draft changes, reset and submission against the previous version. [Manifest](../../../package.json) [Lockfile](../../../bun.lock) [Release-age policy](../../../bunfig.toml) [React Form registry](https://registry.npmjs.org/@tanstack%2Freact-form) [Form-core registry](https://registry.npmjs.org/@tanstack%2Fform-core) [React Store registry](https://registry.npmjs.org/@tanstack%2Freact-store) [Store registry](https://registry.npmjs.org/@tanstack%2Fstore)

React `19.3.0` satisfies the peer ranges declared by React Form and React Store. React Store also accepts the locked React DOM `18.3.1` and the optional React 19 types. React DOM `18.3.1` itself requires React `^18.3.1`, which conflicts with the app's React `19.3.0`. That transitive mismatch predates the upgrade. Android verification used React Native. Web was outside verification. [Lockfile](../../../bun.lock) [React DOM registry](https://registry.npmjs.org/react-dom/18.3.1)

## Form behavior

The editors initialize and save through their existing defaults, validation, and store actions. The upgrade required no app source changes. React Form refreshes field bindings when a field name changes, and form-core preserves sibling fields whose names share a prefix during deletion. Form-core now gives explicit field-level defaults precedence during resets. DYELry's editors supply their defaults at the form level, including the indexed Exercise Data rows. [React adapter changelog](https://github.com/TanStack/form/blob/main/packages/react-form/CHANGELOG.md) [Form-core changelog](https://github.com/TanStack/form/blob/main/packages/form-core/CHANGELOG.md) [Exercise Data editor](../../../src/app/exercise-data-editor/exercise-data-editor-screen.tsx)

## Verification

- A clean Bun `1.4.2` frozen install, `bun run check`, all 89 Bun tests, and `git diff --check` passed. The Android production export generated Hermes bytecode version 96. The baseline and upgraded audits reported the same 36 advisory IDs, with none assigned to the upgraded TanStack packages.
- A disposable Android API 36 emulator running Expo Go `54.0.8` created and reopened a profile, a session and exercise with distinct titles and comments, a set with `42` kg, `7` reps, a `Hard` rating and a comment, and an Exercise Data record. Empty profile and set submissions showed the required-fields alert. Reopening a session after leaving an unsaved edit restored the saved comment.
- Exercise Data saved a checked unilateral flag and a `63%` body-weight rate. The draft contained Pecs `21%`, Front Delts `34%`, and Side Delts `45%`. Removing the middle row preserved the Pecs and Side Delts keys and values immediately, after saving and reopening, and after a cold app launch. An independent mounted form-core check also preserved an edited sibling on removal and restored the original values on reset.
- No iOS simulator runtime was available.
