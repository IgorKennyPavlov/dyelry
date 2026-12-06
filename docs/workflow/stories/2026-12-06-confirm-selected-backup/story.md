# Confirm the selected backup before replacing data

Status: Story

## User Value

Before replacing saved data, users can see the backup filename, the collection it will replace, and the destination profile.

## Context

ImpEx currently asks for confirmation before opening the file picker. The backup loader already validates version 0 and version 1 backups before replacing a collection. [ImpEx screen](../../../../src/features/impex/impex.tsx) · [Backup file handling](../../../../src/store/persistent-store/file-system.ts)

## Scope

- Implement after the shared ImpEx controls refactor. Open the picker first and validate the selected file using the existing decoder.
- Show a localized replacement confirmation naming the file, collection, and profile. Replace the captured profile’s collection only after confirmation.

## Acceptance Direction

- Canceling the picker or dismissing or canceling the confirmation leaves saved records and the backup file intact. Invalid backups show an error before confirmation.
- A confirmed import uses the validated contents. A profile switch cannot redirect the replacement, and deleting the target profile while an import is pending cannot recreate its data.
- Valid legacy and current backups import through the same path, and replacement failures preserve the existing recovery behavior.

## Story Documents

- [Implementation plan](plan/implementation.md)
