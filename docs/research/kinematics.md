# First experiment · one orbit, one fixed crosshair

[Research index](README.md) · [Evidence register](sources.md)

**Question:** Can one pair of mechanical angles produce a convincing globe orientation and the two coordinate dials? Establish this before investing in the panel. The model below is a mathematical reconstruction for a browser exhibit. The numbers are generated checks, not telemetry.

## Candidate profile

| Parameter | Value for the experiment | Basis |
| --- | --- | --- |
| Inclination i | 51°46′ = 51.766666…° | S1 p. 32. Consistent with K3's rounded 51.8°. Fixed per build. |
| Daily drive D | 23 h 35 min 52 s = 84,952 s | S1 pp. 31–32 explicitly incorporates orbital precession. Use as a provisional effective period. |
| Adjustable period P | 86.85–96.85 min in 0.01 min steps | S1 pp. 31–32 and K3 note 6. Verify physical stops. |
| Drive | 1 pulse/s while tracking | C1 p. 36 and K2. A pulse advances a ratchet. Do not equate pulse width with elapsed time. |
| Demonstration | 92.00 min = 5,520 s | Chosen for exact quarter and eighth orbit tests. No particular mission implied. |

**Evidence boundary.** S1 describes the Sirius family. N1 and C1 support INK-2S operation, but neither independently calibrates this specimen's daily gearing. Do not add a second precession term to D. Substituting 86,400 s would shift this example by about 0.39° per orbit. Measure drift against a long bench recording before claiming an exact match.

## Coordinate convention and derivation

Use a spherical Earth. Positive latitude is north. Longitude increases eastward and is displayed modulo 360°. At the ascending equator crossing, orbital angle u is zero. Let a be the longitude of the orbital plane's ascending node relative to the rotating Earth. Store both angles independently. The following derivation adapts S1 p. 30 and K3 note 12 to remove quadrant ambiguity.

```text
T = P × 60 seconds
u = u0 + 2π × elapsed / T
a = a0 − 2π × elapsed / D
latitude  = asin(clamp(sin(i) × sin(u), −1, 1))
longitude = wrap(a + atan2(cos(i) × sin(u), cos(u)))
wrap(x) = ((x % 2π) + 2π) % 2π
```

Use radians inside trigonometric functions. The minus sign defines east-positive daily drift, consistent with K3's differential 9. A plain arctangent loses half the orbit. For a moving dial, unwrap adjacent angles before interpolation across zero.

**Independent geometry check.** Start with the orbital unit vector (cos u, sin u, 0). Apply a right-handed rotation by i about X, then by a about Z. Convert the resulting Earth-fixed vector with atan2(y,x) and atan2(z,hypot(x,y)). For rendering, the inverse of the complete frame rotation Rz(a) Rx(i) Rz(u) brings that direction under a fixed +X sightline. Apply a constant camera/texture alignment once. Two angles specifying a surface point alone do not determine globe roll. The [Phase 7 comparison](validation.md) fixes the horizontal shaft and the sign of the panel rotation.

## Numerical fixtures

Start at zero longitude, northbound, u0 = a0 = 0. Values rounded to five decimal places. Compare wrapped longitude by shortest angular distance. A 0.00001° tolerance checks arithmetic only.

| Elapsed s | Orbit ° | Latitude ° | East longitude ° |
| ---: | ---: | ---: | ---: |
| 0 | 0 | 0.00000 | 0.00000 |
| 690 | 45 | 33.74035 | 28.82793 |
| 1380 | 90 | 51.76667 | 84.15199 |
| 2070 | 135 | 33.74035 | 139.47605 |
| 2760 | 180 | 0.00000 | 168.30398 |
| 3450 | 225 | -33.74035 | 197.13191 |
| 4140 | 270 | -51.76667 | 252.45598 |
| 4830 | 315 | -33.74035 | 307.78004 |
| 5520 | 360 | 0.00000 | 336.60797 |

At the end of the orbit the equator returns under the crosshair about 23.392° west of the start. That displacement is the first visible acceptance test. A fixed texture rotating around only one axis fails it.

## State and test design

- Count integer drive pulses separately from render frames. Store period as integer hundredths of minutes. One hundredth is 0.6 s. At fixed settings, one large time advance and repeated single pulses must agree.
- On a period change, preserve both accumulated angles, then advance at the new rate. A formula that multiplies all historical elapsed time by the new rate produces an impossible jump.
- Exercise 0°, 90°, 180° and 270° orbital phase, both equator crossings, the zero meridian, and both period limits. Check that changing only a preserves latitude. Pause and resume must not replay paused wall time.
- Distinguish the demonstration pause from the historical OFF switch. Start with frozen drives when off per C1. K2 leaves some power-path ambiguity. Verify before simulating exceptional switch sequences.
- Separate landing offset from the underlying running state. S1 p. 31 describes a shift along the orbit and Earth rotation during descent. K3 note 14 leaves the exact gearing uncertain. Record the landing angle and descent time as distinct quantities. Do not infer a ballistic time law from the orbit period. [Phase 10](landing.md) models the two rotations with an explicit descent interval and a provisional coupling.
- S1 pp. 32–33 quotes spatial errors of 100 km for current position, 150 km for landing and 200 km on return. These are historical bounds in that account, not software tolerances or noise to inject.

## First deliverable after approval

A deterministic, headless clock and coordinate function with the nine fixtures above, plus a simple gridded sphere, fixed crosshair, and diagnostic coordinate readouts. Run a 92-minute orbit in 92 seconds at 60×. No live feed, photo texture or fabricated dial markings required. Compare the output with a second implementation and the direction of motion in K3 before building the bezel.
