# Compose workouts from Templates

## Suggested order

1. Build on [Movements](../../2026-12-31-introduce-movements/README.md), [settings safeguards](../../2026-12-31-protect-movement-settings/README.md) and [rename and merge](../../2026-12-31-rename-and-merge-exercises/README.md). The [effort guide](../../2026-12-31-explain-set-effort/README.md) can ship independently.
2. Start with the existing Template to Session copy. Expose it through Add session and try inserting an independent copy into existing workouts. Resolve [Template contents and selection](../questions.md#template-contents) before changing the stored format. Map occurrence references within each copy. Preserve repeated titles and order.
3. Try deferred detail entry and the Stop confirmation preference independently. Keep the [current timer](../../../specs/2026-12-27-focus-set-timer.md) as the source of measured times. A failed write or canceled Stop cannot advance the sequence. Keep pending results accessible across navigation and restart.
4. Model order, when to enter details and history grouping separately. Compare the [editor options](../questions.md#preparation-and-recording) with the same exercises. Test a drop set first, then alternating exercises, then a combination. Document how editing, removal, partial completion, copying and [backup](../../../specs/2026-12-28-back-up-profile-preferences.md) preserve the links.
5. Revisit the boundary with [Programs](../../2026-12-28-share-training-programs/plan/implementation.md) before publishing a format. Keep local preparation choices separate from the portable contract until explicitly agreed.

## Verification direction

- Compare ordinary, grouped and deferred entry with identical measurements. Check pending details after restart, actual rest between sets, duplicate titles, independent copies, cancel and retry. Verify identical Progress totals and an intact history after deleting a source Template.
- Check both Stop preferences with separate intentional taps. Confirm one action produces one transition and no navigation implicitly starts a timer.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check English, Russian, both themes and enlarged text. Record iOS checks when available.

[Story](../README.md) | [Open questions](../questions.md)
