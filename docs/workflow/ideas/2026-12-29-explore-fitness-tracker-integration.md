# Explore fitness tracker integration

Someone starts a strength workout on a watch and logs the sets in DYELry. At the end, both devices know about the same workout. What would be worth exchanging so the lifter only has to record it once?

## Questions to explore

- Which direction would help first? A tracker could supply a heart rate trace for the Session, or DYELry could share a completed Session with the tracker's workout history.
- Can a local exchange work across devices, and what is the smallest set of permissions and measurements it would need?
- How should a Session be matched when the watch starts a few minutes early? What happens if someone imports it twice or corrects it later?
- How would someone preview what will be shared, disconnect a tracker and keep logging offline?

Choose a concrete use case before choosing a device, platform or data format. This idea stands on its own regardless of whether DYELry adds points or levels. [Original request in issue #6](https://github.com/IgorKennyPavlov/dyelry/issues/6).
