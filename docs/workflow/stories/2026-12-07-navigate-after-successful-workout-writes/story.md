# Keep editors open when workout writes fail

Status: Story

## User Value

When a save fails, the editor stays open with the draft available to retry. Successful edits and deletions return to the appropriate screen.

## Context

Workout store actions return `void`. The persistence wrapper can reject a write and report the failure, but editor handlers still dispatch their navigation actions. Session deletion even dispatches navigation before asking the store to delete the record. [Store persistence](../../../../src/store/persistent-store/create-workout-store.ts) · [Session editor](../../../../src/features/workouts/session-editor.tsx) · [Set editor](../../../../src/features/workouts/sets/set-editor.tsx)

## Scope

- Make the outcome of a workout mutation available to the screen. Navigate after successful writes in Session and Template editors, Exercise Data, and create or copy actions that move to another screen.
- Apply the same outcome to timer Start and Stop. Start enters the running state after the start time is saved, and Stop opens the set editor after the end time is saved.
- Use explicit navigation for successful actions. Replace an editor with a newly created detail screen and return to the owning route after edits or deletes.

## Acceptance Direction

- A rejected write leaves the user on the same screen with the draft or timer available to retry. An unchanged but valid edit can close normally.
- Saving or deleting a record navigates once, after the store confirms the outcome. Successful actions reach their expected destinations, including timer Stop and copies between Sessions and Templates.

## Story Documents

- [Implementation plan](plan/implementation.md)
