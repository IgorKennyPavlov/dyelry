# Confirm the selected backup before replacing data

## Implementation

- Capture the destination collection and profile when Import starts. Pass a confirmation callback from the ImpEx section into the existing import flow. After decoding, give the callback the display filename from the picker and use the captured collection and profile in the localized dialog.
- Use the decoded contents from that attempt if the user confirms. Keep the existing checks that the destination profile still exists before writing and that it is still active before updating live state. Use the existing replace operation and import error handling. [Workout store](../../../../../src/store/persistent-store/create-workout-store.ts) · [Backup loader](../../../../../src/store/persistent-store/file-system.ts)
- Add confirmation copy to both supported locales. Keep Clear and Export on their existing flows. [English strings](../../../../../src/global/i18n/en-US.json) · [Russian strings](../../../../../src/global/i18n/ru-RU.json)

## Verification

- Run `bun run check` and `bun test`. Cover picker cancellation, invalid data, canceled or dismissed confirmation, valid version 0 and version 1 files, write failure, and switching or deleting a profile while confirmation is pending.
- On Android, verify the confirmation shows the exact display filename, correct collection, and correct profile. Confirm a valid backup with disposable data and verify only that destination changes.
