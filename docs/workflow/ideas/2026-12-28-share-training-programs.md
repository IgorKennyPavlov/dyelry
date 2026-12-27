# Share and follow training programs

I want to prepare a training program for someone, send them a file and have them open it in DYELry. They should be able to choose a starting date and see the prescribed workouts in Sessions, ready to perform. Someone with an irregular schedule should be able to follow the same workouts at their own pace.

Keep planning outside the app for now. A coach's spreadsheet, a dedicated calculator or another person's tool can work out the progression and export the resulting workouts. Whether DYELry should ever design or recalculate a program is a separate question.

## Agreed direction

- Make the format open, portable and versioned. Someone should be able to build a compatible generator from public documentation, a validation schema and example files alone. Sharing a self-contained file should work without an account, API key or hosted service.
- Treat the sequence as a suggested order. The lifter can start any workout. **Next is always the first workout in the original sequence that has neither been completed nor explicitly skipped.** Starting or finishing a later workout never skips an earlier one.

Suppose the program lists Lower A, Upper A and Lower B. All the squat racks are busy, so the lifter does Upper A first.

| What happens | Next workout |
| --- | --- |
| The lifter finishes Upper A | Lower A |
| Three weeks pass, including an unrelated Session | Lower A |
| The lifter finishes or explicitly skips Lower A | Lower B, since Upper A is already complete |

The rest of this idea records proposals to revisit before writing stories.

## One program, two ways to follow it

Use an ordered list of workouts. An optional day number gives each workout a date relative to the start. Day 1 is the chosen local date. Day 3 is two calendar dates later, even across a week boundary. Rest days need no entries.

An illustrative JSON file might look like this. Field names and the proposed `.dyelry` extension are provisional.

```json
{
  "version": 1,
  "title": "Strength Foundation",
  "author": "Coach",
  "description": "Two sessions with a rest day between them.",
  "workouts": [
    {
      "title": "Lower A",
      "day": 1,
      "exercises": [
        { "title": "Squat", "sets": [{ "weight": 80, "reps": 8 }, { "weight": 80, "reps": 8 }] }
      ]
    },
    {
      "title": "Upper A",
      "day": 3,
      "exercises": [
        { "title": "Bench press", "sets": [{ "weight": 60, "reps": 8 }] }
      ]
    }
  ]
}
```

The author could supply `day` for every workout or omit it throughout. With a complete schedule, offer both modes. Choosing "At my own pace" ignores the day numbers for this run and hides the date fields. With no schedule, go straight to self-paced use. Assigning preferred weekdays to an undated program could come later.

| Action | Follow schedule | At my own pace |
| --- | --- | --- |
| Start | Pick a local start date and preview the final date. | No dates required. |
| Sessions | Show planned workouts in their prescribed weeks alongside actual Sessions. | Show one undated Next workout at the top of the current week, with the program name and position, e.g. 3/12. |
| Miss a day | Keep the dates. Allow training early or late, moving one workout, shifting the remaining dates together or explicitly skipping. | Nothing becomes overdue. Next stays available across week changes. |
| Browse ahead | Inspect any week or open the full program. | Open the full program to inspect or start any other workout. |

A possible third mode would preserve rest intervals automatically. If Monday's workout happens on Wednesday, the following Friday workout moves to Sunday. Keep this separate from a fixed schedule, where moving Monday alone leaves Friday in place.

## Import and Library

1. Open the shared file, validate it and preview the author, description, duration if known, workout and exercise counts, and every workout before saving. Add it to the selected profile. [Restoring a backup](../specs/2026-12-06-confirm-selected-backup.md) replaces a collection, which would be unsafe here.
2. Allow the file to include Exercise Data. DYELry currently [matches exercises by exact title](../specs/2026-12-27-search-workout-library.md). Reuse compatible matches, offer to add new definitions and let the recipient map different names to existing exercises. Resolve conflicts explicitly. Silent changes could alter historical Progress.
3. Explore a Programs section beside Templates and Exercises in Library. Keep imported originals available to inspect, share or run again. Show the active mode and completion count. Opening a run shows every workout in order, with dates where applicable, completed and skipped entries, and Next. Keep long lists searchable.

## From prescription to history

Keep the reusable **program**, the person's **run** through it and the actual **Session** distinct. A run could hold the mode, schedule, changes and outcomes for each occurrence, even when names repeat. Sessions could display planned entries straight from the run and create a linked Session on the first actual set start. Previewing a workout should leave history untouched.

- Keep scheduled dates separate from actual training dates. The [weekly list](../specs/2026-12-27-browse-weekly-sessions.md) currently shows undated Sessions in every week. A future prescription should never create a timer start, affect rest or count toward Progress.
- Reuse the exercise hierarchy, [set timer](../specs/2026-12-27-focus-set-timer.md) and editor. Prescribed values take precedence over [history prefilling](../specs/2026-12-27-prefill-set-details.md). Keep the original 80 kg x 8 even if the lifter records 75 kg x 7. Only actual performance belongs in training history.
- Consider an explicit Finish workout action for program Sessions. Make it prominent after the last prescribed set and explain what remains if finishing early. Keep Skip separate and consider allowing undo. Ordinary Sessions could keep their current behavior.
- Ending a run should clear its outstanding schedule and preserve logged work. Later possibilities include pausing, switching modes, substituting exercises, comparing runs and exporting actual results back to the author.

## Questions for the next discussion

- How should Resume appear if the lifter starts a later workout while an earlier one is still Next? What happens when an active Session crosses a week boundary?
- How should a missed calendar workout stay discoverable? Can multiple programs run together, and how would their upcoming workouts share Sessions?
- What counts as finished when sets change or remain undone? How should reopening, undoing a skip or deleting a linked Session affect the run?
- What should the first public format support for units, timed holds, sides, exercise identity, instructions and repeated workouts? How should older readers handle newer files?
- What belongs in backups, and how should repeated imports or an updated program from the author affect an existing run?
