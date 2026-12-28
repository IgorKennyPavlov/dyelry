# Reconstruct bodyweight history

History reconstruction is a private, one-time operation on a copy. The [version 3 loader](2026-12-28-track-bodyweight-loads.md) accepts old single weights without interpreting the user's intent.

## Review and rehearsal

1. Identify the profile and fingerprint the original exports and cleaned baseline. Scope each match by Session, exercise slot and set. Compare timestamps, title changes, side and measurements. Resolve missing or ambiguous counterparts individually.
2. Keep original values, the cleaned row, current percentage, evidence, decision and [report differences](2026-12-28-report-bodyweight-progress.md) together outside Git. Record estimates separately from observations. A title, rate or neighboring weigh-in alone cannot settle an ambiguous weight. Wait for the user's interpretation before changing a case.
3. Check the source fingerprints again. Apply only agreed decisions to a new copy. Confirm that rerunning makes no further changes. Preserve unrelated fields, exercise order, IDs, timestamps, effort, reps and comments. Keep Templates out of the review.
4. Validate both files with the [app decoder](../../../src/store/persistent-store/workout-json.ts). Reconcile the whole inventory, exercise loads and [muscle totals](../../../src/features/stats/weekly-stats.ts) including both sides. A percentage below 100% can change the exercise series even if muscle totals are unchanged.
5. Keep both source generations and the decision record. A separate live replacement requires checking the current phone for new or changed records, reconciling them first and obtaining approval. Never use personal files as test fixtures.

## Verification

The final review resolved every candidate. The private rehearsal verified source fingerprints and checked that only approved fields changed. It stopped on a stale baseline. An interrupted write left the sources intact and a retry produced identical results. Both files passed the app decoder and round-trip checks. Set counts, volume, tension and exposure agreed for every muscle group on both sides.

The [Android checks](2026-12-28-track-bodyweight-loads.md#verification) used synthetic data for the upgrade, cancellation, import, restart and export. A new set survived another restart and export exactly once. Live replacement remains a separate decision.
