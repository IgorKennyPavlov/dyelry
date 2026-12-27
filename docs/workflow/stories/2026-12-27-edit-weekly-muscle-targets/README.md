# Edit weekly muscle targets

I want to choose the muscles and measures I care about. Logging workouts and reading totals must work without configuring any goals.

## Scope and acceptance

- From the current muscle detail, add, edit or remove one optional weekly range for Sets, Volume or Tension. Changing a range leaves every other muscle and metric untouched. Start with no targets. The mockup's numbers are examples.
- Show the selected muscle, metric and unit. Accept whole sets, kg·reps and minute/second durations. Allow an exact target and a zero minimum. The maximum must be positive and at least the minimum. Seconds must be between 0 and 59.
- Cancel and Android Back leave stored values intact. Invalid or failed saves keep the draft available for correction. A successful save or removal is visible immediately and survives relaunch.
- Keep ranges private to the active local profile. Switching users must never show or save another profile's values. Deleting and recreating a profile must start fresh. Keep existing workout stores and three backup formats unchanged. No suggested targets or automatic conversion between metrics.

Requires item 2 in the [Progress redesign](../../README.md#progress-redesign). This can proceed independently of the map.

[Implementation plan](plan/implementation.md)
