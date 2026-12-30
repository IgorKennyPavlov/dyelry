# Explain the set effort scale

After a set, I want to check what each effort rating means without losing my place or changing my entry. When I already know the scale, I want to pick a rating in one tap as usual.

## Where to find the guide

Place an info button beside "Feels" in the [Session set editor](../../specs/2026-12-27-redesign-set-entry.md). Open a read-only bottom sheet on demand. Keep the five existing choices, their colors and the selection checkmark in the editor. This guide works independently of [training programs](../2026-12-28-share-training-programs/README.md).

## What to explain

**How much more could you have done without resting?** Estimate how much of the set you could repeat with clean technique. Use the numbers as rough examples. Choose the rating yourself.

| Rating | How it felt | Example after 8 reps |
| --- | --- | --- |
| Like nothing | I could repeat the whole set or more. | 8 or more clean reps left |
| Easy | I could do most of it again, roughly three quarters. | About 6 more |
| Ok | I could do about half as much again. | About 4 more |
| Hard | I had about a quarter or less left. My last rep was clean enough that I believe I had at least one more. | 1 or 2 more |
| Failed | I couldn't complete a rep or my technique broke down, even if I finished the movement. | The last rep lost its form |

Technique takes priority over the estimate. A lifter can count a rep and still choose Failed. Falling short of a planned rep count alone does not imply failure.

- **Heavy singles and doubles.** When another rep at the same weight is hard to judge, imagine the heaviest weight you could lift once more immediately with clean technique. After a clean 100 kg single, a lifter might choose Like nothing for 90-97.5 kg, Easy for 75 kg or Ok for 50 kg. A heavy weight alone does not determine the rating.
- **Timed holds.** Estimate how much longer you could hold the position with good form. After a 60-second hold, another 30 seconds is roughly half again, an example of Ok.

Keep these examples available for reference. The app never asks for reserve estimates, calculates a score or converts a rating to RIR or RPE.

## Acceptance

- The guide opens from both new and saved Session sets, including timed and bodyweight sets. The closed guide takes no additional row. All five choices remain directly selectable.
- Opening, scrolling and dismissing the guide leave the selected effort, unsaved fields, recorded times and running rest clock intact. Back closes the sheet first. Using help alone never triggers an unsaved changes prompt.
- An unrated set still defaults to Ok in the draft. An existing rating survives unchanged unless the lifter edits it. No changes to storage, backups or reports are required.
- English and Russian readers can distinguish Hard from Failed and find the examples with large text or a screen reader. Color is supplementary.

[Implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
