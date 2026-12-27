# Chart exercise progress

Requires items 1 and 3 in the [implementation order](../../../README.md#progression-charts).

1. Connect exercise detail to the [exercise series](../../../README.md#progression-charts). Keep the shared period, exercise title, Session ID and side consistent. Reset invalid selections predictably. Use the existing formatting conventions, including minutes and seconds.
2. Build a responsive plot with the installed SVG support. Keep selection, axes and navigation reusable by the muscle chart. Use legible labels and accessible controls with a text equivalent, no reliance on color or precision taps. Keep drawing and interaction bounded for long histories.
3. Cover selection and chart geometry with unit tests. Check the weight and hold examples from story 1 on Android, including switching from Max time to Total time on the same Session, changing period, stepping across gaps and returning to the exercise list. Verify dense, one-point, unavailable, timed and unequal-side fixtures.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. Follow the [phone checks](../../../README.md#redesign-checks) with matched before and after captures on the Fold7 cover and a narrow Android layout. Use disposable fixtures, both languages and themes, large text and accessibility labels. Record iOS coverage when available.

[Story](../README.md)
