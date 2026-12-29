# Require explicit type-only imports

ESLint reports implicit type-only imports as errors in `.ts` and `.tsx` files through `@typescript-eslint/consistent-type-imports`. The rule accepts both declaration-level `import type` and inline `type` on individual specifiers. [ESLint configuration](../../../eslint.config.ts)

The migration fixed 34 findings across 26 files. It used `import type` for wholly type-only declarations and inline `type` for type specifiers in mixed imports. These changes preserved module paths, import order, and runtime bindings. The app layout loads the global stylesheet and initializes i18n through bare imports. [App layout](../../../src/app/root-stack.tsx)

## Verification

- `bun run check` passed. ESLint probes rejected implicit type-only imports in `.ts` and `.tsx` files and accepted both explicit forms. [Local checks](2026-12-06-unify-local-checks.md)
- Expo’s Android Babel transform emitted identical runtime JavaScript before and after the migration in all 26 changed files.
- Expo Go on `emulator-5554` loaded the app from local Metro and rendered the Session List with the existing device data. The Android Metro export also produced a Hermes bundle.
