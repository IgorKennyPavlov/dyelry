# Share and follow training programs

I want to prepare a training program for someone and send them a file they can open in DYELry. At the gym, they can choose a program, see the suggested workout and create a Session from any step. I can recommend how many days to rest between workouts. They decide when to train.

Authors can design a program and calculate progression in a spreadsheet, a dedicated calculator or another tool, then export the workouts. Recipients can edit individual steps in DYELry. Designing a program from scratch and recalculating progression stay outside the app for now.

[Program files](#public-program-format) | [Import](#import-and-revisions) | [Choosing a workout](#choosing-a-workout) | [Next and Taken](#next-and-taken) | [Set targets](#set-targets) | [Acceptance](#acceptance-direction) | [Implementation plan](plan/implementation.md)

## Agreed direction

- Make the format open, portable and versioned. Someone should be able to build a compatible generator from public documentation, a validation schema and example files alone. Sharing a self-contained file should work without an account, API key or hosted service.
- A program is an ordered list of steps. Each step supplies a workout when the lifter asks for one. A profile can use several programs independently. There is no activation, pause or completion lifecycle.
- Programs live separately from Sessions. Importing or browsing a program leaves the weekly Sessions list untouched. A step is taken when the lifter successfully creates a Session from it.
- All programs are self-paced. The lifter can take any step at any time, repeat one or jump ahead. Programs have no start date, calendar, deadlines or automatic rescheduling.

## Public program format

Share a JSON file named, for example, `strength-foundation.dyelry.json`. The contents identify the file even if someone renames it. A program declares `"format": "DYELryProgram"` and a single integer `"version": 1` for the whole file. [Profile backups](../../specs/2026-12-28-back-up-profile-preferences.md#portable-file) keep their existing `"format": "DYELry"` identifier.

Give the program a required `title` and an ordered `steps` array. Each step contains one workout. Optional strings are `author` (name or alias), `description`, `source` (URL), `license` (name, URL or terms) and `revision` (for example, "December 2026"). Revision helps readers distinguish editions. It never changes file parsing or triggers an update. Preserve these fields on import, editing and sharing. See the [two-step example](plan/implementation.md#example-to-test-the-design).

Write out every workout, exercise and set in order. Three identical sets mean three array entries. If a workout recurs in week 2, include it again in full. Generators can expand their own repeats before export. Version 1 has no repeat counts or references to reusable workouts.

Each occurrence is independent, even when two entries have identical titles and contents. DYELry assigns local IDs on import. Authors do not supply occurrence IDs. Editing the second workout leaves the first intact. Occurrences with the same exercise title share the profile's [Movement settings](#exercise-data-and-conflicts).

Publish a JSON Schema and example files for every released version. Keep reading older released versions using their own rules. Reject unsupported newer versions with a clear explanation. Reject unknown fields at any level and identify their location so authors can correct mistakes before trying again.

## Prepared sequences

In version 1 a step can carry the same optional [sequences as a Template](../../tasks/2026-12-31-compose-workouts-from-templates.md#independent-sequences). An ordinary workout still needs only its ordered Exercises and sets. With sequences, preserve explicit set order, when to enter results and named history groups independently. A set can belong to at most one sequence. Groups can nest. Sequences cannot. A file never needs technique-specific rules for a superset or a drop set.

Keep references inside the step. Preserve them through import, editing, sharing and copying into a Session. Each copy runs independently. Ending one sequence leaves other sequences available and never changes Next or Taken. Session records, timing, pending details and the lifter's progress stay out of the shared file.

## Import and revisions

**Profile > Import** and **Library > Programs > Import** open the same picker. The file's format selects the preview, even if the file was renamed. A backup goes straight to the existing [restore preview](../../specs/2026-12-28-back-up-profile-preferences.md#import-preview) from either shortcut.

For a program, preview the destination profile, title, supplied metadata, estimated duration when known, workout and exercise counts and individual workouts. Show any changes to Movement settings before confirmation. Cancel without writing anything.

Import adds a new, editable program to the profile. Next starts at the first step and all Taken marks are clear. If the title is in use, offer **Import as a copy** with the first available numeric suffix, such as "Strength Foundation (2)", or **Cancel**. A different title creates a separate program even if its contents are identical.

A revised file follows the same rules. The lifter can inspect both editions, set Next on the new one and keep or delete the old one. Each copy keeps its own edits, Next and Taken. There is no automatic update, content matching, step reconciliation or transfer of marks.

## Exercise Data and conflicts

Exercise Data stores Movement settings. Use the [exact Movement name](../../tasks/2026-12-31-introduce-movements.md#what-a-movement-represents) in this profile. "Bench press" and "Жим штанги лёжа" remain separate. Keep the author's text as supplied. Skip fuzzy matching, translation, global movement IDs, mapping screens and remembered aliases.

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

Reuse the comparison from [Rename and merge Movements](../../tasks/2026-12-31-rename-and-merge-exercises.md). Show both configurations and highlight the differences. Explain when adding or changing settings could change historical Progress, even for a previously unconfigured title.

- **Keep mine** retains the local definition. Check that it supports the prescription before proceeding. For example, a Reps setting cannot accept a timed hold.
- **Use author's** applies the incoming definition after explicit approval. Use the same [preview and confirmation](../../tasks/2026-12-31-protect-movement-settings.md) as an ordinary settings edit, including any conversions or field removals.
- **Keep both** suggests the first unused name such as "Bench press (2)". Let the lifter edit it. Use the separate name for every occurrence of that movement in this import only. Both names can stay indefinitely or be merged later.

## Sharing and backup

| Action | What travels with the file | On receipt |
| --- | --- | --- |
| Share program | The current edited program, metadata and relevant Exercise Data. Exclude personal progress, local IDs and recorded results. | Import as a fresh copy. DYELry keeps no separate original file. |
| Back up Programs | All programs in the profile with their steps, Next positions and Taken marks in one selectable collection. | Replace the selected collection in full. Leave omitted collections untouched. |

Keep Sessions and Exercise Data independently selectable in [backup and restore](../../specs/2026-12-28-back-up-profile-preferences.md). A Programs-only restore can proceed with a warning if the destination lacks required settings or has incompatible ones. Exercise Data can change after any import or restore. Check it again before creating a Session and resolve any conflicts affecting the chosen step. Other steps remain available.

[Sharing selected training history](../../ideas/2026-12-31-share-selected-training-history.md) is a separate idea for lifters who want to send results to a coach.

## Choosing a workout

**Library** gains a third section beside Templates and Movements. Search Programs by title, author or contained exercise. Sort by name or most recently used. Show each program's title, workout count and next step number and name, or **End of program**. Omit completion percentages. Include the exercise names from every Program step in [Library > Movements and autocomplete](../../tasks/2026-12-31-introduce-movements.md#library-and-recording) immediately, including untaken steps. Deleting a Program drops a name only if no references or independently saved definition remain.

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

Rest ends when any new set starts, even in another exercise. Cancel the previous set's pending cue at that point. Opening another exercise leaves rest running. The same rule applies when [alternating exercises in supersets](../../tasks/2026-12-31-alternate-exercises-in-supersets.md#rest-between-sets).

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

For a bodyweight exercise the author can specify `bodyLoad` in place of `weight`. The lifter supplies their body weight on the day. The exercise's [bodyweight percentage](../../specs/2026-12-28-track-bodyweight-loads.md#calculation) still determines how much of it contributes to the load.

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

An optional set `effort` can prescribe any of the [five existing ratings](../../tasks/2026-12-31-explain-set-effort.md#what-to-explain), including Failed. AMRAP describes the rep target. The author can pair it with Hard or Failed and explain what counts as a rep. Show the target separately from the lifter's rating. Keep the usual Ok default for an unrated draft.

An author can add a plain-text `comment` to the program, each workout, each exercise and each set. Show the guidance at its own level. For example, a coach can describe the overall goal, give a warm-up instruction for a workout, explain a movement or specify RIR or RPE for a single set. Keep these instructions separate from the lifter's editable notes.

## Guidance in comments

In the first format, authors use exercise comments for optional work and alternatives. For example, "Skip cable flies if short on time" or "Use the incline machine if the dumbbells are taken." The lifter can make a one-time change in the Session. DYELry does not create extra exercises or present an alternative picker from these instructions.

External tools calculate percentages of a one-rep maximum (1RM) before export. For a 100 kg maximum, an author prescribing 80% can export `{"weight": 80, "reps": 6, "comment": "80% of 1RM"}`. DYELry uses the supplied kilograms. It never estimates a maximum or recalculates the target from training history. The `"max"` instruction still asks the lifter to find a maximum for the stated reps or duration.

Authors can describe a [drop set](../../tasks/2026-12-31-record-drop-sets.md) or [superset](../../tasks/2026-12-31-alternate-exercises-in-supersets.md) in a comment. Comments never create sequences. For guided recording, include [explicit sequence data](#prepared-sequences).

## What a Session keeps

When a lifter takes a step, each prescribed set gets its own optional `prescription` containing the targets at that moment. The lifter can edit the actual result in the Session. The target stays read-only and survives changes to the program, including deletion.

For example, a set can retain a target of 85 kg x 8 alongside a recorded 80 kg x 7. If the lifter later changes the step to 82.5 kg x 8 and takes it again, only the new Session gets the revised target.

Deleting a set removes its prescription with it. DYELry keeps no separate copy of the original workout or record of removed exercises. The Session comment can identify the program and step for the lifter. It remains editable and clearing it has no effect on the targets.

## Prefilling program sets

The shared [Prefill from previous set](../../specs/2026-12-27-prefill-set-details.md) setting controls automatic suggestions. Only earlier eligible sets of the current Exercise qualify, matching the side for unilateral work. An identically named Exercise has its own sets. Only the lifter's own measured body weight can come from another Exercise within this Session. Resolve weight, reps and adjustment amount independently. Preserve manual edits, explicit clears and saved values, including zero. For an untouched, missing value, follow the target for that field.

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

- **Before Start**, give the current set's prescription priority on the Exercise screen. Show the shared [read-only preview](../../tasks/2026-12-30-copy-set-values-from-history.md#see-previous-results) of up to ten earlier sets for the Movement across Sessions, newest first.
- **While timing**, keep the clock and Stop control prominent. Show the [duration reminder](#timed-sets-and-audible-cues) for timed holds or the current rep target when applicable. Keep history off the timer.
- **After Stop**, focus on entering the actual result. Keep the prescription visible as a compact reference and identify the source of each suggested field. If the program specifies only 6 reps and the previous set supplies 80 kg, label the reps as coming from the program and the weight as coming from this Exercise. Editing the weight leaves the prescription unchanged.
- **On review**, show the saved result alongside its target on the set. Leave [dedicated comparison reports](../../ideas/2026-12-30-compare-program-targets-and-results.md) for later. Taken says nothing about how closely someone followed a prescription.

The list remains available with **Prefill from previous set** off. Only the editor after Stop offers [tap-to-copy](../../tasks/2026-12-30-copy-set-values-from-history.md#copy-deliberately). A deliberate copy can replace draft measurements. It always leaves the prescription intact.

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

[Implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
