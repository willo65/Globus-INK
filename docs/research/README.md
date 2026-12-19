# Project GLOBUS · research notebook

16 December 2026 · Initial decision brief · [Project mission](../../README.md)

**Choose the Soyuz ИНК-2С (INK-2S) as the first model.** Use the physical instrument examined by Ken Shirriff as the visual reference. The crew manual names the model, Russian engineering accounts describe the controls and calculations, and the teardown shows how the parts interact. We can start a behavioral prototype while we investigate the map's provenance.

## Read in this order

| Question | Working document |
| --- | --- |
| Which version, and how confident are we? | [Variant comparison and unresolved conflicts](variants.md) |
| What will a visitor actually do? | [17 front-panel features and an initialization exercise](panel.md) |
| How do we tell whether it moves correctly? | [Kinematics, conventions and nine checkpoints](kinematics.md) |
| Which stations are on the globe? | [Nine stickers, seven land stations and two ships](stations.md) |
| How does the landing estimate work? | [Two rotations and a worked flight-plan example](landing.md) |
| What would the drive sound like? | [Mechanism sound and listening checks](sound.md) |
| What did the hardware checks change? | [Phase 7 validation and remaining assumptions](validation.md) |
| Where does each claim come from? | [Source register with page and section references](sources.md) |
| How could we publish it? | [Static hosting and deployment choices](hosting.md) |

## Three items to open side by side

1. [Shirriff's annotated mechanism](https://www.righto.com/2023/03/reverse-engineering-globus-ink-soviet.html) for the physical controls and the time-lapse near the end.
2. [Tiapchenko, Sirius, Fig. 5.1](https://cosmoworld.ru/spaceencyclopedia/publications/soyuz7.pdf#page=29) for the numbered features. Follow through p. 33 for limits and map markings.
3. [Crew manual, p. 36](https://planet4589.org/space/articles/pao/CrewManual1999.pdf#page=36) and [Appendix A, Fig. 8](https://planet4589.org/space/articles/pao/CrewManual1999.pdf#page=215) for the operator's view. This is an alternate copy of C1, with matching document ID and pagination.

## What can be demonstrated now?

Select a 92-minute circular orbit. Start at the ascending equator crossing over Greenwich. The visitor should see the crosshair reach the northern limit, return across the equator, pass the southern limit and arrive at the equator again about 23.39° west of the starting meridian. That one movement tests both axes, longitude direction, phase, and consistency between the globe and dials.

The fixture table was cross-checked using a rotated Cartesian vector. The largest discrepancy from the rounded table was below 0.000005°. This is a mathematical consistency check. It does not validate a particular gear train.

## Before calling it a historical replica

- Inspect the front plate at high resolution, transcribe the exact Cyrillic legends, document the data plate and cross-check S1's numbers against the later figure. The text and figure references were located, but no dimensioned tracing has been completed.
- Obtain a timed reference with known period and inclination. Measure normal drift, landing and return travel, the lamp transition and any lag at reversal. Separate assumptions from measured behavior.
- Verify the map edition and the rights to any cartographic input. Use a graticule as the first texture. Keep the Apollo–Soyuz interpretation optional.
- Choose a preview URL and confirm who publishes the parent site before creating a deployment workflow.

The original decision brief predates the emulator. See [project status](../../README.md#status) for the current prototype and tests.
