# Open questions about training programs

Start with P1. The number of active programs affects scheduling, navigation and what a lifter sees when they open Sessions. Record decisions in the [story](README.md) or [plan](plan/implementation.md) as we go.

## 1. Program lifecycle

- **P1** Can a profile follow several programs at once, such as a strength routine and a separate mobility routine? Can two runs of the same program overlap?
- **P2** Can a lifter pause and resume a run? What remains visible while it is paused?
- **P3** Can a lifter switch between scheduled and self-paced training mid-run? How do we preserve progress and assign dates to the remaining workouts?
- **P4** Can a completed or abandoned program be started again? Can the lifter revisit past runs?
- **P5** Can a lifter deliberately begin at week four? How do they explicitly skip earlier workouts if they want week four to become Next?
- **P6** What happens when someone stops a run or deletes a program with an active run? Which plans, past outcomes and links to recorded Sessions remain?

## 2. Workout lifecycle

- **W1** When does a planned workout become a Session? Is it when the lifter opens it, explicitly starts it or starts the first set?
- **W2** What counts as finished if the lifter changes the prescribed sets, adds exercises or substitutes a movement?
- **W3** Do program Sessions need an explicit Finish workout action? Should finishing the last set ever advance the run automatically?
- **W4** Can someone finish early with exercises or sets left undone? How should we explain and record a partial workout compared with a skip?
- **W5** Can a completed workout be reopened? What happens to its recorded results and its place in the sequence?
- **W6** Can a skip be undone? How should restoring an earlier workout affect a later one already in progress?
- **W7** If someone deletes a linked Session, does that workout become unfinished again? Should the lifter choose what happens to its outcome?
- **W8** Can multiple program workouts be in progress simultaneously, within one run or across runs?

## 3. Scheduling

- **S1** Should we offer a fixed schedule, a relative schedule or both? If Monday's workout happens on Wednesday, a fixed schedule keeps Friday's workout on Friday. A relative schedule preserves the interval and moves it to Sunday.
- **S2** Can recipients assign training weekdays to a program that contains only a sequence? How should those weekdays interact with a chosen start date?
- **S3** Where can someone find an overdue workout after its scheduled week passes? How do we show it alongside today's plan without silently skipping anything?
- **S4** Can the lifter move one workout or shift all remaining dates together? What happens to workouts already performed out of order?
- **S5** Can several workouts be prescribed for one date? How are they ordered within that day?
- **S6** When resuming a paused calendar program, should we keep the original dates, shift them by the pause or offer a new starting date?

## 4. Prescribed and actual performance

- **R1** Should a prescribed value prefill a set automatically, even with history prefill disabled? If a prescription supplies only reps, can history still suggest the weight?
- **R2** Should the lifter see both the prescription and the previous actual result? Which information belongs on the set screen before and after timing?
- **R3** Can the lifter edit upcoming workouts before starting them?
- **R4** Can the lifter substitute exercises, add or remove sets, or change the order while training?
- **R5** Should a change apply just once, to future occurrences in this run or to subsequent runs too?
- **R6** Should the original prescription remain available beside the modified plan and actual result? What should a comparison between runs show?
- **R7** Do we want to measure adherence later? How would we treat changed loads, substitutions, partial workouts and explicit skips?

## 5. Prescription fields and public format

For each candidate, decide whether the first version should represent it as structured data, display it as an instruction or leave it for later. A tool can calculate a target before export even when DYELry only displays the result.

- **F1** Should authors specify exact weight and reps, ranges or both? How should the editor handle 80 kg x 8, 8-12 reps or 75-85 kg? Which units can a file declare?
- **F2** How should the file express timed holds such as 45 seconds, and how should a target duration appear beside the measured time?
- **F3** How do we prescribe bodyweight alone, added resistance or assistance? Which values come from the file and which come from the lifter on the day?
- **F4** How should a prescription specify a side for unilateral sets or a sequence for both sides?
- **F5** Should the file carry target effort, rest intervals and technique cues such as "Pause at the bottom"? At what level should instructions apply?
- **F6** Can an author mark an exercise optional or provide alternatives? What counts as satisfying that prescription?
- **F7** How far should we go with supersets, drop sets, as many reps as possible (AMRAP) and percentages of a maximum weight? Which require app behavior beyond showing a cue?
- **F8** Must authors expand repeated workouts and sets, or can they reference reusable definitions? Is the schedule optional for the entire file or for each workout? How do we distinguish occurrences with the same name?
- **F9** What file extension, format identifier and version rules should independent tools use? How should older readers handle new fields or unsupported requirements, and which older programs should newer readers accept?

## 6. Exercise identity and Exercise Data

- **E1** What constitutes a match between an incoming exercise and an existing one? Is an exact title sufficient?
- **E2** Should the public format include stable exercise identifiers? Who assigns them and how do independent generators share them?
- **E3** Can the recipient manually map an incoming movement to an existing exercise? Should that choice be remembered for future imports?
- **E4** What happens when matching titles disagree on Reps versus Time, unilateral status or bodyweight settings? When should the recipient create a separate exercise?
- **E5** Are muscle distributions and tension percentages optional? How do we offer incoming Exercise Data without silently changing historical statistics?
- **E6** How should translated names and instructions work? Could "Bench press" and "Жим штанги лёжа" refer to the same movement without requiring identical titles?

## 7. Import, sharing and storage

- **I1** Does importing always add the program to Library? Can someone save it for later without starting a run?
- **I2** Can recipients export and redistribute a program? Do they share the author's original, their own changes or a choice of both?
- **I3** How should we detect a duplicate import, including a renamed copy? Should the user be able to keep both?
- **I4** How should a revised file from the author affect an existing run, past runs and local edits?
- **I5** What belongs in a backup? Should programs and run history be separate selectable collections? How should a partial restore handle missing Sessions or program definitions?
- **I6** How should import identify a program versus a profile backup, explain compatibility issues and handle older program files without replacing existing data?
- **I7** Which author details, descriptions, license terms and external references belong in a portable file? Which are required?
- **I8** Should we later support a separate export of actual results back to the author? Which personal data would the lifter choose to include?

## 8. UI and navigation

- **U1** Should Programs be the third section in Library alongside Templates and Exercises? Where should someone start, inspect or manage a run?
- **U2** If Lower A is Next but Upper A is underway, how do we offer Resume without hiding Next? What happens if that Session crosses a week boundary?
- **U3** How much program information belongs on the weekly Sessions screen? If multiple runs are active, how should their scheduled and self-paced workouts share the space?
- **U4** How should we distinguish planned, active, completed and skipped entries at a glance, including without color?
- **U5** Where can someone inspect the entire sequence, find a later workout, start it out of order and see overall progress? How do we distinguish position in the sequence from the number completed?

[Story](README.md) | [Preliminary implementation plan](plan/implementation.md)
