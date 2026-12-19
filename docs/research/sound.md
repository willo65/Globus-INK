# Phase 9 · Listening to the ИНК-2С

The emulator starts silent. Choose **Sound** or press **M** to enable Web Audio. The volume slider in **Settings** starts at 60%. Press **M** again to mute, including in the instrument-only view.

## What the evidence supports

The crew manual ([C1, p. 36](sources.md)) gives the 1 Hz drive cadence. [Shirriff’s electronics teardown](https://www.righto.com/2023/03/reverse-engineering-electronics-in.html) describes the two ratchet solenoids, the 100 ms pulse, the reversible landing motor and the two switches that stop its travel. See the drive solenoids and landing location sections of K2.

The emulator generates all six sounds locally in [mechanics.mjs](../../dist/mechanics.mjs). We have no calibrated audio from a flight unit. The case resonances, relative levels, slight separation of the two pawls, gear pitch, softer hand controls and lower pitch on return are design choices. The motor follows the [demonstration travel time](validation.md).

## Listening check

1. Run at 1×. Listen for a pull and a lighter release about a tenth of a second later. At 10×, 60× and 120×, the emulator plays one representative cycle per real second. A delayed frame skips missed clicks.
2. Select **МП**. The selector clicks, the motor spins up, and the landing stop clicks as the lamp lights. The motor should stay quiet at the stop while the clock continues.
3. Select **З**. The lamp goes out. Listen for the return run and a single click at home. Try reversing halfway through travel. There should be no stop click at the reversal.
4. Pause or hide the tab during travel. The motor should stop until travel resumes. With **ОТКЛ.** selected, the drive stays quiet and unlocked hand controls can still be heard.

Run `node sound.test.mjs` from the repository root. It checks waveform energy and timing, then exercises the real control handlers with a simulated browser clock and audio device. A listening check on speakers or headphones is still needed to judge the mix.
