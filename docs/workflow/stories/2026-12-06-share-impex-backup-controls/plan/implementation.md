# Share ImpEx backup controls

## Implementation

- Read the active profile on the ImpEx screen. Pass the section’s translated button labels and bound Clear, Export, and Import operations into a feature-owned component colocated with the screen.
- Put the repeated view and confirmation handling in that section. Preserve existing spacing between collections and the active-profile check when confirming Clear. Use the existing store methods for Import and Export. [ImpEx route](../../../../../src/app/%28tabs%29/impex.tsx)

## Verification

- Run `bun run check` and `bun test`. On Android with disposable data, verify the nine buttons still dispatch to the correct collection, Clear and Import can be canceled, and Export opens the share chooser.
- Verify a Clear confirmation for a previously active profile cannot clear the new active profile’s data.
