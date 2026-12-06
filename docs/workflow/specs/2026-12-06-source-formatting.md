# Adopt DYELry source formatting

The Prettier CLI and editors configured to use Prettier share DYELry’s root configuration for `.ts` and `.tsx` files under `src/`. [Prettier configuration](../../../.prettierrc.json)

## Formatting rules

| Setting | Value | Effect |
| --- | --- | --- |
| `singleQuote` | `true` | Prefer single quotes for string literals. |
| `semi` | `false` | Omit optional semicolons. |
| `trailingComma` | `'all'` | Add trailing commas to multiline constructs where the syntax allows them. |
| `printWidth` | `150` | Use 150 characters as the target line width. |

Run `bun x prettier --write 'src/**/*.{ts,tsx}'` to apply the formatting. `bun run lint` uses the Universe native ESLint preset, which reads the same Prettier configuration and reports formatting differences as `prettier/prettier` warnings. [ESLint configuration](../../../eslint.config.js)

## Verification

```sh
bun x prettier --check 'src/**/*.{ts,tsx}'
bun run type-check
bun run lint
```

All three checks passed locally, and ESLint reported zero warnings. All 92 tracked TypeScript source files matched fresh Prettier output from the pre-formatting baseline.
