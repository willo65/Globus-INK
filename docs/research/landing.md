# Phase 10 · Where would we land if we braked now?

**МП** shows an estimate based on the current orbit, a preset angle and an assumed descent interval. The orbit continues to advance while the motor runs and after it reaches the stop. Select **З** to bring the reticle back to the live ground track.

## Evidence and interpretation

| Source | What it establishes |
| --- | --- |
| [Tiapchenko, Sirius, p. 31](https://cosmoworld.ru/spaceencyclopedia/publications/soyuz7.pdf#page=31) | The globe advances through the angle from braking to landing and rotates about the polar axis for the time spent descending. The same page explains why the tracking drive includes nodal precession. |
| [Tiapchenko, Neptun, pp. 21–22](https://cosmoworld.ru/spaceencyclopedia/publications/neptun_1.pdf#page=22) | The ИНК-2С shows a potential landing point for braking at the present instant. The orbital angle is adjustable. |
| [Shirriff, electronics](https://www.righto.com/2023/03/reverse-engineering-electronics-in.html) | A reversible motor runs between a movable landing switch and a fixed home switch. The landing switch also enables the lamp. |
| [Shirriff, gearing, note 14](https://www.righto.com/2023/03/reverse-engineering-globus-ink-soviet.html) | The author suggests that the separate differential could accommodate Earth rotation during descent. The exact ratio remains unknown. |

The faceplate retains its original angle control. The simulator supplies a separate time input in Settings. The default 120° and 40 minutes are illustrative. An angle alone does not specify the descent duration. The controls allow 1–180° and 0–99 minutes with 0–59 seconds for experiments. At zero time the angle acts alone, as it did in Phase 9.

## Two rotations

Let U be the live orbital angle including manual alignment, A the east-positive ascending-node longitude, B the selected landing angle, x the current motor travel in degrees and t the selected interval in seconds.

- The orbital shaft shows U + x.
- The polar shaft shows A − (360° × t / 86164.09054) × x / B.
- The preview in Settings evaluates both expressions at x = B using the same instant as the current-position row.

The negative sign accounts for eastward Earth rotation beneath the trajectory. We use the [mean sidereal day](https://ssd.jpl.nasa.gov/astro_par.html) for Earth spin alone during the assumed descent. The normal 84,952-second tracking drive continues to include precession. Extending that rate into the hypothetical descent would give 13.28° instead of 13.09° in the example. Neither value has been measured on the gearing.

The linear coupling during travel, 30° per real second motor rate and hold on power loss are exhibit assumptions. The globe, graticule, stations and coordinate strips use the same transformed view. The shadow wheels see orbital travel only. The revolution register, clock and replay history follow the unshifted drive. Intermediate positions show mechanical travel. Read the estimate after the lamp lights.

## A reproducible comparison

Open **Settings** with the motor home and select **Load TMA-16M example**. This aligns the two shafts, sets the angle and descent interval, and selects 1×. It preserves the clock, period and revolution register. The example illustrates the geometry using a later flight plan. It makes no claim about which instrument flew on that mission.

The [planned timeline](https://www.russianspaceweb.com/iss_soyuz_tma16m.html) uses degrees and arcminutes. Braking at 02:59:07 Moscow time over 48°18′ S, 318°06′ E and planned touchdown at 03:51:20 at 47°21′ N, 69°34′ E give a 3,133-second interval. Use the planned times consistently. The actual touchdown time differs.

1. The next latitude in the plan is farther north, so take the ascending solution for U. At 51°46′ inclination, the starting latitude gives U ≈ 288.10°. Set longitude to 318.10° E.
2. Rotate the planned endpoint east by 13.0899° to express it in the initial inertial frame. The spherical central angle between that point and the starting point is about 143.59°. Set the whole-degree stop to 144°.
3. Compare the paused fixes below. Setting both time fields to zero removes only the westward shift. Load the example again to restore the correction.

| Paused indication | Latitude | Longitude east |
| --- | ---: | ---: |
| Current position | 48.30° S | 318.10° |
| Angle only | 48.37° N | 82.70° |
| With 52 min 13 s of Earth rotation | 48.37° N | 69.61° |
| Planned endpoint | 47.35° N | 69.57° |

The estimate lies about 114 km from the planned point on a sphere of radius 6,371 km. The angle was fitted using that very endpoint. The separation cannot validate flight accuracy. This model omits atmospheric guidance, crossrange, winds and parachute drift.

4. Select **Landing**. The motor takes 4.8 seconds to reach the stop, so the live estimate moves beyond the paused reading. Select **Earth** to reverse and observe that elapsed time and the counter continue uninterrupted.

## Verification

Run `node landing.test.mjs` and `node controls.test.mjs`. The first compares the geographic readout and center of the rendered texture against an independent Cartesian rotation over 768 combinations. It checks mid-travel reversal, 100 returns, counter isolation and shadow motion. The second exercises the actual controls with a simulated clock, including a power interruption halfway through the worked example. The original orbit, station and sound suites also cover the landing drive.
