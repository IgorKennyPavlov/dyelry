# Copy set values from history

I want to see how I performed this movement last time and tap any previous set to copy its values into the set I'm recording. This should work in a Session started from scratch or from a Template. [Training programs](../stories/2026-12-28-share-training-programs/README.md) could use the same preview.

Last time I benched 40 kg x 12, 60 kg x 10, 80 kg x 8, 80 kg x 7 and 60 kg x 10. Today I skipped a warm-up. My second set matches last time's third. I can tap that row, change 8 reps to 7 and save without typing the weight.

## Interaction to explore

- Before Start, expand a compact section on the exercise screen showing all recorded sets for the movement from the previous Session that included it. Show effort and duration where available. Highlight the corresponding position as a guide and keep the other rows available.
- In the [set editor](../specs/2026-12-27-redesign-set-entry.md), tap a previous row to copy weight and reps into the current draft. Keep the values editable. Only Save records them. Preserve today's timing and leave the original set untouched.
- Keep the preview and deliberate copying available when [Prefill from history](../specs/2026-12-27-prefill-set-details.md) is off. A program's prescription and a result copied from history should be easy to tell apart.

## Questions to explore

- Should a tap before Start prepare a suggestion for the upcoming set, or should copying be available only once the editor opens?
- How can someone undo an accidental tap, especially after editing a field or clearing it deliberately?
- How should matching work for repeated exercises and alternating sides? Which values are useful to copy for timed and [bodyweight sets](../specs/2026-12-28-prefill-bodyweight-sets.md)?
- After trying manual copying, is there still a reason to change how automatic prefill chooses a set?
