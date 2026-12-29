# Show adjacent workout levels on wide screens

[Workout panes](../../../src/app/workouts/workout-panes.tsx) use the smaller of measured and window width, minus horizontal safe insets. Two levels fit at 660 dp multiplied by the font scale, with a minimum threshold of 660 dp. Below that threshold the focused level fills the screen. The focused subtree stays mounted through resizing.

- [Weekly Sessions](../../../src/app/sessions/session-list/session-list.tsx) appear beside the selected Session. In Sessions and Templates, the [exercise list](../../../src/app/workouts/workout-detail/workout-detail.tsx) appears beside [set history](../../../src/app/workouts/exercise-detail/exercise-detail.tsx), and set history appears beside the [set editor](../../../src/app/workouts/set-editor/set-editor.tsx). The selected row has a rounded outline and exposes its selected state to accessibility services.
- [Browse state](../../../src/app/workouts/workout-browse-provider.tsx) retains the week, filters and scroll offsets within each stack. Selecting a sibling replaces the focused route through the [draft guard](../../../src/shared/hooks/use-editor-draft.ts). Only the focused route handles [Back](2026-12-07-make-back-navigation-predictable.md).
- The [editor](2026-12-27-redesign-set-entry.md) owns the selected pending set's live rest clock. The [timer](2026-12-27-focus-set-timer.md) uses the whole screen. Resizing preserves drafts, start times and confirmations without writing data.

## Verification

[Bun layout tests](../../../tests/unit/app/workouts/workout-layout.test.ts) cover width and text scaling. General's checks span multiple revisions and use synthetic data on a disposable Android Fold7 emulator with the SDK 58 training APK and a rebuilt Hermes bundle.

- A filtered week, workout changes, exercise and set selection and Android Back retain context. Set 12 stays visible after selection. Back restores the scroll offset and the list scrolls freely.
- Session and Template drafts survive folding with the keyboard open. Switching rows prompts for discard. Cancel keeps edits and Save updates only the intended record.
- Native split screen at 1.3x text shows one level. Rotation preserves the running clock and open Stop confirmation. Storage comparisons show one start and no end until confirmation.
- On [`9055daa`](https://github.com/IgorKennyPavlov/dyelry/commit/6cd42003c12f7458ca6dfa78458986ed9b7a0262 "Same files at 6cd42003c1"), a 69.5 kg draft survives folding and unfolding. The cover shows the full editor after the Android transition. At 420 dpi, 1710 px shows one level and 1750 px shows two. Resizing produces no writes.

iOS and TalkBack audio remain unverified.

[Redesign sequence](../README.md#redesign-stories)
