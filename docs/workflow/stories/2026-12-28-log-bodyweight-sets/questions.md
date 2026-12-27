# Open questions

## What if assistance equals or exceeds the bodyweight contribution?

At 80 kg and 65%, assistance of 52 kg gives zero effective load. Assistance of 55 kg gives -3 kg. A machine setting may exceed the estimated contribution.

**Proposal for review**

Allow exactly zero, flag a negative result and ask the user to check the inputs before saving. Decide whether to block the negative result or permit the recorded inputs with an unavailable effective load. Never silently cap or reverse the value. Keep existing signed weights readable.

[Story](README.md) | [Implementation plan](plan/implementation.md)
