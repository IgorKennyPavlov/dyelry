# Update Zustand and Immer

## Implementation Notes

- Use the [Zustand release notes](https://github.com/pmndrs/zustand/releases/tag/v5.1.0) and [Immer 11 notes](https://github.com/immerjs/immer/releases/tag/v11.0.0). Verify return types and error handling where hydration is awaited. After durable relocation lands, test the latest persisted format and the legacy upgrade path.

## Validation

- Run persistence fixtures and test cold boot, profile switches, and repeated saves in a seeded Android install. Compare before-and-after saved state for the same actions.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
