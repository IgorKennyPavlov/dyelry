# Share and follow training programs

I want to prepare a training program for someone and send them a file they can open in DYELry. At the gym, they can choose a program, see the suggested workout and create a Session from any step. I can recommend how many days to rest between workouts. They decide when to train.

Authors can design a program and calculate progression in a spreadsheet, a dedicated calculator or another tool, then export the workouts. Recipients can edit individual steps in DYELry. Designing a program from scratch and recalculating progression stay outside the app for now.

[Program files](#public-program-format) | [Import](#import-and-revisions) | [Choosing a workout](#choosing-a-workout) | [Next and Taken](#next-and-taken) | [Set targets](#set-targets) | [Acceptance](#acceptance-direction) | [Implementation plan](#implementation)

## Agreed direction

- Make the format open, portable and versioned. Someone should be able to build a compatible generator from public documentation, a validation schema and example files alone. Sharing a self-contained file should work without an account, API key or hosted service.
- A program is an ordered list of steps. Each step supplies a workout when the lifter asks for one. A profile can use several programs independently. There is no activation, pause or completion lifecycle.
- Programs live separately from Sessions. Importing or browsing a program leaves the weekly Sessions list untouched. A step is taken when the lifter successfully creates a Session from it.
- All programs are self-paced. The lifter can take any step at any time, repeat one or jump ahead. Programs have no start date, calendar, deadlines or automatic rescheduling.

## Public program format

Share a JSON file named, for example, `strength-foundation.dyelry.json`. The contents identify the file even if someone renames it. A program declares `"format": "DYELryProgram"` and a single integer `"version": 1` for the whole file. [Profile backups](../specs/2026-12-28-back-up-profile-preferences.md#portable-file) keep their existing `"format": "DYELry"` identifier.

Give the program a required `title` and an ordered `steps` array. Each step contains one workout. Optional strings are `author` (name or alias), `description`, `source` (URL), `license` (name, URL or terms) and `revision` (for example, "December 2026"). Revision helps readers distinguish editions. It never changes file parsing or triggers an update. Preserve these fields on import, editing and sharing. See the [two-step example](#example-to-test-the-design).

Write out every workout, exercise and set in order. Three identical sets mean three array entries. If a workout recurs in week 2, include it again in full. Generators can expand their own repeats before export. Version 1 has no repeat counts or references to reusable workouts.

Each occurrence is independent, even when two entries have identical titles and contents. DYELry assigns local IDs on import. Authors do not supply occurrence IDs. Editing the second workout leaves the first intact. Occurrences with the same exercise title share the profile's [Movement settings](#exercise-data-and-conflicts).

Publish a JSON Schema and example files for every released version. Keep reading older released versions using their own rules. Reject unsupported newer versions with a clear explanation. Reject unknown fields at any level and identify their location so authors can correct mistakes before trying again.

## Prepared sequences

In version 1 a step can carry the same optional [sequences as a Template](2026-12-31-compose-workouts-from-templates.md#independent-sequences). An ordinary workout still needs only its ordered Exercises and sets. With sequences, preserve explicit set order, when to enter results and named history groups independently. A set can belong to at most one sequence. Groups can nest. Sequences cannot. A file never needs technique-specific rules for a superset or a drop set.

Keep references inside the step. Preserve them through import, editing, sharing and copying into a Session. Each copy runs independently. Ending one sequence leaves other sequences available and never changes Next or Taken. Session records, timing, pending details and the lifter's progress stay out of the shared file.

## Import and revisions

**Profile > Import** and **Library > Programs > Import** open the same picker. The file's format selects the preview, even if the file was renamed. A backup goes straight to the existing [restore preview](../specs/2026-12-28-back-up-profile-preferences.md#import-preview) from either shortcut.

For a program, preview the destination profile, title, supplied metadata, estimated duration when known, workout and exercise counts and individual workouts. Show any changes to Movement settings before confirmation. Cancel without writing anything.

Import adds a new, editable program to the profile. Next starts at the first step and all Taken marks are clear. If the title is in use, offer **Import as a copy** with the first available numeric suffix, such as "Strength Foundation (2)", or **Cancel**. A different title creates a separate program even if its contents are identical.

A revised file follows the same rules. The lifter can inspect both editions, set Next on the new one and keep or delete the old one. Each copy keeps its own edits, Next and Taken. There is no automatic update, content matching, step reconciliation or transfer of marks.

## Exercise Data and conflicts

Exercise Data stores Movement settings. Use the [exact Movement name](2026-12-31-introduce-movements.md#what-a-movement-represents) in this profile. "Bench press" and "Жим штанги лёжа" remain separate. Keep the author's text as supplied. Skip fuzzy matching, translation, global movement IDs, mapping screens and remembered aliases.

The public field for Movement settings remains `exerciseData`. The author may include one entry per distinct title. A movement using the defaults (Reps, bilateral, ordinary weight) needs no definition. A timed hold, an explicit side or a structured bodyweight prescription requires the corresponding tracking mode, unilateral flag or bodyweight percentage in the file. Combine the settings when several apply. Muscle shares and tension percentages are optional.

Validate the file independently of the recipient's Library. For example, a 45-second Dead hang requires explicit Time tracking even if this lifter already uses Time. Version 1 never guesses settings from a set. A measured duration on a recorded rep set remains part of its history.

A name-only Library entry counts as unconfigured. A deliberately saved default counts as configured. Include both when checking whether a name is taken.

| What the profile and file contain | Import behavior |
| --- | --- |
| Neither has a definition | Use the ordinary defaults. |
| Only the author supplies one | Add it when the user confirms import. |
| Only the profile has one, or both agree | Keep the local settings, checking that the prescribed sets can be recorded. |
| Only muscle shares or tension differ | Keep local settings by default. Offer review without blocking import. |
| Tracking mode, unilateral status or bodyweight settings conflict | Require an explicit decision before import. |

Reuse the comparison from [Rename and merge Movements](2026-12-31-rename-and-merge-exercises.md). Show both configurations and highlight the differences. Explain when adding or changing settings could change historical Progress, even for a previously unconfigured title.

- **Keep mine** retains the local definition. Check that it supports the prescription before proceeding. For example, a Reps setting cannot accept a timed hold.
- **Use author's** applies the incoming definition after explicit approval. Use the same [preview and confirmation](2026-12-31-protect-movement-settings.md) as an ordinary settings edit, including any conversions or field removals.
- **Keep both** suggests the first unused name such as "Bench press (2)". Let the lifter edit it. Use the separate name for every occurrence of that movement in this import only. Both names can stay indefinitely or be merged later.

## Sharing and backup

| Action | What travels with the file | On receipt |
| --- | --- | --- |
| Share program | The current edited program, metadata and relevant Exercise Data. Exclude personal progress, local IDs and recorded results. | Import as a fresh copy. DYELry keeps no separate original file. |
| Back up Programs | All programs in the profile with their steps, Next positions and Taken marks in one selectable collection. | Replace the selected collection in full. Leave omitted collections untouched. |

Keep Sessions and Exercise Data independently selectable in [backup and restore](../specs/2026-12-28-back-up-profile-preferences.md). A Programs-only restore can proceed with a warning if the destination lacks required settings or has incompatible ones. Exercise Data can change after any import or restore. Check it again before creating a Session and resolve any conflicts affecting the chosen step. Other steps remain available.

[Sharing selected training history](../ideas/2026-12-31-share-selected-training-history.md) is a separate idea for lifters who want to send results to a coach.

## Choosing a workout

**Library** gains a third section beside Templates and Movements. Search Programs by title, author or contained exercise. Sort by name or most recently used. Show each program's title, workout count and next step number and name, or **End of program**. Omit completion percentages. Include the exercise names from every Program step in [Library > Movements and autocomplete](2026-12-31-introduce-movements.md#library-and-recording) immediately, including untaken steps. Deleting a Program drops a name only if no references or independently saved definition remain.

Open a program in Library to browse all steps. Its menu offers Edit program, Share program, Return to first step, Clear taken marks and Delete program. Confirm clearing all marks and deleting a program. Explain that recorded Sessions survive deletion.

**Add session** keeps the existing blank editor. Above Title and Comment, add **From template** and **From program**. Creating a spontaneous Session takes the same number of taps. Keep creation available from Library too.

In the searchable program picker, tap a row to preview Next or its separate list button to open **All steps**. At End of program both actions open the list. The step preview also offers **All steps**. Use the same list and preview from Library and Add session. Browsing never changes a mark or a suggestion.

### All steps

- Open near Next with a couple of preceding steps visible when possible. At End of program, open at the bottom. Show the original step number, title, exercise and set counts.
- Tap a row to preview it. Toggle its **Taken** checkbox independently. Mark **Next** with an inset rounded highlight, an arrow and text. A row can be checked and Next at the same time. Move Next explicitly from the preview with **Set as next**.
- Search by original step number, workout title or exercise. Filter by **All**, **Taken** or **Untaken**. Keep sequence order and numbering. **Jump to Next** clears any search and filters hiding it and returns to the suggested step.
- Show rest-day recommendations between consecutive steps. Hide separators during search or filtering so they never imply a recommendation between unrelated results. The step preview retains its own guidance.

## Recommended rest days and estimated duration

An author can specify `restDaysAfter` on a step to recommend a whole number of full rest days before the following step. Show the recommendation between those steps in the program overview and in the prescribing step's preview.

| Value | Meaning |
| --- | --- |
| Omitted | The author made no recommendation. Leave the gap unlabeled. |
| `0` | The author recommends no full rest day between the steps. |
| `1` | Leave one full day between workouts. For example, train Monday, rest Tuesday and train Wednesday. |

The recommendation stays with its step. It never starts a countdown, calculates a next training date, changes Next or Taken, or restricts creating a Session. Rest between sets is a separate matter.

Show **estimated duration** in the import preview and when browsing programs if the author specified every gap between consecutive steps. Count one day per workout plus the recommended rest days between them. Four steps with gaps of 1, 0 and 2 days span seven days. If even one gap is unspecified, omit the estimate and keep showing the recommendations that are present.

The estimate describes the whole program from first workout through last. Repeating a step, moving Next, changing marks or taking time away leaves it unchanged.

## Timed sets and audible cues

Keep the timer counting up. Show the target below elapsed time. The lifter decides when to stop, even after passing a target. A 45-second target followed by a stop at 53 seconds records 53 seconds.

| Duration in seconds | Reminder | Audible cues when enabled |
| --- | --- | --- |
| `45` | Target 00:45 | Once at 45 seconds |
| `[30, 45]` | Target 00:30 - 00:45 | Distinct sounds at 30 and 45 seconds |
| `[30, null]` | At least 00:30 | Once at 30 seconds |
| `[null, 45]` | Up to 00:45 | Once at 45 seconds |
| `"max"` | Maximum duration | None |
| Omitted | No reminder | None |

A global Settings switch controls audible cues for timed sets and rest. Turning sounds off leaves the visual targets and timer behavior unchanged.

## Rest between sets

An author can give each set its own recommended rest in seconds using `restAfter`. Show the recommendation alongside elapsed rest. Reaching it can trigger an optional cue. The lifter can start sooner or later.

Rest ends when any new set starts, even in another exercise. Cancel the previous set's pending cue at that point. Opening another exercise leaves rest running. The same rule applies when [alternating exercises in supersets](2026-12-31-alternate-exercises-in-supersets.md#rest-between-sets).

## Next and Taken

Each program remembers one **Next** position and an editable **Taken** mark on each step. Next suggests what to take. Taken records that the step was used to create a Session, subject to the lifter's own corrections. A step can show both indicators. A step number always refers to its position in the original sequence, regardless of how many steps are marked.

| Action | Next | Taken marks |
| --- | --- | --- |
| Create a Session from a step with a successor | Move to the immediately following step, even if already marked | Mark the chosen step and keep all existing marks |
| Create a Session from the last step | Show **End of program** | Mark the last step |
| Set any step as Next | Move to that step | Keep all marks |
| Mark or unmark a step manually | Stay in place | Change only that step |
| Return to first step | Move to the first step | Keep all marks |
| Clear taken marks | Stay in place, including at the end | Clear every mark |

**End of program** means there is no following step. It can appear with earlier steps still untaken. All steps remain available to inspect or take again. Marking every step leaves the pointer where it is. Only the lifter knows whether they have completed the training.

Each successful take creates a fresh Session, even on a repeat. The lifter can leave that Session unfinished, resume it, edit it or delete it without changing the program. There is no need to finish one Session before taking another step. Changing the pointer or marks never edits recorded Sessions.

### Examples

- After an illness, a lifter with steps 1-8 marked sets Next to 4. Step 4 shows both Taken and Next. Taking 4 creates another Session and suggests 5. Taking 5 suggests 6. All eight marks remain.
- With 6 suggested, the lifter chooses 9 of 12. Next becomes 10. Steps 6-8 keep their existing marks. An unrelated Session or three weeks away makes no difference.
- Taking 12 of 12 shows End of program. Clearing the marks leaves that message in place. Returning to the first step is a separate action.

## Editing a step or a Session

The recipient can edit future and previously taken steps. Alongside Set as next and All steps, the read-only preview offers two workout actions.

- **Edit step** changes the workout and its prescription for future takes of that step only. Other steps stay independent even when their names and contents match. Saving an edit leaves Next, Taken and existing Sessions alone.
- **Create Session** takes the step as it stands. For a one-time change, use the ordinary Session editor, even before the first set. For example, if the squat rack is occupied, switch to leg presses in today's Session. The next time the lifter takes the step, it still calls for squats.

There is no temporary workout editor in the preview. Leave bulk edits to external tools unless experience shows a need for them in DYELry.

## Set targets

The first format uses kilograms for `weight`, repetitions for `reps` and seconds for `duration`. Each field uses the same conventions.

| Value | Meaning |
| --- | --- |
| Field omitted | The author leaves this choice to the lifter. |
| `8` | Exactly 8. |
| `[8, 12]` | From 8 to 12, inclusive. |
| `[8, null]` | At least 8. |
| `[null, 12]` | At most 12. |
| `"max"` | Lift the heaviest weight, perform as many reps as possible (AMRAP) or hold for as long as possible, depending on the field. |

Use `null` only for one missing end of a range. Reject `[null, null]` and reversed bounds.

At most one field per set can request a maximum or minimum, including any bodyweight adjustment. For maximum weight, maximum added resistance or minimum assistance, the author must supply an exact or ranged target for reps or duration. A one-rep maximum (1RM) is explicitly `{"weight": "max", "reps": 1}`. A maximum load for a 30-second hold is `{"weight": "max", "duration": 30}`. Weight alone never implies one rep.

Both `{"reps": "max"}` and `{"duration": "max"}` are valid without a weight. To prescribe AMRAP at 80 kg, use `{"weight": 80, "reps": "max"}`.

## Bodyweight and side

For a bodyweight exercise the author can specify `bodyLoad` in place of `weight`. The lifter supplies their body weight on the day. The exercise's [bodyweight percentage](../specs/2026-12-28-track-bodyweight-loads.md#calculation) still determines how much of it contributes to the load.

| Prescription | Example set |
| --- | --- |
| Bodyweight alone | `{"bodyLoad": {"kind": "only"}, "reps": 10}` |
| Added resistance | `{"bodyLoad": {"kind": "weighted", "amount": 15}, "reps": [8, 12]}` |
| Assistance | `{"bodyLoad": {"kind": "assisted", "amount": [10, 20]}, "reps": 8}` |
| Heaviest added resistance for one rep | `{"bodyLoad": {"kind": "weighted", "amount": "max"}, "reps": 1}` |
| Least assistance for five reps | `{"bodyLoad": {"kind": "assisted", "amount": "min"}, "reps": 5}` |

Adjustment amounts use kilograms and accept exact values or ranges. Only added resistance accepts `"max"` and only assistance accepts `"min"`. A lifter who needs no assistance can record Bodyweight only. The original target stays intact.

For unilateral movements, the author can specify `side` as `"left"` or `"right"` on each set, in any order. If omitted, the lifter chooses the side when logging the set. Each entry produces exactly one set. Authors who want both sides list both entries explicitly and can vary their targets.

## Effort and comments

An optional set `effort` can prescribe any of the [five existing ratings](2026-12-31-explain-set-effort.md#what-to-explain), including Failed. AMRAP describes the rep target. The author can pair it with Hard or Failed and explain what counts as a rep. Show the target separately from the lifter's rating. Keep the usual Ok default for an unrated draft.

An author can add a plain-text `comment` to the program, each workout, each exercise and each set. Show the guidance at its own level. For example, a coach can describe the overall goal, give a warm-up instruction for a workout, explain a movement or specify RIR or RPE for a single set. Keep these instructions separate from the lifter's editable notes.

## Guidance in comments

In the first format, authors use exercise comments for optional work and alternatives. For example, "Skip cable flies if short on time" or "Use the incline machine if the dumbbells are taken." The lifter can make a one-time change in the Session. DYELry does not create extra exercises or present an alternative picker from these instructions.

External tools calculate percentages of a one-rep maximum (1RM) before export. For a 100 kg maximum, an author prescribing 80% can export `{"weight": 80, "reps": 6, "comment": "80% of 1RM"}`. DYELry uses the supplied kilograms. It never estimates a maximum or recalculates the target from training history. The `"max"` instruction still asks the lifter to find a maximum for the stated reps or duration.

Authors can describe a [drop set](2026-12-31-record-drop-sets.md) or [superset](2026-12-31-alternate-exercises-in-supersets.md) in a comment. Comments never create sequences. For guided recording, include [explicit sequence data](#prepared-sequences).

## What a Session keeps

When a lifter takes a step, each prescribed set gets its own optional `prescription` containing the targets at that moment. The lifter can edit the actual result in the Session. The target stays read-only and survives changes to the program, including deletion.

For example, a set can retain a target of 85 kg x 8 alongside a recorded 80 kg x 7. If the lifter later changes the step to 82.5 kg x 8 and takes it again, only the new Session gets the revised target.

Deleting a set removes its prescription with it. DYELry keeps no separate copy of the original workout or record of removed exercises. The Session comment can identify the program and step for the lifter. It remains editable and clearing it has no effect on the targets.

## Prefilling program sets

The shared [Prefill from previous set](../specs/2026-12-27-prefill-set-details.md) setting controls automatic suggestions. Only earlier eligible sets of the current Exercise qualify, matching the side for unilateral work. An identically named Exercise has its own sets. Only the lifter's own measured body weight can come from another Exercise within this Session. Resolve weight, reps and adjustment amount independently. Preserve manual edits, explicit clears and saved values, including zero. For an untouched, missing value, follow the target for that field.

- An exact target prefills the field regardless of the setting.
- A range permits a suggestion only when prefill is enabled and the usual eligible value falls within the bounds. Otherwise show the range and leave the field blank.
- For `"max"` or `"min"`, show the instruction and leave that field blank even when a previous value is available. The lifter's own body weight can still prefill independently.
- An omitted target allows the usual suggestion from this Exercise when enabled.

Suppose the last eligible set in this Exercise was 80 kg x 8.

| Program prescription | Prefill on | Prefill off |
| --- | --- | --- |
| 85 kg x 6 | 85 kg x 6 | 85 kg x 6 |
| 6 reps only | 80 kg x 6 | Weight blank, 6 reps |
| 85 kg only | 85 kg x 8 | 85 kg, reps blank |
| Neither field | 80 kg x 8 | Both blank |

The lifter can record a result outside the prescribed range. Only saving the set details records these values as actual results. For every duration target the timer measures the actual elapsed time independently.

## Targets and previous results

- **Before Start**, give the current set's prescription priority on the Exercise screen. Show the shared [read-only preview](2026-12-30-copy-set-values-from-history.md#see-previous-results) of up to ten earlier sets for the Movement across Sessions, newest first.
- **While timing**, keep the clock and Stop control prominent. Show the [duration reminder](#timed-sets-and-audible-cues) for timed holds or the current rep target when applicable. Keep history off the timer.
- **After Stop**, focus on entering the actual result. Keep the prescription visible as a compact reference and identify the source of each suggested field. If the program specifies only 6 reps and the previous set supplies 80 kg, label the reps as coming from the program and the weight as coming from this Exercise. Editing the weight leaves the prescription unchanged.
- **On review**, show the saved result alongside its target on the set. Leave [dedicated comparison reports](../ideas/2026-12-30-compare-program-targets-and-results.md) for later. Taken says nothing about how closely someone followed a prescription.

The list remains available with **Prefill from previous set** off. Only the editor after Stop offers [tap-to-copy](2026-12-30-copy-set-values-from-history.md#copy-deliberately). A deliberate copy can replace draft measurements. It always leaves the prescription intact.

## Acceptance direction

### Exchange and conflict handling

- Share a plain step and a step with two sequences and an ordinary Exercise. Import in an empty profile and take the second step. Verify that ending one sequence leaves the other intact. Repeat with a superset containing two drop groups and one results entry point. Check that both groups and their parent survive another export.

- A developer can create a valid program using the public materials alone. A recipient can inspect it offline and cancel without changing profile data. Confirm only the previewed changes. Import never creates a Session or silently overwrites local settings.
- Check the [conflict table](#exercise-data-and-conflicts), including an unconfigured movement with recorded sets. Choose Keep both when "Bench press (2)" exists. Verify "Bench press (3)" on all matching incoming steps and no changes to existing entries.
- Import a revision under an existing name. Take a step in the copy. Verify that both local versions retain their own state. Share the edited copy and import it into a fresh profile. Verify metadata, prescriptions and exercise definitions survive and personal progress stays behind.
- Restore Programs alone into a profile missing a required definition. Verify the warning, access to other steps and resolution before creating a Session from the affected step. Check that restoring Sessions alone never moves Next.
- Rename a valid program and a backup. Verify that DYELry recognizes each by its contents. For a future version, unknown field or unsupported repeat instruction, verify that the app explains the problem and leaves profile data untouched.
- Import two identical workouts with repeated exercises and sets. Verify that all occurrences retain their order and can be edited independently after a restart.

### Choosing and repeating workouts

- Find an imported title in Movements and autocomplete before training. Try all three ways to add a Session. Verify the picker row, separate list button, All steps and both entry points at End of program.
- In a 96-step program, mark step 32 Taken and Next. Search by exercise, filter for Untaken and jump back to 32. Verify the original order, visible checkbox and Next label, correct rest separators and unchanged marks.
- Keep two programs side by side, one with rest guidance and one without. Taking a step in one creates exactly one Session and leaves the other program unchanged. Preview, cancellation and a failed creation leave both the list and program state untouched.
- Check the seven-day example above. Remove the explicit zero and verify that the estimate disappears, the other two recommendations remain visible and every step remains selectable.
- Reproduce the examples above across app restarts. Check both reset actions independently, including when every step is marked and when none are marked.
- Edit or delete a Session created from a step. Verify the suggestion and marks stay put. Reset or remove the program and verify recorded Sessions remain intact.
- Edit one of two identical steps and take it again. Verify that the other step and earlier Sessions keep their targets. Make a one-time change before training and verify that it stays in that Session.

### Targets and recording

- Record 80 kg x 7 against 85 kg x 8. Clear the Session comment, remove the program and reopen the Session. Both numbers remain distinguishable. Delete the set and verify that its target disappears with it.
- Check the four prefill examples with automatic suggestions on and off. Repeat with the only matching name in another Exercise or Session. Expect only prescribed values, apart from eligible body weight in this Session. Clear a suggested value, edit another and confirm that neither is replaced. Verify that only saved results contribute to future suggestions and Progress.
- Import an explicit 1RM and a maximum-duration hold without weight. Reject a bare maximum weight or a minimum assistance paired with maximum reps. Identify the offending step, exercise and set. Prevent the same mistakes when editing a step.
- Check a 30-45 second hold with cues on and off. Stop at 53 seconds. Verify the recorded duration and that starting another exercise cancels a pending rest cue.
- Log five unassisted reps against minimum assistance. Verify the target survives. Check an omitted unilateral side produces one set and prompts for a side before Save.
- Preview distinct comments at all four levels. Record Hard against a Failed target and add a personal note. Check the target, rating, instruction and note remain distinguishable.
- Preview an optional exercise and a suggested substitute. Keep the listed exercises intact until the lifter acts. Import the 80% example into profiles with different histories and verify both see 80 kg.
- For 8-12 reps with prefill enabled, suggest a previous 8 or 12 but leave the field blank for a previous 7. Record 7, then reopen the set and verify that both the range and result remain visible.
- Compare the target with a previous workout that had an extra warm-up. Verify that the preview remains available with automatic prefill off, the timer stays focused and the editor distinguishes the program's reps from a suggested weight. With no previous result, show the prescription alone.

## Implementation

1. [Validate shareable programs](2026-12-31-validate-programs.md)
2. [Store and exchange programs](2026-12-31-store-and-exchange-programs.md)
3. [Take program steps](2026-12-31-take-program-steps.md)
4. [Guide program recording](2026-12-31-guide-program-recording.md)

Start with the [Movement settings comparison](2026-12-31-rename-and-merge-exercises.md#implementation) in the rename and merge story. Reuse its presentation for conflicting definitions. Program import owns the choice to keep both under separate titles and never runs a profile-wide rename.

Then implement the [public format](#public-program-format), import and profile storage, Library and Session creation, followed by prescription display, logging and cues. Keep the [Next and Taken rules](#next-and-taken) consistent across both entry points.

## Example to test the design

The example file `strength-foundation.dyelry.json` includes guidance at all four levels. Lower A lists both identical squat sets explicitly. Squat needs no definition. The other movements illustrate optional reporting details and required settings for side, bodyweight and time. The spelling of enum values remains illustrative until the schema is published.

```json
{
  "format": "DYELryProgram",
  "version": 1,
  "title": "Strength Foundation",
  "author": "Coach",
  "description": "Two sessions with a rest day between them.",
  "source": "https://example.com/strength-foundation",
  "license": "CC BY 4.0",
  "revision": "December 2026",
  "comment": "Record how each set felt.",
  "exerciseData": {
    "Bench press": { "loadingDistribution": { "Pecs": 80, "Tris": 40 }, "tensionPercentage": 75 },
    "Dumbbell row": { "unilateral": true },
    "Pull-up": { "bodyWeightRate": 100 },
    "Dead hang": { "trackingMode": "Time", "bodyWeightRate": 100 }
  },
  "steps": [
    {
      "title": "Lower A",
      "restDaysAfter": 1,
      "exercises": [
        { "title": "Squat", "sets": [{ "weight": 80, "reps": 8 }, { "weight": 80, "reps": 8 }] }
      ]
    },
    {
      "title": "Upper A",
      "comment": "Warm up before the first working set.",
      "exercises": [
        {
          "title": "Bench press",
          "comment": "Pause at the bottom.",
          "sets": [
            { "weight": 60, "reps": 8, "effort": "hard", "restAfter": 120, "comment": "Leave one clean rep in reserve." },
            { "weight": 60, "reps": "max", "effort": "failed" }
          ]
        },
        {
          "title": "Dumbbell row",
          "sets": [
            { "side": "left", "weight": 30, "reps": 10 },
            { "side": "right", "weight": 30, "reps": 10 }
          ]
        },
        { "title": "Pull-up", "sets": [{ "bodyLoad": { "kind": "assisted", "amount": "min" }, "reps": 5 }] },
        { "title": "Dead hang", "sets": [{ "bodyLoad": { "kind": "only" }, "duration": [30, 45] }] }
      ]
    }
  ]
}
```

The preview shows two workouts over an estimated three days. Show "1 rest day" between Lower A and Upper A and in the Lower A preview. The weekly Sessions list stays unchanged until a step is taken. Take Upper A first. Only Upper A is marked and the pointer reaches End of program. Set Next to Lower A and take it. Upper A is now both Taken and Next. The duration is still three days.

## Reading and validating program files

1. Both Import actions use the [existing file picker](../../../src/store/file-system.ts). Capture the receiving profile and read once. Inspect the root `format` regardless of filename. Route `DYELryProgram` to program preview and `DYELry` to the [backup preview](../../../src/app/impex/import-screen.tsx) directly. Reject malformed JSON and missing or unrecognized identifiers before writing anything.
2. Read the single integer `version` before validating the payload. Start with version 1. Dispatch to the matching released reader and retain earlier readers and fixtures as versions are added. For an unsupported newer version, identify the file version and explain that the app needs a compatible reader. Do not try to interpret it as version 1.
3. Publish the JSON Schema, valid examples and validation guidance for each release. Reject unknown properties at every object level in both JSON Schema and Zod. Report the path, including array positions, so even identical entries are distinguishable. Use a new format version when introducing fields that older readers would reject.
4. Require a title and ordered `steps` with each workout's exercises and sets expanded. Preserve the [optional metadata](#public-program-format) and text in the supplied language. Treat `revision` as display text. Assign a fresh local ID to the program, each step, exercise occurrence and set. Keep repeated entries distinct through restart.
5. Validate the [set rules](#validating-set-targets) against the file's own optional `exerciseData` map keyed by exact title. Document cross-entry checks alongside the schema for generators. A missing entry implies the defaults. Require explicit Time tracking for a duration target, unilateral tracking for a supplied side and a positive bodyweight percentage up to 100 for `bodyLoad`. Reject contradictions even when the receiving Library could supply a missing value. Never derive movement settings from the targets.
6. Include [optional sequences](#prepared-sequences) in the first schema. When implementing the format, specify how a step addresses individual set positions independently of local IDs or Movement names. Validate that references exist within the same step, no set belongs to multiple sequences, sequences do not nest and group membership is valid. Remap references to fresh local occurrences on import and Session creation. Preserve the final entry point, ordering and nested groups.
7. Publish a plain example alongside a multi-sequence example. Round-trip both through sharing and backup independently. Reject dangling references, cross-step references, duplicate membership and cyclic groups with a useful path. Confirm plain-text instructions alone do not create a sequence.

## Importing into a profile

1. Build a draft preview with [counts and metadata](#import-and-revisions). For a program title collision offer a new copy or cancellation. Reuse a simple suffix search starting at "(2)" for duplicate program titles and for exercises kept separately. Check the appropriate collection and names reserved by this import. Do not hash contents, match revisions or transfer edits or progress.
2. Compare each distinct exercise title once against the profile's [saved definitions](../../../src/store/exercise-data-store.ts). Treat a missing key and a name-only save as unconfigured. Preserve explicit defaults. Check name availability against the entire [Movement list](2026-12-31-introduce-movements.md#library-and-recording). A movement can have [existing history](../../../src/app/library/catalog.ts) without a saved definition. Show the effect on past reports of adding or changing a definition. Use the editor's [defaults and limits](../specs/2026-12-27-redesign-exercise-data.md) for new entries with omitted reporting fields. Preserve existing local values when the author supplies no overrides.
3. Apply the [conflict rules](#exercise-data-and-conflicts). Default to local data for differences in muscle shares or tension. Require explicit resolution for incompatible tracking, side or bodyweight settings. Compare the effective result against every affected set. Offer only applicable choices. For "Keep both", validate the editable name and rewrite every matching occurrence and definition in this draft only. Leave unrelated titles and free text alone.
4. Show the final changes before saving. Apply the [shared review](2026-12-31-protect-movement-settings.md#implementation) for all changes to existing records. Require explicit confirmation for field loss or conversion, or keep the names separate. Recheck the active profile and inputs at confirmation. Commit the program and all approved changes together using [staged file replacement](../../../src/store/store-files.ts). A canceled, stale or failed import leaves no partial changes.

## Storage, sharing and restore

- Store each program with local IDs, editable steps, Next and one Taken flag per step. Start at the first step with all marks clear. Represent End of program separately. Retain the tracking requirements needed to validate each step independently of the current profile's settings. Use the [profile's storage boundary](../specs/2026-12-30-isolate-profile-storage.md). Track recent use on successful takes without depending on Sessions remaining present.
- **Share program** serializes the current edited definition and relevant Movement settings in the public `exerciseData` field. Omit private name-only markers. Preserve attribution and instructions. Validate the output as a standalone program. Exclude local IDs, Next, Taken, recent use, personal measurements, Session notes and results. Keep no hidden original file.
- **Backup** adds one versioned `programs` collection to [selective backup and restore](../specs/2026-12-28-back-up-profile-preferences.md). Keep steps and personal state together. Integrate preview counts, empty replacement warnings, [atomic restore](../../../src/store/restore.ts), Manage data and [unreadable file recovery](../specs/2026-12-30-recover-unreadable-workout-files.md). Older backups without Programs leave them untouched.
- Check compatibility against the Exercise Data that will exist after the chosen restore. Warn about missing or incompatible definitions and allow the selected collections to restore. Never implicitly select Exercise Data or Sessions. Recheck when taking a step and route the lifter to resolve any blocking differences before writing a Session. Keep other steps usable.

## Rest guidance and duration

- Validate each supplied `restDaysAfter` as a nonnegative integer. Reject negative or fractional values, strings and null. Preserve an explicit zero when reading, displaying and sharing a program. Omission leaves the recommendation unspecified.
- Derive the [estimated duration](#recommended-rest-days-and-estimated-duration) from the ordered steps alone. For N workouts, inspect the first N - 1 steps. If every one supplies an interval, the estimate in days is N plus the sum of those intervals. Otherwise omit the estimate. A single workout spans one day.
- Count only intervals between workouts. If the final step carries a recommendation, show it in that step's preview and exclude it from the estimate. There is no following step.
- Use the same estimate in the program list and import preview. Keep dates, Session timestamps, Taken marks and the Next position out of the calculation. Never use the recommendation to delay a step or drive a timer.

## Timed sets and rest cues

- Use the [duration table](#timed-sets-and-audible-cues) with the existing [count-up timer](../specs/2026-12-27-focus-set-timer.md). Derive elapsed time from the actual start. Give each distinct threshold a single cue. Use different sounds for the lower and upper bounds. Reaching a threshold never stops or saves a set.
- Put one app-wide cue switch in [Settings](../specs/2026-12-07-add-profile-menu-and-settings.md). Keep targets readable in silence. Cancel obsolete cues after a confirmed, successful Stop, on the next successful Start or when sounds are switched off. Reopening a screen must not replay past cues.
- Use `restAfter` in seconds with the [existing rest interval](../specs/2026-12-27-navigate-workout-details.md#sets). Only the latest eligible set can have a live rest cue. A target passing does not end the interval. A failed Start or opening an idle timer leaves the cue intact.

## Validating set targets

- Document the [target vocabulary and units](#set-targets) in the public JSON Schema. For weight, reps and duration accept an omitted field, a numeric value, an inclusive pair of bounds or `"max"`. Require two entries in a range with at least one numeric bound. Reject bare nulls and nonnumeric bounds other than the one open end. Check bound order in the app and document that check for external generators.
- Validate [bodyweight targets](#bodyweight-and-side) separately from [measured loads](../../../src/shared/body-load.ts). Reject `weight` alongside `bodyLoad`, an author's body measurement and any amount on `only`. For `weighted` or `assisted` require an amount. Allow positive kg values or ranges with positive bounds. For adjustments, accept `"max"` only on added resistance and `"min"` only on assistance.
- Across weight, reps, duration and adjustment amount, allow at most one `"max"` or `"min"` in total. Require exact or ranged reps or duration for maximum weight, maximum added resistance and minimum assistance. Share the rule between the public schema, Zod import checks and Edit step. Disable incompatible options until the selection changes. Revalidate on Save and identify the affected step, exercise and set before any write.
- Map optional left and right sides and all five effort ratings to the [app values](../../../src/shared/constants.ts) explicitly. Preserve the author's set order. Never expand a set into two or infer a missing side from history. Reject a side of `"both"`.

## Library, Add session and step navigation

1. Add Programs to [Library](../../../src/app/library/library-tabs.ts) with independent search, sorting and list position. Include exact Exercise titles from all steps in [Movements](../../../src/app/library/catalog.ts) and autocomplete, including untaken steps. Reuse the same Movement editor. Preserve the existing Templates and Movements flows.
2. In the [new Session editor](../../../src/app/workouts/workout-editor/workout-editor-screen.tsx), reuse [From template](2026-12-31-compose-workouts-from-templates.md) and add From program above the fields. Keep the blank form and the existing Library creation path. Reuse the same program search and row details from [Choosing a workout](#choosing-a-workout). Keep suggestions and untaken steps out of the [weekly Sessions list](../specs/2026-12-27-browse-weekly-sessions.md).
3. Use one list and one preview across both paths. Library opens the list. The picker opens the suggested preview with a separate labeled button for the list. At the end both controls open the list. Preserve the opening context on Back. Keep [All steps](#all-steps) reachable from the preview without duplicating screens.
4. Filter the full sequence while preserving original numbers, order and IDs. Restore position on return. On initial entry, scroll near Next or to the bottom at the end. Jump to Next removes hiding constraints. Suppress rest separators during search or filtering. Keep the checkbox independent of the row press. Announce Taken and Next separately. Use text, arrow and inset highlight for Next. Step numbers have no hidden tap action.
5. Keep Set as next in the preview. Use the [action table](#next-and-taken) for pointer changes, checkboxes and both resets. Confirm clearing marks and deleting a program. Deletion never cascades into recorded Sessions. Keep the titles, steps and marks of other copies intact.

## Creating a Session

- Follow the [Template copy](../../../src/app/workouts/copy-template-to-session.ts) pattern for fresh IDs and planned set positions. Save the new Session and the selected program's state as one recoverable operation. Mark the chosen step and set Next to its immediate successor or End of program. Never scan for an unmarked step. A failed save must leave neither a partial Session nor a pointer change. Guard against duplicate taps while allowing deliberate repeats.
- Use the existing exercise hierarchy, [timer](../specs/2026-12-27-focus-set-timer.md) and editor. Share optional target rules with [Templates](2026-12-31-compose-workouts-from-templates.md#use-a-template-for-all-or-part-of-a-workout). Keep prescriptions separate from [recorded loads](../specs/2026-12-28-track-bodyweight-loads.md) through Session creation, Start and Stop. A target must never become a result just because the set was timed.

## Editing and retaining prescriptions

- Follow the [editing rules](#editing-a-step-or-a-session). From the read-only preview, open Edit step with a draft scoped to the selected occurrence's local ID. Reuse the [workout hierarchy](../specs/2026-12-27-navigate-workout-details.md), TanStack Form and Zod validation on Save. Cancel or failed validation leaves the stored step unchanged.
- Create Session uses the saved step. Route one-time changes through the existing Session screens. Keep bulk operations, recalculation and a temporary preview editor out of scope.
- For each prescribed set, copy the validated program target into an optional `prescription` on the [Session set](../../../src/shared/types.ts). Reuse the same target schema in [workout storage](../../../src/store/workout-json.ts). Preserve sets without prescriptions. Copy [prepared sequences](#prepared-sequences) with the Session's new set IDs. The following fragment shows the [recorded result and its target](#what-a-session-keeps) after Save.

```json
{
  "weight": 80,
  "reps": 7,
  "prescription": { "weight": 85, "reps": 8 }
}
```

- Read targets from the Session set throughout timing, prefill and review. Never update them from later program edits or write them back from actual results. Deleting the set removes its target. Keep no additional workout snapshot or deletion history.
- Preserve optional [author comments](#effort-and-comments) on their program, workout, exercise or set. Display only the instructions relevant to the current context. Keep set instructions in the copied prescription. Never parse text for targets or write it into the lifter's set notes. The editable Session comment can still identify the program and step.
- Document [comment examples](#guidance-in-comments) for optional work, substitutions and externally calculated percentages. Keep these out of the structured fields in the first format. Match only exercises listed in the workout. Text mentioning another movement must never create an Exercise Data entry, change the order or open a picker.

## Comparing a target with history

- Follow the [display rules](#targets-and-previous-results) in [exercise detail](../specs/2026-12-27-navigate-workout-details.md#sets). Reuse the [ten-set list](2026-12-30-copy-set-values-from-history.md) across Sessions. Omit it when no records qualify. Keep it read-only before Start and allow copying only into the editor after Stop.
- Keep the list independent of automatic prefill. Verify copying a value from either side replaces only compatible measurements and leaves the prescription and selected side unchanged.
- Keep the preview out of the [timer](../specs/2026-12-27-focus-set-timer.md). After Stop is confirmed, show a compact target beside the editable [set details](../specs/2026-12-27-redesign-set-entry.md). Label each suggested field by source using text. Remove that field's suggestion label when the lifter edits or clears it. Keep the program target visible.

## Set drafts

- Keep the shared [Prefill from previous set](../specs/2026-12-27-prefill-set-details.md) preference, its default and its stored `prefillNewSets` key. Use it only for the [current Exercise lookup](../../../src/app/workouts/set-editor/set-prefill.ts). Read the prescription even when that lookup is off.
- Apply the [field priority](#prefilling-program-sets) in the [set editor](../../../src/app/workouts/set-editor/set-editor.tsx). Preserve edits, explicit clears and saved values. For weight, reps and adjustment amounts, use exact targets directly, suppress suggestions for `"max"` or `"min"` and check the latest eligible value in this Exercise against any range. Leave an out-of-range suggestion blank. Keep each suggestion's source separate. Use the same resolution for display and Save. Suggestions alone leave the draft clean.
- Show the target effort separately from [the effort field](../../../src/app/workouts/set-editor/effort-field.tsx). Preserve the recorded rating or its existing Ok default. No prescription, including AMRAP, determines actual effort.
- Validate actual results against ordinary set rules. Targets never restrict the achieved weight, reps or elapsed time. On review, display the stored target with the result. Keep reports and adherence scores out of scope.
- Keep existing side matching and [bodyweight rules](../specs/2026-12-28-prefill-bodyweight-sets.md). If a unilateral side is omitted, require the lifter to select it before Save. Refresh only untouched suggestions on a side change. Honor the prescribed adjustment kind. Only reuse an adjustment of the matching kind from this Exercise and side. The lifter's body weight can come from any Exercise in this Session. Time exercises omit reps and keep the measured duration.

## Verification direction

### Files, profiles and Exercise Data

- Run each released version's examples through its public schema and app reader. Try renamed files, a backup named like a program, missing and non-integer versions, a future version, unknown root and nested keys, `repeat` and references. Check useful errors and unchanged profile data. A newer version with new fields should report the version problem first.
- Duplicate Lower A and its squat exercise in a fixture. Confirm that repeated workouts, exercise occurrences and sets have distinct local IDs that survive restart. Change one set in the second workout and take that workout. Check all other occurrences and their Taken marks, then verify the Session has fresh IDs.
- Open a program and a backup from each Import button. Check a duplicate title, a different title with identical steps and a revision with reordered steps. Try cancellation and a copy when "(2)" exists. Share an edited program and verify in a fresh profile that only current definitions and metadata travel with it.
- Remove the Dead hang, Dumbbell row and Pull-up definitions from the example one at a time. Expect a specific validation error, including in a profile already configured for that exercise. Confirm a file containing only ordinary squats needs no Exercise Data.
- Check a missing definition with old sets, a name-only save, an explicit saved default, identical definitions, differing muscle shares and each blocking conflict. Try Keep mine, Use author's and Keep both where applicable. Check the report warning and repeated incoming titles. Similar or translated names must remain separate. Switch profiles during preview, cancel an import and simulate a failed write.
- Round-trip a Programs-only backup containing two copies with different Next and Taken. Check older backups, empty and invalid collections, an omitted Exercise Data collection, and a combined restore supplying compatible settings. Resolve a missing definition before taking the affected step. Repeat after changing settings locally.

### Prescriptions and cues

- Check that displaying or editing "80% of 1RM" leaves an explicit 80 kg target unchanged. Require generators to express the calculated load through the usual weight field. Reject a percentage object as a weight. Verify that comments about optional exercises, alternatives, drop sets and supersets trigger no automatic actions.
- Check each timed target with cues enabled and disabled. Cross a boundary between clock updates, reopen the timer and verify each cue sounds at most once. Check no automatic Stop and no cues for an omitted or maximum duration.
- Round-trip the example with comments at all four levels. Verify that personal notes, the Ok default and a separately recorded effort survive edits independently of the author's instructions. Test all five targets including Failed with AMRAP.
- Check explicit left and right order, an omitted side, extra sets on one side and invalid `"both"`. Exercise bodyweight only, weighted and assisted sets. Reject `"min"` outside assistance, maximum assistance and a minimum paired with a maximum. Test the required reps or duration for maximum resistance and minimum assistance. Save an unassisted result against minimum assistance.
- Verify [rest between sets](#rest-between-sets) with different targets on consecutive exercises. Opening an idle timer or failing to save Start leaves rest running. A successful Start before the target ends rest and cancels the pending cue. If the target passes first, allow rest to continue until the next Start.
- Check the public schema and app with common examples. Accept explicit 1RM, maximum weight for a bounded rep range or timed hold, AMRAP and maximum duration without weight. Reject maximum weight alone, every pair of maxima, missing bounds on both ends and malformed ranges. Test reversed bounds in the app. Check that switching fields restores the Maximum option and invalid imports or edits leave stored data unchanged.
- Check both ends of closed and open ranges, no previous eligible set and prefill disabled. For 80 kg x AMRAP, only weight prefills. For 1RM, only reps prefill. Verify that a timed target never supplies a measured duration and an out-of-range result survives Save and review.

### Editing, history and suggestions

- Edit one of two identical steps before and after taking it. Check cancellation, invalid input and failed saves. Only a successful save changes that occurrence. Check that Next, Taken, the other occurrence and earlier Sessions survive the edit unchanged.
- Repeat the step with a revised target. Verify both Sessions retain their own targets and results through restart and a Sessions-only backup round trip without the program. Check comment edits, set deletion, ordinary sets without targets and malformed prescriptions. Verify prefill and Progress use only actuals as historical results.
- Try a previous workout with an extra warm-up and a different weight already logged in the current Exercise. Verify the list shows the latest ten recorded sets newest first while the draft can draw weight from this Exercise and reps from the program. Switch prefill off and check that only the automatic weight suggestion disappears. Cover missing history, profile isolation and narrow screens before Start, during timing and after Stop.
- Test the [four examples](#prefilling-program-sets) with both preference values and with no eligible set in this Exercise. Cover saved zero, partial results, manual clears, side changes, bodyweight and timed sets. Check that discarding suggestions leaves actual metrics untouched and saving an edit records the edited value. Verify ordinary sets and restored settings still behave as before.

### Navigation and state

- Exercise the blank Session, Template and Program paths. Find programs by author, title and exercise and check both sort orders. Verify Program-only names in Movements and autocomplete before and after removing their last reference. Open the suggested preview and the list separately. At End of program, check that both actions open the list at the bottom.
- Use 96 steps with repeated titles. Search by original number, workout or exercise. Check All, Taken and Untaken, Jump to Next, separator visibility and returning from preview. Verify separate accessibility labels and touch targets for the list button, checkbox and row. Confirm both indicators on one step.
- Test the [action table](#next-and-taken) with gaps, repeated titles, forward jumps, rolling back over marked steps, a one-step program and taking the last step first. Verify no wraparound or automatic completion. Check manual pointer changes, flag edits and both resets independently across restart.
- Import multiple programs in one profile and the same file in another. Verify isolation when choosing, repeating or deleting a step's Session. Check that leaving it unfinished, training independently, crossing a week boundary and resetting or removing the program preserve the other records.
- Check the two-step example with 1, 0 and omitted rest days. Expect three days, two days and no estimate respectively. Cover the one-step case, a missing middle interval, a final-step recommendation and invalid inputs. Confirm that the lifter can take the next step immediately.
- Verify that programs, marks and recommendations alone contribute no recorded sets, rest intervals or prefill suggestions. Check the separate effect of confirmed Exercise Data changes on historical reports. Exercise canceled creation, failed writes, interrupted saves, retries and rapid taps. Verify each successful request creates one distinct Session.
- Run `bun run check`, `bun test` and `git diff --check` during implementation. Verify the agreed flows on Android at narrow and Fold7 cover widths. Follow the [redesign checks](../README.md#redesign-checks) and record iOS checks when available.

[Workout implementation order](../README.md#workout-implementation-order)
