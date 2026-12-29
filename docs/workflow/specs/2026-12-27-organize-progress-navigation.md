# Organize Progress navigation

[Progress](../../../src/app/progress/progress-screen.tsx) opens on Muscles and Last 7 days. Muscles and Exercises share one [period](2026-12-27-choose-progress-period.md). Changing dates keeps the focused muscle ID or exact exercise title even when its sets disappear. Changing profiles resets browsing state.

- [Muscles](../../../src/app/progress/muscles/muscle-overview.tsx) retains metric selection, totals, applicable weekly averages, weekly target editing, load exposure and contributing exercises. Only seven local dates enable the [map and comparisons](2026-12-27-compare-muscle-targets.md). Map and list open the same detail.
- [Exercises](../../../src/app/progress/exercises/exercise-overview.tsx) groups exact titles and shows Session and set counts, coverage and a missing assignment filter. Details show assignments and contributing Sessions. Both views retain [breakdowns and editor shortcuts](2026-12-27-inspect-training-progress.md).
- Each list keeps its search, sort and position behind the [focused detail](../../../src/app/progress/report/report-detail.tsx). The same Back arrow as the workout header returns to the list from either report. Its accessible name is localized. The underlying list stays mounted and hidden from accessibility while the detail is open. Period dialogs and target drafts handle Back first.

Navigation uses the existing workload calculations. Historical series and charts belong to separate items.

## Verification

General verified synthetic data on the Fold7 cover in Light English and at 320 dp in Dark Russian with 1.3 font scale. Checks covered six, seven and eight dates, All time, empty periods and return, filtered sorting, keyboard return, Cable fly editor return, coverage rising from 28 to 30 of 30 sets, weekly draft cancellation and a fresh Blank profile. Android's compressed accessibility tree exposed one detail control layer. General rechecked consolidated metrics and reported 252 passing tests. iOS and spoken TalkBack remain unverified.

[Workflow](../README.md#progression-charts)
