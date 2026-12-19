# Phase 11 · Two Soyuz exercises

Choose **Missions**. Loading either exercise replaces the current setup, clears the replay history and returns the landing motor home. The instrument opens paused in Earth mode at 10×. The clock shows time from the exercise start. **Play** runs the existing one-second drive. **Reload at** rebuilds the same setup and advances it to the listed time, discarding intervening adjustments. **Restart exercise** returns to the start. Dismissing the note leaves the instrument alone.

| Exercise | Starting fix | Checkpoint | Expected reading |
| --- | --- | --- | --- |
| Soyuz 16 | 39.20° N, 50.40° E | +03:00 | 45.70° N, 63.50° E |
| Soyuz 19 | 40.00° N, 340.00° E | +03:30 | 47.20° N, 356.04° E |

## Soyuz 16 · 2 December 1974

[NASA, Astronautics and Aeronautics, 1974, p. 207](https://www.nasa.gov/wp-content/uploads/2023/04/1974.pdf#page=215) describes Filipchenko and Rukavishnikov's Apollo–Soyuz rehearsal, the initial 89.3-minute period, the joint tracking exercise beginning the next day and a subsequent orbit correction to 88.9 minutes. We use the first value. The instrument's two decimal places exceed the precision of the reported period. The actual initial orbit was elliptical and the simulator uses a circle.

This tracking exercise places [Dzhusaly, sticker 7](stations.md), under the crosshair after 180 seconds. That choice of location and time is illustrative. We have no record of such a pass during this flight. The globe uses the reconstruction of the later Apollo–Soyuz network. Try returning the timeline to zero, reducing the period to 88.90 minutes and observing how the crossing changes.

## Soyuz 19 · 17 July 1975

The [Soviet mission transcript hosted by NASA](https://www.nasa.gov/wp-content/uploads/static/history/astp/documents/astp%20ussr5.pdf) contains three useful observations.

- SR66/2 describes the planned European approach on the 36th orbit. The pre-contact forecast differs from the later briefing.
- SR69/2–3 gives a hand-estimated initial fix of 40° N, 20° W. The speaker describes roughly three and a half minutes between contact and rigid coupling. We adopt that interval for the checkpoint. The speaker also mentions 150 seconds in a later calculation, so this is intentionally approximate.
- SR75/2 gives a period of 88.91 minutes in a later exchange with the crew. We carry that period back to contact as a reconstruction. The direction toward Europe selects the northbound solution.

The longitude strip uses east-positive degrees, so 20° W appears as 340° E. The checkpoint is the simulator's extrapolation from this rough fix. It has no independent claim to the actual hard-dock position. The initial 35.0 on the drums denotes 35 completed revolutions for the exercise. We have no photograph of the actual setting.

## Reconstruction and checks

Both exercises use the [existing shaft equations](kinematics.md). The inverse sine of the ratio of the sines of latitude and inclination gives the northbound phase. Subtract its longitude contribution from the reference longitude to recover the daily shaft angle. For the future Dzhusaly crossing, unwind the orbital and daily shafts by three minutes at their respective rates. Store the result as the initial alignment with drive travel zero. This preserves timeline scrubbing through the start.

The period, position and revolution counter change with the selected exercise. Both use illustrative shadow entry at 50% and duration 35%, with the standard 120° landing angle and 40-minute descent assumption. No flight-specific shadow or landing settings are inferred. The historical panel artwork and mechanical model stay unchanged.

Run `node scenarios.test.mjs` to check coordinates, the projection of sticker 7, the elapsed clock, modal cancellation, live and direct checkpoint agreement, rewind and interaction with the setup drill. Run the other test files to check the landing, sound, map and control behavior.
