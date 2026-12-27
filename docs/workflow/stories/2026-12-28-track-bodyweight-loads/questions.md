# Open questions

## Which percentage should a saved set use after Exercise Data changes?

Today changing a rate recalculates previous muscle reports for the exact title. A change from 65% to 70% changes 80 kg plus 10 kg from 62 to 66 kg. Exercise Data can also be restored separately.

**Proposal for review**

Keep the rate as an exercise default and save the applied percentage with each new bodyweight set. This makes the result reproducible if the setting changes, is cleared or is unavailable after import. An alternative is to keep recalculating with the current rate. Decide the behavior for both edited percentages and disabling bodyweight tracking before choosing the format. Keep legacy results on the existing calculation until explicitly corrected.

[Story](README.md) | [Implementation plan](plan/implementation.md)
