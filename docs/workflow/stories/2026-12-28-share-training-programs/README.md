# Share and follow training programs

I want to prepare a training program for someone, send them a file and have them open it in DYELry. They should be able to choose a starting date and see the prescribed workouts in Sessions, ready to perform. Someone with an irregular schedule should be able to follow the same workouts at their own pace.

Keep planning outside the app for now. A coach's spreadsheet, a dedicated calculator or another person's tool can work out the progression and export the resulting workouts. Whether DYELry should ever design or recalculate a program is a separate question.

## Agreed direction

- Support both calendar-based and self-paced training. The same scheduled program should work in either mode.
- Make the format open, portable and versioned. Someone should be able to build a compatible generator from public documentation, a validation schema and example files alone. Sharing a self-contained file should work without an account, API key or hosted service.
- Treat the sequence as a suggested order. The lifter can start any workout. **Next is always the first workout in the original sequence that has neither been completed nor explicitly skipped.** Starting or finishing a later workout never skips an earlier one.

Suppose the program lists Lower A, Upper A and Lower B. All the squat racks are busy, so the lifter does Upper A first.

| What happens | Next workout |
| --- | --- |
| The lifter finishes Upper A | Lower A |
| Three weeks pass, including an unrelated Session | Lower A |
| The lifter finishes or explicitly skips Lower A | Lower B, since Upper A is already complete |

## Scope for discussion

This story covers getting a prepared program onto the recipient's device and following it with the usual Session, Exercise and Set screens. The proposed flow below illustrates the [open questions](questions.md).

### Preview and start

Open the shared file, validate it and preview the author, description, duration if known, workout and exercise counts, and individual workouts. Resolve exercise matches before adding anything to the selected profile. Keep the original available for inspection and reuse.

A **program** describes the author's workouts. A **run** records how one person is following that program, including changes and the outcome of each workout. A **Session** records the work they actually did. Two occurrences named "Upper A" can have different prescriptions and different outcomes.

### One program, two ways to follow it

Use an ordered list of workouts. An optional day number gives each workout a date relative to the start. Day 1 is the chosen local date. Day 3 is two calendar dates later, even across a week boundary. Rest days need no entries.

The author could supply `day` for every workout or omit it throughout. With a complete schedule, offer both modes. Choosing "At my own pace" ignores the day numbers for this run and hides the date fields. With no schedule, go straight to self-paced use. Assigning preferred weekdays to an undated program could come later.

| Action | Follow schedule | At my own pace |
| --- | --- | --- |
| Start | Pick a local start date and preview the final date. | No dates required. |
| Sessions | Show planned workouts in their prescribed weeks alongside actual Sessions. | Show one undated Next workout at the top of the current week, with the program name and position, e.g. 3/12. |
| Miss a day | Keep the dates. Allow training early or late, moving one workout, shifting the remaining dates together or explicitly skipping. | Nothing becomes overdue. Next stays available across week changes. |
| Browse ahead | Inspect any week or open the full program. | Open the full program to inspect or start any other workout. |

### During and after training

- Show the prescription while the lifter uses the usual timer and editor. For an 80 kg x 8 prescription and a 75 kg x 7 result, keep both values available. Use only the result in Progress and training history.
- Explore an explicit Finish workout action for program Sessions. Make it prominent after the last prescribed set. If the lifter finishes early, explain what remains. Keep skipping distinct from completing a partial workout. Ordinary Sessions could keep their current behavior.
- Keep completed and skipped workouts visible in the full program. Ending a run should clear outstanding plans and preserve logged work.

## Acceptance direction

- A developer can create a valid program using the public materials alone. A recipient can inspect it offline and cancel without changing profile data. Importing a program preserves their existing history and Exercise Data.
- Try the same file in two profiles, one following a calendar and the other training at its own pace. Previewing, scheduling or rescheduling a workout never records a set, starts a rest interval or contributes to Progress.
- Reproduce the out-of-order example above, including a restart before returning to Lower A. Completing Upper A once must not advance past Lower A or require doing Upper A twice.
- The person can find the next workout and resume recorded work without losing the prescription or duplicating a Session.

[Open questions](questions.md) | [Preliminary implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
