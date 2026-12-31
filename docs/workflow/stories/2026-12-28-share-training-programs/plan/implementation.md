# Share and follow training programs

Start with the [Movement settings comparison](../../../tasks/2026-12-31-rename-and-merge-exercises.md#implementation) in the rename and merge story. Reuse its presentation for conflicting definitions. Program import owns the choice to keep both under separate titles and never runs a profile-wide rename.

Then implement the [public format](../README.md#public-program-format), import and profile storage, Library and Session creation, followed by prescription display, logging and cues. Keep the [Next and Taken rules](../README.md#next-and-taken) consistent across both entry points.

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

1. Both Import actions use the [existing file picker](../../../../../src/store/file-system.ts). Capture the receiving profile and read once. Inspect the root `format` regardless of filename. Route `DYELryProgram` to program preview and `DYELry` to the [backup preview](../../../../../src/app/impex/import-screen.tsx) directly. Reject malformed JSON and missing or unrecognized identifiers before writing anything.
2. Read the single integer `version` before validating the payload. Start with version 1. Dispatch to the matching released reader and retain earlier readers and fixtures as versions are added. For an unsupported newer version, identify the file version and explain that the app needs a compatible reader. Do not try to interpret it as version 1.
3. Publish the JSON Schema, valid examples and validation guidance for each release. Reject unknown properties at every object level in both JSON Schema and Zod. Report the path, including array positions, so even identical entries are distinguishable. Use a new format version when introducing fields that older readers would reject.
4. Require a title and ordered `steps` with each workout's exercises and sets expanded. Preserve the [optional metadata](../README.md#public-program-format) and text in the supplied language. Treat `revision` as display text. Assign a fresh local ID to the program, each step, exercise occurrence and set. Keep repeated entries distinct through restart.
5. Validate the [set rules](#validating-set-targets) against the file's own optional `exerciseData` map keyed by exact title. Document cross-entry checks alongside the schema for generators. A missing entry implies the defaults. Require explicit Time tracking for a duration target, unilateral tracking for a supplied side and a positive bodyweight percentage up to 100 for `bodyLoad`. Reject contradictions even when the receiving Library could supply a missing value. Never derive movement settings from the targets.
6. Include [optional sequences](../README.md#prepared-sequences) in the first schema. When implementing the format, specify how a step addresses individual set positions independently of local IDs or Movement names. Validate that references exist within the same step, no set belongs to multiple sequences, sequences do not nest and group membership is valid. Remap references to fresh local occurrences on import and Session creation. Preserve the final entry point, ordering and nested groups.
7. Publish a plain example alongside a multi-sequence example. Round-trip both through sharing and backup independently. Reject dangling references, cross-step references, duplicate membership and cyclic groups with a useful path. Confirm plain-text instructions alone do not create a sequence.

## Importing into a profile

1. Build a draft preview with [counts and metadata](../README.md#import-and-revisions). For a program title collision offer a new copy or cancellation. Reuse a simple suffix search starting at "(2)" for duplicate program titles and for exercises kept separately. Check the appropriate collection and names reserved by this import. Do not hash contents, match revisions or transfer edits or progress.
2. Compare each distinct exercise title once against the profile's [saved definitions](../../../../../src/store/exercise-data-store.ts). Treat a missing key and a name-only save as unconfigured. Preserve explicit defaults. Check name availability against the entire [Movement list](../../../tasks/2026-12-31-introduce-movements.md#library-and-recording). A movement can have [existing history](../../../../../src/app/library/catalog.ts) without a saved definition. Show the effect on past reports of adding or changing a definition. Use the editor's [defaults and limits](../../../specs/2026-12-27-redesign-exercise-data.md) for new entries with omitted reporting fields. Preserve existing local values when the author supplies no overrides.
3. Apply the [conflict rules](../README.md#exercise-data-and-conflicts). Default to local data for differences in muscle shares or tension. Require explicit resolution for incompatible tracking, side or bodyweight settings. Compare the effective result against every affected set. Offer only applicable choices. For "Keep both", validate the editable name and rewrite every matching occurrence and definition in this draft only. Leave unrelated titles and free text alone.
4. Show the final changes before saving. Apply the [shared review](../../../tasks/2026-12-31-protect-movement-settings.md#implementation) for all changes to existing records. Require explicit confirmation for field loss or conversion, or keep the names separate. Recheck the active profile and inputs at confirmation. Commit the program and all approved changes together using [staged file replacement](../../../../../src/store/store-files.ts). A canceled, stale or failed import leaves no partial changes.

## Storage, sharing and restore

- Store each program with local IDs, editable steps, Next and one Taken flag per step. Start at the first step with all marks clear. Represent End of program separately. Retain the tracking requirements needed to validate each step independently of the current profile's settings. Use the [profile's storage boundary](../../../specs/2026-12-30-isolate-profile-storage.md). Track recent use on successful takes without depending on Sessions remaining present.
- **Share program** serializes the current edited definition and relevant Movement settings in the public `exerciseData` field. Omit private name-only markers. Preserve attribution and instructions. Validate the output as a standalone program. Exclude local IDs, Next, Taken, recent use, personal measurements, Session notes and results. Keep no hidden original file.
- **Backup** adds one versioned `programs` collection to [selective backup and restore](../../../specs/2026-12-28-back-up-profile-preferences.md). Keep steps and personal state together. Integrate preview counts, empty replacement warnings, [atomic restore](../../../../../src/store/restore.ts), Manage data and [unreadable file recovery](../../../specs/2026-12-30-recover-unreadable-workout-files.md). Older backups without Programs leave them untouched.
- Check compatibility against the Exercise Data that will exist after the chosen restore. Warn about missing or incompatible definitions and allow the selected collections to restore. Never implicitly select Exercise Data or Sessions. Recheck when taking a step and route the lifter to resolve any blocking differences before writing a Session. Keep other steps usable.

## Rest guidance and duration

- Validate each supplied `restDaysAfter` as a nonnegative integer. Reject negative or fractional values, strings and null. Preserve an explicit zero when reading, displaying and sharing a program. Omission leaves the recommendation unspecified.
- Derive the [estimated duration](../README.md#recommended-rest-days-and-estimated-duration) from the ordered steps alone. For N workouts, inspect the first N - 1 steps. If every one supplies an interval, the estimate in days is N plus the sum of those intervals. Otherwise omit the estimate. A single workout spans one day.
- Count only intervals between workouts. If the final step carries a recommendation, show it in that step's preview and exclude it from the estimate. There is no following step.
- Use the same estimate in the program list and import preview. Keep dates, Session timestamps, Taken marks and the Next position out of the calculation. Never use the recommendation to delay a step or drive a timer.

## Timed sets and rest cues

- Use the [duration table](../README.md#timed-sets-and-audible-cues) with the existing [count-up timer](../../../specs/2026-12-27-focus-set-timer.md). Derive elapsed time from the actual start. Give each distinct threshold a single cue. Use different sounds for the lower and upper bounds. Reaching a threshold never stops or saves a set.
- Put one app-wide cue switch in [Settings](../../../specs/2026-12-07-add-profile-menu-and-settings.md). Keep targets readable in silence. Cancel obsolete cues after a confirmed, successful Stop, on the next successful Start or when sounds are switched off. Reopening a screen must not replay past cues.
- Use `restAfter` in seconds with the [existing rest interval](../../../specs/2026-12-27-navigate-workout-details.md#sets). Only the latest eligible set can have a live rest cue. A target passing does not end the interval. A failed Start or opening an idle timer leaves the cue intact.

## Validating set targets

- Document the [target vocabulary and units](../README.md#set-targets) in the public JSON Schema. For weight, reps and duration accept an omitted field, a numeric value, an inclusive pair of bounds or `"max"`. Require two entries in a range with at least one numeric bound. Reject bare nulls and nonnumeric bounds other than the one open end. Check bound order in the app and document that check for external generators.
- Validate [bodyweight targets](../README.md#bodyweight-and-side) separately from [measured loads](../../../../../src/shared/body-load.ts). Reject `weight` alongside `bodyLoad`, an author's body measurement and any amount on `only`. For `weighted` or `assisted` require an amount. Allow positive kg values or ranges with positive bounds. For adjustments, accept `"max"` only on added resistance and `"min"` only on assistance.
- Across weight, reps, duration and adjustment amount, allow at most one `"max"` or `"min"` in total. Require exact or ranged reps or duration for maximum weight, maximum added resistance and minimum assistance. Share the rule between the public schema, Zod import checks and Edit step. Disable incompatible options until the selection changes. Revalidate on Save and identify the affected step, exercise and set before any write.
- Map optional left and right sides and all five effort ratings to the [app values](../../../../../src/shared/constants.ts) explicitly. Preserve the author's set order. Never expand a set into two or infer a missing side from history. Reject a side of `"both"`.

## Library, Add session and step navigation

1. Add Programs to [Library](../../../../../src/app/library/library-tabs.ts) with independent search, sorting and list position. Include exact Exercise titles from all steps in [Movements](../../../../../src/app/library/catalog.ts) and autocomplete, including untaken steps. Reuse the same Movement editor. Preserve the existing Templates and Movements flows.
2. In the [new Session editor](../../../../../src/app/workouts/workout-editor/workout-editor-screen.tsx), reuse [From template](../../../tasks/2026-12-31-compose-workouts-from-templates.md) and add From program above the fields. Keep the blank form and the existing Library creation path. Reuse the same program search and row details from [Choosing a workout](../README.md#choosing-a-workout). Keep suggestions and untaken steps out of the [weekly Sessions list](../../../specs/2026-12-27-browse-weekly-sessions.md).
3. Use one list and one preview across both paths. Library opens the list. The picker opens the suggested preview with a separate labeled button for the list. At the end both controls open the list. Preserve the opening context on Back. Keep [All steps](../README.md#all-steps) reachable from the preview without duplicating screens.
4. Filter the full sequence while preserving original numbers, order and IDs. Restore position on return. On initial entry, scroll near Next or to the bottom at the end. Jump to Next removes hiding constraints. Suppress rest separators during search or filtering. Keep the checkbox independent of the row press. Announce Taken and Next separately. Use text, arrow and inset highlight for Next. Step numbers have no hidden tap action.
5. Keep Set as next in the preview. Use the [action table](../README.md#next-and-taken) for pointer changes, checkboxes and both resets. Confirm clearing marks and deleting a program. Deletion never cascades into recorded Sessions. Keep the titles, steps and marks of other copies intact.

## Creating a Session

- Follow the [Template copy](../../../../../src/app/workouts/copy-template-to-session.ts) pattern for fresh IDs and planned set positions. Save the new Session and the selected program's state as one recoverable operation. Mark the chosen step and set Next to its immediate successor or End of program. Never scan for an unmarked step. A failed save must leave neither a partial Session nor a pointer change. Guard against duplicate taps while allowing deliberate repeats.
- Use the existing exercise hierarchy, [timer](../../../specs/2026-12-27-focus-set-timer.md) and editor. Share optional target rules with [Templates](../../../tasks/2026-12-31-compose-workouts-from-templates.md#use-a-template-for-all-or-part-of-a-workout). Keep prescriptions separate from [recorded loads](../../../specs/2026-12-28-track-bodyweight-loads.md) through Session creation, Start and Stop. A target must never become a result just because the set was timed.

## Editing and retaining prescriptions

- Follow the [editing rules](../README.md#editing-a-step-or-a-session). From the read-only preview, open Edit step with a draft scoped to the selected occurrence's local ID. Reuse the [workout hierarchy](../../../specs/2026-12-27-navigate-workout-details.md), TanStack Form and Zod validation on Save. Cancel or failed validation leaves the stored step unchanged.
- Create Session uses the saved step. Route one-time changes through the existing Session screens. Keep bulk operations, recalculation and a temporary preview editor out of scope.
- For each prescribed set, copy the validated program target into an optional `prescription` on the [Session set](../../../../../src/shared/types.ts). Reuse the same target schema in [workout storage](../../../../../src/store/workout-json.ts). Preserve sets without prescriptions. Copy [prepared sequences](../README.md#prepared-sequences) with the Session's new set IDs. The following fragment shows the [recorded result and its target](../README.md#what-a-session-keeps) after Save.

```json
{
  "weight": 80,
  "reps": 7,
  "prescription": { "weight": 85, "reps": 8 }
}
```

- Read targets from the Session set throughout timing, prefill and review. Never update them from later program edits or write them back from actual results. Deleting the set removes its target. Keep no additional workout snapshot or deletion history.
- Preserve optional [author comments](../README.md#effort-and-comments) on their program, workout, exercise or set. Display only the instructions relevant to the current context. Keep set instructions in the copied prescription. Never parse text for targets or write it into the lifter's set notes. The editable Session comment can still identify the program and step.
- Document [comment examples](../README.md#guidance-in-comments) for optional work, substitutions and externally calculated percentages. Keep these out of the structured fields in the first format. Match only exercises listed in the workout. Text mentioning another movement must never create an Exercise Data entry, change the order or open a picker.

## Comparing a target with history

- Follow the [display rules](../README.md#targets-and-previous-results) in [exercise detail](../../../specs/2026-12-27-navigate-workout-details.md#sets). Reuse the [ten-set list](../../../tasks/2026-12-30-copy-set-values-from-history.md) across Sessions. Omit it when no records qualify. Keep it read-only before Start and allow copying only into the editor after Stop.
- Keep the list independent of automatic prefill. Verify copying a value from either side replaces only compatible measurements and leaves the prescription and selected side unchanged.
- Keep the preview out of the [timer](../../../specs/2026-12-27-focus-set-timer.md). After Stop is confirmed, show a compact target beside the editable [set details](../../../specs/2026-12-27-redesign-set-entry.md). Label each suggested field by source using text. Remove that field's suggestion label when the lifter edits or clears it. Keep the program target visible.

## Set drafts

- Keep the shared [Prefill from previous set](../../../specs/2026-12-27-prefill-set-details.md) preference, its default and its stored `prefillNewSets` key. Use it only for the [current Exercise lookup](../../../../../src/app/workouts/set-editor/set-prefill.ts). Read the prescription even when that lookup is off.
- Apply the [field priority](../README.md#prefilling-program-sets) in the [set editor](../../../../../src/app/workouts/set-editor/set-editor.tsx). Preserve edits, explicit clears and saved values. For weight, reps and adjustment amounts, use exact targets directly, suppress suggestions for `"max"` or `"min"` and check the latest eligible value in this Exercise against any range. Leave an out-of-range suggestion blank. Keep each suggestion's source separate. Use the same resolution for display and Save. Suggestions alone leave the draft clean.
- Show the target effort separately from [the effort field](../../../../../src/app/workouts/set-editor/effort-field.tsx). Preserve the recorded rating or its existing Ok default. No prescription, including AMRAP, determines actual effort.
- Validate actual results against ordinary set rules. Targets never restrict the achieved weight, reps or elapsed time. On review, display the stored target with the result. Keep reports and adherence scores out of scope.
- Keep existing side matching and [bodyweight rules](../../../specs/2026-12-28-prefill-bodyweight-sets.md). If a unilateral side is omitted, require the lifter to select it before Save. Refresh only untouched suggestions on a side change. Honor the prescribed adjustment kind. Only reuse an adjustment of the matching kind from this Exercise and side. The lifter's body weight can come from any Exercise in this Session. Time exercises omit reps and keep the measured duration.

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
- Verify [rest between sets](../README.md#rest-between-sets) with different targets on consecutive exercises. Opening an idle timer or failing to save Start leaves rest running. A successful Start before the target ends rest and cancels the pending cue. If the target passes first, allow rest to continue until the next Start.
- Check the public schema and app with common examples. Accept explicit 1RM, maximum weight for a bounded rep range or timed hold, AMRAP and maximum duration without weight. Reject maximum weight alone, every pair of maxima, missing bounds on both ends and malformed ranges. Test reversed bounds in the app. Check that switching fields restores the Maximum option and invalid imports or edits leave stored data unchanged.
- Check both ends of closed and open ranges, no previous eligible set and prefill disabled. For 80 kg x AMRAP, only weight prefills. For 1RM, only reps prefill. Verify that a timed target never supplies a measured duration and an out-of-range result survives Save and review.

### Editing, history and suggestions

- Edit one of two identical steps before and after taking it. Check cancellation, invalid input and failed saves. Only a successful save changes that occurrence. Check that Next, Taken, the other occurrence and earlier Sessions survive the edit unchanged.
- Repeat the step with a revised target. Verify both Sessions retain their own targets and results through restart and a Sessions-only backup round trip without the program. Check comment edits, set deletion, ordinary sets without targets and malformed prescriptions. Verify prefill and Progress use only actuals as historical results.
- Try a previous workout with an extra warm-up and a different weight already logged in the current Exercise. Verify the list shows the latest ten recorded sets newest first while the draft can draw weight from this Exercise and reps from the program. Switch prefill off and check that only the automatic weight suggestion disappears. Cover missing history, profile isolation and narrow screens before Start, during timing and after Stop.
- Test the [four examples](../README.md#prefilling-program-sets) with both preference values and with no eligible set in this Exercise. Cover saved zero, partial results, manual clears, side changes, bodyweight and timed sets. Check that discarding suggestions leaves actual metrics untouched and saving an edit records the edited value. Verify ordinary sets and restored settings still behave as before.

### Navigation and state

- Exercise the blank Session, Template and Program paths. Find programs by author, title and exercise and check both sort orders. Verify Program-only names in Movements and autocomplete before and after removing their last reference. Open the suggested preview and the list separately. At End of program, check that both actions open the list at the bottom.
- Use 96 steps with repeated titles. Search by original number, workout or exercise. Check All, Taken and Untaken, Jump to Next, separator visibility and returning from preview. Verify separate accessibility labels and touch targets for the list button, checkbox and row. Confirm both indicators on one step.
- Test the [action table](../README.md#next-and-taken) with gaps, repeated titles, forward jumps, rolling back over marked steps, a one-step program and taking the last step first. Verify no wraparound or automatic completion. Check manual pointer changes, flag edits and both resets independently across restart.
- Import multiple programs in one profile and the same file in another. Verify isolation when choosing, repeating or deleting a step's Session. Check that leaving it unfinished, training independently, crossing a week boundary and resetting or removing the program preserve the other records.
- Check the two-step example with 1, 0 and omitted rest days. Expect three days, two days and no estimate respectively. Cover the one-step case, a missing middle interval, a final-step recommendation and invalid inputs. Confirm that the lifter can take the next step immediately.
- Verify that programs, marks and recommendations alone contribute no recorded sets, rest intervals or prefill suggestions. Check the separate effect of confirmed Exercise Data changes on historical reports. Exercise canceled creation, failed writes, interrupted saves, retries and rapid taps. Verify each successful request creates one distinct Session.
- Run `bun run check`, `bun test` and `git diff --check` during implementation. Verify the agreed flows on Android at narrow and Fold7 cover widths. Follow the [redesign checks](../../../README.md#redesign-checks) and record iOS checks when available.

[Story](../README.md) | [Active stories](../../../README.md#active-stories)
