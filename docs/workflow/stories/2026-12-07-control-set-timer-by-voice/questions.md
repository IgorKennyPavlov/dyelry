# Open questions

## Voice readiness and gym validation

How long should DYELry wait for GO and continue listening for STOP after arming? Should voice control support a locked screen or a timer that is in the background? What recognition delay, missed-command rate, and false-trigger rate are acceptable with the actual earphones and gym noise?

**Proposal.** Start with the visible session timer and an explicit Arm action. Measure the actual input route and results on the intended Android device, then decide the listening windows and pass criteria before choosing a recognizer for production.

## Diagnostic clips

What part of an armed test should be saved and when should it be deleted? Saving only successful GO clips would miss some failed recognitions and accidental triggers. STOP diagnostics may also be useful.

**Proposal.** Keep short local clips with matching app events during explicitly armed experiments, including marked misses or false triggers. Confirm whether the running timer should also capture STOP clips. Agree on a deletion point before collecting test recordings.
[Story](README.md) · [Implementation plan](plan/implementation.md)
