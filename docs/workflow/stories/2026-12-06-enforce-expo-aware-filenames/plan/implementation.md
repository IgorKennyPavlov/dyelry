# Enforce Expo-aware source filenames

## Implementation

- Register a `filename-kebab-case` error in DYELry’s local ESLint plugin and run it over `src/**/*.{js,jsx,ts,tsx}`. Check the file basename after removing the language extension and applicable platform or declaration suffixes. Report the filename without attempting a rename. [ESLint configuration](../../../../../eslint.config.js)
- Match route exceptions by filename and location under `src/app/`. Cover `_layout`, bracketed dynamic and catch-all segments, and router-reserved names such as `+not-found`, root `+native-intent`, and the `+api` suffix where the installed Expo Router supports them. Route group directories continue to follow Expo Router’s rules. [Route tree](../../../../../src/app)

## Verification

- Test the configured rule with kebab-case and invalid ordinary names inside and outside the route tree. Verify route naming exceptions, including that `_layout.tsx` and `[sessionID].tsx` only qualify under `src/app/`.
- Run `bun run check` and `bun test`. Inspect any existing violations before renaming an ordinary file and update its direct imports if a rename is needed. Verify the route tree still exposes the same URLs and parameter names.
