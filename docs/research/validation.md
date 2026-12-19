# INK-2S validation · Phase 7

[Research index](README.md) · [Source IDs and editions](sources.md) · [Approved panel](https://github.com/willo65/Globus-INK/tree/37567df8901aa78a08039fd6652d735937bc6b47)

The approved v0.6.0 panel is preserved on the branch `baseline/v0.6.0` at `37567df8901aa78a08039fd6652d735937bc6b47`. Use that commit for comparisons. The plate, enamel, controls, typography assets, atlas and CSS are unchanged. Two moving indications needed correction.

## 1. Which way should the globe turn?

The old model gave the right coordinates at the crosshair even when the entire sphere was rolled a quarter turn. [K3, The globe](https://www.righto.com/2023/03/reverse-engineering-globus-ink-soviet.html) shows a horizontal axle. That fixes the axis but still allows two directions. Three observations resolve the sign.

| Evidence | What to look for |
| --- | --- |
| [K2 film, about 00:15–00:22](https://www.youtube.com/watch?v=vCogLM-R8FU&t=15s) | The latitude window changes from yellow to blue as the equator climbs toward the right around 00:16. It changes back as the seam slopes down to the right near 00:21. The red-outlined land moves down through the window. |
| [K3 time-lapse, first five seconds](https://www.youtube.com/watch?v=nDHtJy9cpC0) | The red boundary passes down, the seam slopes down to the right around 00:02 and rises to the right around 00:04. |
| [K3 annotated face](https://static.righto.com/images/globus-gearing/globus-labeled.jpg) | Near the equator at roughly 100° E, India is above and left of the reticle and Australia below and right. The seam rises to the right. |

Comparisons used one-second video preview frames. They establish direction qualitatively. Neither clip supplies a calibrated clock for the motor. The landmark test uses representative interior points and checks quadrants, allowing for the camera angle.

For the [orbit basis](kinematics.md), write the inverse rotation result as (sight, along-track, orbit normal). Panel coordinates are **(sight, −orbit normal, along-track)** with screen up positive. A fixed landmark at the reticle therefore drops when the orbital shaft alone advances. Daily rotation adds a smaller sideways component. The same basis drives the atlas, grid and equator seam. At an equator crossing the seam angle is ±38°14′ to horizontal for this inclination. At the latitude extrema, the equator curves away from the center.

## 2. Reading the shadow window

The [K3 close-up](https://static.righto.com/images/globus-gearing/light-dark.jpg) gives five red marks. From left to right they read **20, 15, 10, 5, 0**. The 20 and 0 marks fall roughly 19% and 79% across the visible opening. In this photograph the transition is near 5 and the current color at 0 is ivory. As time runs down the boundary must move right. The earlier display mirrored both the scale and its motion.

The [underside view](https://static.righto.com/images/globus-gearing/light-shadow-dials.jpg) shows 35% shadow, blue 20 and 30 on black and a fresh zero on ivory. S1 p. 32 describes separate graduations on two rims. Their visible numbers depend on overlap. The model projects the visible arcs from both wheels, with the hidden continuation of the inner scale inferred. The precise projection and fixed 92-minute calibration remain estimates. A 2% interval lasts 1.84 minutes at 92 minutes per orbit. Only the actual drive setting changes the interval.

At reset, entry is 12.5% and duration is 35%. At 00:01:30 the leading edge should be at 10, at 00:06:30 at 5, and at 00:11:30 at zero. At 00:38:42 the trailing edge reaches 5 and at 00:43:42 it reaches zero. These are demonstration settings. The crew sets the wheels manually.

## Other evidence and limits

| Indication | Basis and test | Remaining assumption |
| --- | --- | --- |
| Current fix | C1 p. 36 and N1 p. 22. Latitude and longitude share the globe position. S1 pp. 31–32 gives 1 Hz, 51°46′, 84,952 s daily and 86.85–96.85 minutes in hundredths. Check nine points and both rate limits. | Ideal circular geometry. Daily gearing and inclination are a family profile. A time-lapse cannot verify long-term drift. |
| Revolution drums | K3 places the register at differential 3, before manual correction at 4 and landing at 5. N1 describes four digits and ±0.1 revolution accuracy. Set a nonzero reading, turn both shafts, then move the landing stop. Only normal travel accumulates. | Rollover after 999.9, drum carry animation and ideal cam motion. |
| Landing and return | K2 traces the reversible motor, adjustable and fixed switches and lamp circuit. K3 places the shadow drive downstream of the landing offset. The lamp comes on at the selected stop. Returning catches up with the running orbit. | 120° default, 1–180° limits, 30° per wall second, uninterrupted tracking, lockouts and interruption behavior are exhibit choices. C1 p. 41 describes an external lamp test outside this panel. |
| Descent rotation | S1 p. 31 describes a second displacement for Earth rotation during descent. K3 note 14 proposes a possible mechanism but gives no ratio. | Only normal daily motion is applied. A calibrated pair of stop angle and daily-shaft displacement is needed. Do not derive descent time from the circular orbit period. **МП is a mechanical demonstration.** |
| Off and alignment | C1 p. 36 deenergizes the indicator. S1 p. 31 specifies Off, manual alignment, timed restart. K2 finds wiring ambiguity on a bench unit. Test an unpowered alignment and restart, then interrupt a motor excursion. | Both drives hold and the lamp goes dark. Knobs work at home. A held excursion must return home before realignment. The drill uses the operator’s cue in place of a ground time signal. |
| Exhibit controls | Pause, accelerated playback, rewind, zoom, labels and the sample drill are browser aids. | These do not represent additional spacecraft switches. The [panel](../../tools/INSTRUMENT.md) and [atlas](../../tools/ATLAS.md) have separate art notes. |

## Reproduce the checks

From the repository root with a recent Node.js and Git checkout containing the baseline, run

```sh
node test.mjs
node controls.test.mjs
git diff --exit-code 37567df8901aa78a08039fd6652d735937bc6b47 -- dist/chassis.webp dist/selectors.webp dist/atlas.webp dist/style.css
```

Reset to Greenwich, scrub halfway around the orbit and compare the two seam slopes. Check the five red marks beneath the globe. Select МП, watch the lamp at the stop, and return to З. The tests exercise the same display callbacks with a synthetic clock. Passing them establishes consistency with these observations and assumptions. It cannot certify the instrument’s historical location error or a touchdown prediction.
