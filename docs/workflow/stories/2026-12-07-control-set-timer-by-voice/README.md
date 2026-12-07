# Control the set timer by voice

A lifter with both hands occupied needs to mark the start and stop of a set from their working position. Voice commands let them start after they get into position, including when the phone is out of reach and they use earphones.

## Direction

- Start listening for **GO** automatically on the timer start screen once microphone permission is granted. Return to the exercise’s set list after one minute without a start. Listen for **STOP** throughout the running timer. Keep the Start and Stop buttons available.
- Listen only while the Session timer is visible in the foreground and the screen is unlocked.
- Keep Stop confirmation. Capture the proposed end when Stop is tapped or recognized, then save that timestamp on confirmation. Cancel returns to the running timer.
- Add an opt-in setting to play a reminder ping every 30 seconds while the timer runs.
- Treat a preparation countdown as a follow-up decision. The initial approach is to start timing from an explicit GO or tap. If a countdown is added later, its expiry sets the start time for that set. A later adjustment to the countdown applies to future starts.

## Acceptance direction

- Start and Stop buttons remain available through voice permission and recognition failures. Confirming a stop after a delay saves the earlier captured end. Canceling the prompt lets the set continue from the original start.
- Gym testing covers GO and STOP with the phone mic and the actual earphone mic. The dedicated experiment build saves diagnostic recordings from both phases and provides **Export** and **Delete recordings** controls. The tester decides when to delete the local copies.
- Production prefers live recognition with audio held in memory. If recognition needs a temporary recording, delete it as soon as its listening phase ends. Keep the diagnostic recording controls and storage code outside the Git history reachable from `main`.
- Measure recognition delay, missed commands, and false triggers in the gym. The experiment uses those results to compare and improve recognition without preset pass thresholds.

The timer works with existing sessions independently of [tension-time tracking and stats](../../specs/2026-12-07-track-tension-time.md).

[Implementation plan](plan/implementation.md)
