# Chart exercise progress

I want to see whether I lifted more, held longer or did more total work, and inspect the exact sets behind a point.

## Acceptance

- In exercise detail, show one chart at a time. Reps offers Max weight by default, Max set volume and Total volume. Time offers Max weight, Max time by default and Total time. No rep-count filter.
- Plot one observation per Session in chronological order. Show latest and period high, units, a selected date, result and its set rows including load and reps or time. Mark all winning sets for a maximum. Show all contributors for totals. Separate unequal sides and label missing readings. Never connect across an unavailable measurement.
- Preserve the selected Session across metric changes. Support direct selection and previous and next controls. Keep every point inspectable for dense histories, single points and ties. No extra chart tab or change to the underlying workout.

## Implementation

Requires items 1 and 3 in the [implementation order](../README.md#progression-charts).

1. Connect exercise detail to the [exercise series](../README.md#progression-charts). Keep the shared period, exercise title, Session ID and side consistent. Reset invalid selections predictably. Use the existing formatting conventions, including minutes and seconds.
2. Build a responsive plot with the installed SVG support. Keep selection, axes and navigation reusable by the muscle chart. Use legible labels and accessible controls with a text equivalent, no reliance on color or precision taps. Keep drawing and interaction bounded for long histories.
3. Cover selection and chart geometry with unit tests. Check the weight and hold examples from story 1 on Android, including switching from Max time to Total time on the same Session, changing period, stepping across gaps and returning to the exercise list. Verify dense, one-point, unavailable, timed and unequal-side fixtures.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. Follow the [phone checks](../README.md#redesign-checks) with matched before and after captures on the Fold7 cover and a narrow Android layout. Use disposable fixtures, both languages and themes, large text and accessibility labels. Record iOS coverage when available.

[Workflow](../README.md#progression-charts)
