# Standardize regular source filenames

## Change

Suggested commit title `Use kebab-case filenames for shared hooks`.

## Implementation Notes

- Inventory filenames and references before renaming. Preserve module contents apart from affected import or export paths.
- Check the tracked-file diff for unintended moves in [src/app](../../../../../src/app).

## Validation

- Search for stale module paths, run `bun run check`, and open the session list and switch users on Android.
