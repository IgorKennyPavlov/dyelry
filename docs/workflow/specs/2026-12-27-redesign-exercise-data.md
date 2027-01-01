# Edit Movement settings in one place

[Library](2026-12-27-search-workout-library.md) opens the [editor](../../../src/app/exercise-data-editor/exercise-data-editor-screen.tsx) by exact saved title. The [route](../../../src/app/exercise-data-editor/exercise-data-editor-screen.tsx) preserves spaces, slashes and literal percent escapes. Back protects unsaved changes and returns to the filtered list. The Library tab is named Movements. Use [Rename or merge](2026-12-31-rename-and-merge-exercises.md) for a profile-wide name change.

A title without settings uses Reps without a side prompt. New entries default to 75% tension for Reps and 100% for Time until edited. Saved overrides survive mode changes. The [form schema](../../../src/shared/schemas.ts) requires finite tension from 0 to 100. Unilateral tracking and the optional body-weight rate apply to the title. Rate changes recalculate [historical reports](2026-12-07-track-tension-time.md) without rewriting measurements. [Turning off bodyweight tracking](2026-12-28-configure-bodyweight-exercises.md#turning-off-bodyweight-tracking) requires confirmation before replacing structured measurements.

The [muscle picker](../../../src/app/exercise-data-editor/muscle-picker.tsx) searches unassigned groups. Each muscle has one editable share and a remove action. Shares can total more than 100%. An individual share above 100% or a duplicate fails validation. Zero stays configured and legacy nulls display as blanks and survive unrelated edits.

[Removing a definition or changing settings](2026-12-31-protect-movement-settings.md) requires review when recorded fields are affected. Successful [writes](../../../src/store/convert-loads.ts) close the editor. Failed writes keep the draft open.

## Verification

General checks the Fold7 cover and 320 dp layout in English and Russian, Light and Dark, with text scale up to 1.35. Coverage includes a slash, a literal %20 via deep link, two similar Cyrillic titles, both tension defaults, unilateral tracking, 70/25/40 shares, blank tension and an invalid 101. A denied write preserves the stored bytes.

Android checks cover searching for, removing and re-adding Front Delts, editing the last share with the numeric keyboard, returning to filtered results and canceling and confirming removal. All 39 synthetic Sessions and 107 Templates compare unchanged. Hardware Back and opening an exercise row work after changing Android font scale. iOS and TalkBack audio are unverified.
