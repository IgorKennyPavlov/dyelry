# Focus the screen on the set timer

## Implementation

1. Restyle [Timer](../../../../../src/features/workouts/session/timer.tsx) around its existing route IDs and persisted start. Refresh immediately on focus and foreground, then derive elapsed time from the timestamp. Use stable digits that fit long intervals. Clear redundant refreshes on blur.
2. Keep [tab visibility](../../../specs/2026-12-07-derive-tab-bar-visibility-from-route.md) route-driven. Handle top and bottom insets once, including under three-button navigation. Keep accessible Back, distinct Start and Stop states and a separate cancelable finish confirmation.
3. Preserve add versus resume and clear the planned marker only at successful start. On the current manual flow, record the end at confirmation. Keep [write and navigation ordering](../../../specs/2026-12-07-navigate-after-successful-workout-writes.md), including route replacement after finish. Reconcile against the current timer spec if that contract changes before implementation.

## Verification

- Time Reps and Time exercises, including a copied set. Leave before starting, return mid-set, background and foreground, cancel Stop, delay confirmation and verify recorded timestamps and the final route.
- Try rapid repeated taps, simulated failed start and finish, gesture and three-button navigation, large text and a Fold7 resize while running. Verify one set ID, one saved interval and no action under the system bar.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
