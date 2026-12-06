# Colocate components and shorten imports

## Change

Suggested commit title `Colocate components and shorten imports`.

## Implementation Notes

- Inventory component consumers and place each feature-owned component at the closest common owner under `src/features/<feature>/`. Reserve `src/components/` for reusable cross-feature UI so its location signals where it can be reused. Group private companions with their owner and keep one component per module.
- Keep `src/app/` for route and layout modules so companion files stay outside route discovery. Preserve route groups, dynamic parameters, and each route module’s local default export. [Expo Router route conventions](https://docs.expo.dev/router/basics/core-concepts/)
- Place the session timer in `src/features/workouts/session/timer.tsx` and the editor used by session and template routes in `src/features/workouts/sets/set-editor.tsx`. Keep the reusable input in `src/components/forms/input.tsx`.
- Configure the single `@/*` mapping to `./src/*` in [tsconfig.json](../../../../../tsconfig.json). Expo Metro reads TypeScript aliases. Verify Metro and the current ESLint setup before adding resolver configuration. Keep root configuration imports resolvable independently of the app alias. [Expo alias setup](https://docs.expo.dev/router/installation/#configure-path-aliases)
- Use `@/` across ownership boundaries and wherever an import would begin with `../../`. Keep short relative paths for nearby files within the same owner. Import directly from defining modules and update type and side-effect paths along with value imports.
- Add an [ESLint](../../../../../eslint.config.js) error for module paths beginning with `../../` throughout authored JavaScript and TypeScript under `src/`. Apply it to static imports, including type and side-effect imports, and to literal `import()` and `require()` paths. Keep the existing ban on re-exports.
- Update the placement guidance in [AGENTS.md](../../../../../AGENTS.md) once the ownership and import conventions are implemented.

## Validation

- Run `bun run check` and build an Android Metro bundle. Verify the generated Expo Router route list and dynamic parameters match the baseline. Check that all alias imports resolve to the same intended modules.
- Open a session set editor, a template set editor, and the session timer on Android. Check a shared form field and nested header. Verify that shared i18n and stylesheet initialization still runs.
- Verify ESLint accepts an `@/` import and a nearby `../` import, rejects paths beginning with `../../` in route and non-route modules, and still rejects re-exports. Check type and side-effect imports and literal `import()` and `require()` paths.
