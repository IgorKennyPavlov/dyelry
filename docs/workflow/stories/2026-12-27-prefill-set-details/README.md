# Prefill set details from workout history

I usually repeat the same load and reps. I want the new set ready to correct or save, with a way to turn that help off everywhere.

## Direction

- Add one app-wide "Prefill new sets" preference in Settings, on by default. Keep history strictly within the current profile. Turning it off leaves otherwise empty values blank and preserves explicit plans.
- Suggest the last completed matching set's weight and reps, or only weight for Time. Prefer the same Session, then earlier Sessions. Match the exact exercise title. Show a compact source hint so a suggestion is easy to distinguish from an actual entry.
- For unilateral movements, put Left / Right above weight and reps. Wait for the user to choose a side unless a Template supplies it. Use only history for that side, even if the other side has a more recent set.
- Offer suggestions only in a fresh Session details draft. Keep copied plan values, saved details and manual input. Never infer effort, side, comments or timestamps from history. Templates themselves do not use this preference.

## Acceptance direction

- A first set can use the last workout. The next set can use today's correction. An explicit zero is a value. No eligible match leaves the fields blank. The effort default remains "OK" when absent.
- Switching sides refreshes only suggested values. With no matching history, clear the previous side's suggestions and source hint. Keep manual edits and explicit Template values in place.
- Only Save persists the suggested numbers. Opening, canceling, rerendering, toggling the setting or changing accounts cannot overwrite an entry, save a suggestion or leak another profile's history.

Builds on [Enter and correct set details](../../tasks/2026-12-27-redesign-set-entry.md).

[Implementation plan](plan/implementation.md) | [Redesign sequence](../../README.md#redesign-stories)
