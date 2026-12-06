# Colocate components and shorten imports

## Change

Suggested commit title `Colocate components and shorten imports`.

## Implementation Notes

- Read the [open placement and lint questions](../questions.md) before turning this story into a task. Inventory component consumers and map each changed component to its closest owner.
- Keep route files, route groups, and dynamic parameters where Expo Router expects them. Route modules keep their local default export. Place extra non-route modules outside `src/app`. Group a component’s private children beneath that component when it needs a directory. [Expo Router route conventions](https://docs.expo.dev/router/basics/core-concepts/)
- Use the timer, shared session/template set editor, and cross-feature form controls as the initial examples. Keep placement changes limited to modules whose ownership becomes clearer.
- Configure the proposed `@/*` to `./src/*` in [tsconfig.json](../../../../../tsconfig.json). Expo Metro already reads TypeScript aliases. Verify Metro and the current ESLint setup before adding any resolver configuration. Keep root configuration imports resolvable independently of the app alias. [Expo alias setup](https://docs.expo.dev/router/installation/#configure-path-aliases)
- Import by alias at feature or shared-module boundaries and when a relative import would climb multiple levels. Keep nearby relative imports within an owner. Update type and side-effect paths along with value imports. If the lint rule is adopted, enforce the agreed depth in [ESLint](../../../../../eslint.config.js).
- Update the placement guidance in [AGENTS.md](../../../../../AGENTS.md) once the ownership and import conventions are implemented.

## Validation

- Run `bun run check` and build an Android Metro bundle. Verify the generated Expo Router route list and dynamic parameters match the baseline. Check that all alias imports resolve to the same intended modules.
- Open a session set editor, a template set editor, and the session timer on Android. Check a shared form field and nested header. Verify that shared i18n and stylesheet initialization still runs.
- If lint enforcement is enabled, exercise an alias import, an allowed nearby relative import, and a rejected chained parent import in the agreed scope.
