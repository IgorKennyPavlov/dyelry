# Export and share Progress

I want to show someone what changed in my training. I might post a picture of my last month, send my coach four weeks of squats or use my own tools to check how DYELry arrived at a result.

## Format and privacy

[Share](../../../../src/app/progress/sharing/share-button.tsx) freezes the current selection. [Workload and trend selections](../../../../src/app/progress/sharing/workload.ts) and [game selections](../../../../src/app/progress/sharing/game-reports.ts) feed the same [report builder](../../../../src/app/progress/sharing/report.ts). It applies the body weight choice before creating rows, chart scales or captions. A profile, input or settings change cancels a stale preview.

- JSON uses format `DYELryProgress` and version 1. References are local to one file. The report includes the calculation version, method, dates, units, permitted measurements and results. An input can recur in different results. The preview pages through the complete file. A report cannot replace a workout collection.
- Sharing unfiltered XP includes the history needed to check the lifetime level. A focused XP selection omits lifetime results, keeps the relevant inputs and exports date multipliers for the original daily match. The privacy setting also covers dependencies on body weight in those multipliers. If body weight is needed for the XP total, sharing it requires opting in.
- The [picture](../../../../src/app/progress/sharing/picture.tsx) is one 1080 × 1350 PNG. It shows up to three supporting rows with a map or chart and six otherwise. The count refers to permitted rows. A sparse muscle chart over 512 intervals keeps populated buckets, the selected bucket and the two endpoints.
- [Preview](../../../../src/app/progress/sharing/preview.tsx) shows the rendered picture or the file summary, with inspection available for JSON. [Sharing](../../../../src/store/file-system.ts) writes to a unique cache directory and attempts to remove it after the native sheet closes.

## Behavior

- Start from the open Progress view. Keep the selected dates, subject, metric, interval and filters. Use the existing filters to narrow the report before sharing. Keep one selection through preview and export. Always support Muscles, Exercises and both detail reports. Offer [Overview](../2027-01-01-gamify-progress-overview/README.md) only with Gamification enabled.
- Share one legible picture. Keep short reports complete and label a shortened list, for example "3 of 8 Movements". JSON includes all permitted results, calculation rules and contributing data. A comparison includes evidence from both periods.
- Preview the exact scope and sensitive fields before the system share sheet opens. Let me go back, change the selection or cancel. Sharing is local until I choose a destination.
- Leave out profile identity, notes and original prescriptions. Show "Include body weight" in the [preview](plan/implementation.md#2-preview-and-share) only when relevant. Start every new share with it off. Omit dependent calculations from both formats and explain the omissions in the preview. Keep reports usable with Gamification off.

This replaces the separate coach export idea. The same report works for a coach, a friend or the lifter. A shared report is distinct from a [restorable backup](../../specs/2026-12-28-back-up-profile-preferences.md) and a [Program someone can follow](../../specs/2026-12-28-share-training-programs.md#sharing-and-backup).

[Implementation plan](plan/implementation.md)

## Verification

The [integrated Android trial](../2027-01-01-gamify-progress-overview/README.md#verification) exercised the native share sheet on the separate QA package. The English samples include actual PNG and JSON output for Overview, muscle Volume and a Pull-up chart. The Russian sample includes the exported Overview PNG. Pictures measured 1080 × 1350.

The exported inputs reproduced lifetime and period XP and the permitted muscle volumes. Excluding body weight left 17 of 19 Volume rows and omitted both dependent results. Opting in for the Pull-up chart included the 80 kg effective load across all seven results. Opening a new preview reset consent. Sharing a filtered Hall of Fame produced 35 matching records. Sharing one of them produced a one-row preview with its previous result.

A separate regression check opened Program sharing at both widths. The shared 96-step Program passed the import parser and omitted local Taken marks.
