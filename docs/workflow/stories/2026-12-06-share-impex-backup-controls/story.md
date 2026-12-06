# Share ImpEx backup controls

Status: Story

## User Value

Sessions, Templates, and Exercise Data use consistent backup controls on the ImpEx screen.

## Context

ImpEx repeats the control layout and confirmation handlers for each collection. The three stores already provide profile-specific import and export operations. [ImpEx screen](../../../../src/features/impex/impex.tsx) · [Workout store](../../../../src/store/persistent-store/create-workout-store.ts)

## Scope

- Use one section component for each collection’s Clear, Export, and Import controls. Keep each section’s labels and store actions explicit.
- Preserve button order, styling, translations, and confirmation timing. Keep the current protection against a stale clear prompt affecting a different active profile.

## Acceptance Direction

- All nine controls perform the same operations on the same collections as before. Canceling Clear or Import leaves data intact.
- Export and import still use the existing file handling and backup validation. The selected-backup confirmation follows as its own work item.

## Story Documents

- [Implementation plan](plan/implementation.md)
