# Organize Progress navigation

[Progress](../../../src/app/progress/progress-screen.tsx) opens on Muscles and Last 7 days. Muscles and Exercises share one [period](2026-12-27-choose-progress-period.md). Changing dates keeps the focused muscle ID or exact exercise title even when its sets disappear. Changing profiles resets browsing state.

- [Muscles](../../../src/app/progress/muscles/muscle-overview.tsx) retains metric selection, totals, applicable weekly averages, weekly target editing, load exposure and contributing exercises. Only seven local dates enable the [map and comparisons](2026-12-27-compare-muscle-targets.md). Map and list open the same detail.
- [Exercises](../../../src/app/progress/exercises/exercise-overview.tsx) groups exact titles and shows Session and set counts, coverage and a missing assignment filter. Details show assignments and contributing Sessions. Both views retain [breakdowns and editor shortcuts](2026-12-27-inspect-training-progress.md).

The [Progress stack](../../../src/app/progress/progress-stack.tsx) registers [muscle detail](../../../src/app/progress/muscles/muscle-detail/muscle-detail-screen.tsx) and [exercise detail](../../../src/app/progress/exercises/exercise-detail/exercise-detail-screen.tsx). The map and the muscle list push the same screen with a muscle ID. An exercise row passes its exact title and whether the user opened it from Review unassigned. Saving a new assignment from that filter returns to the updated list after the editor closes. Cancel returns to the chart.

The [Progress provider](../../../src/app/progress/progress-provider.tsx) shares the reporting period, muscle metric and derived report for the lifetime of the stack. The Muscles and Exercises switch stays on the overview. Each list keeps its own search, sort, selection and scroll position. Each detail owns its chart selection and breakdown search. Exercise Data and set review can open above a detail and return to it.

The [detail content](../../../src/app/progress/report/report-detail.tsx) scrolls below the same stack header as a workout. The header arrow and Android Back return to the overview. Period dialogs and target drafts handle Back first. Only the focused screen should expose its controls to accessibility.

## Verification

See the [Progress stack checks](2026-12-29-prototype-react-navigation.md#progress-stack-details) for details, editor returns and Back on the Fold7.

General verified synthetic data on the Fold7 cover in Light English and at 320 dp in Dark Russian with 1.3 font scale. Checks covered six, seven and eight dates, All time, empty periods and return, filtered sorting, keyboard return, Cable fly editor return, coverage rising from 28 to 30 of 30 sets, weekly draft cancellation and a fresh Blank profile. Android's compressed accessibility tree exposed one detail control layer. General rechecked consolidated metrics and reported 252 passing tests. iOS and spoken TalkBack remain unverified.

[Workflow](../README.md#progression-charts)
