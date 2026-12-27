# Focus the screen on the set timer

A mistimed set is hard to reconstruct. I need to see the clock from a distance and be able to finish deliberately, even with shaky hands.

## Direction

- Use the full screen for the idle and running timer at every width. Show the exercise, set identity, large elapsed digits and one unmistakable Start or Stop action. Keep the action clear of Android controls.
- Keep Start immediate and Stop guarded. Canceling Stop continues the same interval. Back leaves a running set resumable. Do not put editable fields, tabs, a second pane or exercise navigation beside the clock.
- Keep the manual timing contract on main. Voice controls and changing the Stop timestamp are separate work.

## Acceptance direction

- Start records one start. Reopening a running set shows elapsed time from that start. A rapid double tap cannot confirm Stop or create a second set.
- Only a successful finish opens the same set's details. A failed write leaves the user able to retry. Cancel and Back never invent an end or lose a recorded start.

Builds on [Navigate exercises and sets in a workout](../specs/2026-12-27-navigate-workout-details.md).

## Implementation

1. Restyle [Timer](../../../src/features/workouts/session/timer.tsx) around its existing route IDs and persisted start. Refresh immediately on focus and foreground, then derive elapsed time from the timestamp. Use stable digits that fit long intervals. Clear redundant refreshes on blur.
2. Keep [tab visibility](../specs/2026-12-07-derive-tab-bar-visibility-from-route.md) route-driven. Handle top and bottom insets once, including under three-button navigation. Keep accessible Back, distinct Start and Stop states and a separate cancelable finish confirmation.
3. Preserve add versus resume and clear the planned marker only at successful start. On the current manual flow, record the end at confirmation. Keep [write and navigation ordering](../specs/2026-12-07-navigate-after-successful-workout-writes.md), including route replacement after finish. Reconcile against the current timer spec if that contract changes before implementation.

## Verification

- Time Reps and Time exercises, including a copied set. Leave before starting, return mid-set, background and foreground, cancel Stop, delay confirmation and verify recorded timestamps and the final route.
- Try rapid repeated taps, simulated failed start and finish, gesture and three-button navigation, large text and a Fold7 resize while running. Verify one set ID, one saved interval and no action under the system bar.

Apply the [shared checks](../README.md#redesign-checks) to this story.
