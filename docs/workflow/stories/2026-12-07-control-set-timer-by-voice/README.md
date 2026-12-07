# Control the set timer by voice

A lifter with both hands occupied needs to mark the start and stop of a set from their working position. Voice commands let them start after they get into position, including when the phone is out of reach and they use earphones.

## Direction

- Let the lifter arm the session timer to accept **GO** and **STOP** as alternatives to the Start and Stop buttons. Verify the mic route with earphones connected and the phone placed away from the lifter.
- Keep Stop confirmation. Capture the proposed end when Stop is tapped or recognized, then save that timestamp on confirmation. Cancel returns to the running timer.
- Treat a preparation countdown as a follow-up decision. The initial approach is to start timing from an explicit GO or tap. If a countdown is added later, its expiry sets the start time for that set. A later adjustment to the countdown applies to future starts.

## Acceptance direction

- Start and Stop buttons remain available through voice permission and recognition failures. Confirming a stop after a delay saves the earlier captured end. Canceling the prompt lets the set continue from the original start.
- Gym testing covers GO and STOP with the phone mic and the actual earphone mic. Temporary recording for diagnosis belongs to a dedicated experiment branch. The production branch carries only live recognition, and Git history reachable from `main` stays free of the experiment’s audio capture and retention code.

The timer works with existing sessions independently of [tension-time tracking and stats](../2026-12-07-track-tension-time/README.md).

[Implementation plan](plan/implementation.md) · [Open questions](questions.md)
