# Make Back navigation predictable

## Editor drafts

Session, Template, Exercise, Set, and Exercise Data editors share one removal guard. Header and Android Back close a clean editor immediately. If current values differ from the values at opening, leaving prompts for Cancel or Discard. Cancel keeps the draft. Reverting the changed values makes the draft clean again. Switching tabs preserves the draft while the editor remains open for the same profile. Opening a different record initializes a fresh draft. [Editor draft hook](../../../src/shared/hooks/use-editor-draft.ts)

Save and Delete close the editor after a successful write outcome, including a valid unchanged save. That exit releases the removal guard. A failed write keeps both the draft and its guard available for retry. [Workout write outcomes](2026-12-07-navigate-after-successful-workout-writes.md)

## Back destinations and tab history

The [root stack](../../../src/app/root-stack.tsx) opens [training tabs](../../../src/app/training-tabs.tsx) for the active profile. Sessions is the initial tab. Android Back from another tab root returns to the current Sessions screen, including an open detail or editor. Android handles Back at the Sessions list.

Each detail or editor normally returns to its previous screen. The [shared Android stack header](../../../src/app/components/nested-stack-header.tsx) announces Back in the app language. The [Progress details](2026-12-27-organize-progress-navigation.md) return to their overview through the normal stack. Saving a missing assignment returns to the updated list. The [set shortcut](../../../src/app/workouts/set-history-routes.ts) supplies any missing parent screens in Sessions. The same Exercise Data editor returns to the Library or Progress screen that opened it. Reviewing a flagged set from Progress also returns to Progress. [Workout stacks](2026-12-07-flatten-session-and-template-stacks.md#back-and-owner-identity)

Copying between Sessions and Templates switches to the destination tab after the copy is saved. Both tab stacks retain their current screens and drafts. Copying within Templates saves the copy and requests a return to the list. If the source editor is dirty, Cancel keeps the source draft and the saved copy. Back from a running timer preserves its saved start time so the same set can resume. [Session editor](../../../src/app/workouts/workout-editor/workout-editor-screen.tsx) · [Template row](../../../src/app/library/templates/template-row.tsx) · [Activity timer](../../../src/app/sessions/set-timer/set-timer-screen.tsx)

## Verification

- `bun run check`, all 100 tests in `bun test`, and Git whitespace checks passed. Independent review checked the editor bindings, local history, and fallback. This change retained all 18 public routes and the nine layouts that existed at the time. [Later stack flattening](2026-12-07-flatten-session-and-template-stacks.md)
- A signed standalone Expo SDK 58 APK built from the reviewed source passed on a disposable API 36 Android Fold7 with synthetic data. Native checks covered header and hardware Back, clean and dirty editors, Cancel and Discard, restored drafts and record changes, successful Save and Delete, cold and warm owning routes, Sessions history, and both copy directions. A denied write kept the saved file and draft intact, and retry succeeded. The native picker opened confirmation for a synthetic backup and Cancel preserved the saved file.
- Header and hardware Back both returned from a running timer to its exercise. The saved start timestamp matched after both resumes and after Stop opened the Set editor. Native verification covered Android.
