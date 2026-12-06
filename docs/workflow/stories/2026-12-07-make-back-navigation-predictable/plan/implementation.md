# Make Back navigation predictable

## Implementation

- Restore the header Back affordance on the editors that hide it. For a direct entry without a prior screen, provide a visible exit to the owning list or detail route. [Shared header](../../../../../src/components/nested-stack-header.tsx)
- Use the navigation removal guard for dirty drafts so header Back and Android Back ask the same question. Save and Delete close only after a successful mutation and bypass the discard prompt for that confirmed action. Initialize drafts from storage when opening the record or changing its identity. Preserve the in-memory draft on normal tab blur and refocus. [Workout write outcomes](../../../specs/2026-12-07-navigate-after-successful-workout-writes.md) · [Session editor](../../../../../src/features/workouts/session-editor.tsx) · [Exercise Data editor](../../../../../src/features/exercise-data/exercise-data-editor.tsx)
- Set `initialRouteName="session"` and `backBehavior="initialRoute"` on the tabs navigator. Keep each tab’s own stack so Back at another tab’s root returns to the current Sessions screen. Move the `/` redirect outside the tab navigator so it opens Sessions without adding a hidden tab to history. Use an explicit tab transition for copies after the write succeeds. [Tabs layout](../../../../../src/app/%28tabs%29/_layout.tsx) · [Create session from template](../../../../../src/features/workouts/session-list-item.tsx)

## Verification

- Run `bun run check` and `bun test`. On Android, verify header Back and system Back from clean and dirty editors, cancel and confirm the discard prompt, switch tabs with a draft, and open an editor directly. Verify that Save and Delete complete without a discard prompt after a successful write.
- Open `/` and verify it lands on the Sessions list. Leave a detail screen active in Sessions and verify Back from another tab’s root returns to that screen. From the Sessions list without prior navigation, verify Android handles Back directly. Check both copy directions and returning to an active timer after backing out.
