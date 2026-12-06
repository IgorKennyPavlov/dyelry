# Adopt DYELry source formatting

## Change

Suggested commit title `Apply DYELry’s Prettier settings`.

## Implementation Notes

- Add the Prettier config at the repository root. Check that the existing Universe `prettier/prettier` rule resolves the same settings.
- Run Prettier directly, using a quoted source glob so Prettier expands it consistently.

## Validation

- Run `bun x prettier --check 'src/**/*.{ts,tsx}'`, `bun run type-check`, and `bun run lint`.
- Review the diff against a formatter run to confirm the commit is mechanical.
