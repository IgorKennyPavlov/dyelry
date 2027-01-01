# Overview decisions

## What should the map show?

[Muscles](plan/implementation.md#workload-and-xp-maps) follows the selected workload metric for every period. The gamified Overview shows XP distribution. With Gamification off, should Overview reuse the current Muscles metric or leave the figure in Muscles only? Reusing the selection keeps a map on Overview without adding a preference.

Does the proposed XP split make sense? Divide each set across positive assignments, applying the muscle coefficients only to volume. Give each contribution its share of the daily match. Preserve unassigned XP.

## What should the headline say?

Try [comparing visits inside the selection](plan/comparisons.md#overview). For example, "Bench press, same 3 x 8 at 100 kg, one minute less rest" when work and effort match. Mention any tradeoff and open details on tap.

When there is no comparable pair, should we show a dated result alone? With one bench visit in June, the headline could read "June 12 - Bench press, 3 x 8 at 100 kg." This keeps the report inside June and makes no claim about a change. If there are no results, show the empty state.
