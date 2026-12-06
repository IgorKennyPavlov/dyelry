# Make Back navigation predictable

Status: Story

## User Value

Users can leave an editor using its header or Android Back, return to the expected screen, and keep unsaved edits when switching tabs.

## Context

The Exercise and Exercise Data editors hide the header Back arrow. Exercise Data resets its draft when the screen loses focus, and the Session editor reloads saved values on focus. At tab roots, Back falls through the hidden index tab, which redirects to Sessions. Copying a session to Templates also relies on a cross-tab `replace` that changes tab history. [Exercise editor](../../../../src/features/workouts/exercises/exercise-editor.tsx) · [Exercise Data editor](../../../../src/features/exercise-data/exercise-data-editor.tsx) · [Tabs layout](../../../../src/app/%28tabs%29/_layout.tsx) · [Home redirect](../../../../src/app/%28tabs%29/index.tsx)

## Scope

- Make header and Android Back follow the same editor exit policy. Provide a visible exit and a route-specific fallback for editors opened directly. Confirm discard only when leaving would remove an editor with unsaved changes.
- Preserve a draft across tab switches while its editor remains open for the same profile. Use the confirmed workout write outcome to close after Save or Delete without a discard prompt. [Workout write outcomes](../../specs/2026-12-07-navigate-after-successful-workout-writes.md)
- Make Sessions the home tab. Keep the `/` redirect outside tab history and handle copying between Sessions and Templates as a tab transition.

## Acceptance Direction

- A clean editor exits directly. A dirty editor prompts before discarding, and canceling the prompt preserves the draft. Switching tabs away and back preserves pending edits.
- Opening `/` lands in Sessions. Android Back from another tab’s root returns to the active screen in the Sessions stack. Android handles Back from the Sessions list when there is no earlier screen.
- Direct links into editors provide a way back to their owning screen.
- Leaving an active timer preserves its saved start time so the set can be resumed.

## Story Documents

- [Implementation plan](plan/implementation.md)
