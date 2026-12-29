# Choose the reporting period in Progress

[Progress](../../../src/app/progress/progress-screen.tsx) owns its selection independently of the Sessions week. The [selector](../../../src/app/progress/period/period-selector.tsx) stays available with empty results and retains the selection across tab changes.

- Last 7 days includes today and the six preceding local dates. Last 30 and 90 days follow the same rule. Presets advance at local midnight and refresh on resume.
- Custom dates include both endpoints. Apply requires ordered dates through today. Cancel and Back discard drafts. Custom and shifted labels match the [date picker](../../../src/shared/components/forms/date-picker.tsx) in both languages and show a single date once.
- The [period navigator](../../../src/shared/components/period-navigator.tsx) also appears in [Sessions](2026-12-27-browse-weekly-sessions.md). In Progress, its center opens the report period picker. Its arrows move by the full number of calendar dates. A forward step that reaches a future date is disabled. All time includes every dated Session and disables both arrows.

[Period selection](../../../src/app/progress/period/period.ts) uses the [Session list start](../../../src/shared/helpers.ts) from local midnight on the first date up to but excluding midnight after the last date. Undated Sessions are excluded. Active Sessions contribute eligible sets even with an unfinished final slot. Pending sets contribute nothing. [Muscle and exercise reporting](2026-12-27-inspect-training-progress.md) applies the [Progress metrics](2026-12-07-track-tension-time.md#progress-metrics) to the selected Sessions.

## Verification

- General checks standalone Android SDK 58 Hermes on a disposable Fold7 cover and at 320 dp with 1.35 font scale, in English and Russian, light and dark. Checks cover all presets, previous and next spans, tab return, empty results, disabled future navigation, Back, Cancel, reversed dates, one-day labels and matching picker dates.
- General's synthetic Sunday comparison counts 91 Pecs sets versus 92 with the old rolling cutoff. The late prior Sunday is excluded, local Monday midnight is included and the active set counts.
- Only the [automated period tests](../../../tests/unit/app/progress/period/period.test.ts) exercise midnight rollover and daylight saving transitions. iOS and TalkBack audio remain unverified.
