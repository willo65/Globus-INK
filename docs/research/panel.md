# Faceplate and operating sequence

[Research index](README.md) · [Source register](sources.md)

Use the numbers in [S1, Fig. 5.1 and list, pp. 29–30](https://cosmoworld.ru/spaceencyclopedia/publications/soyuz7.pdf#page=29) as inspection IDs. They refer to the early drawing. These English descriptions are functional names. Confirm the inscription and location on K1/K3 before drawing a production panel.

| ID | Feature | Observable contract for a prototype | Cross-check |
| --- | --- | --- | --- |
| 1 | Globe window | Keep the reticle stationary. Rotate terrain under its center. | C1, K1 |
| 2 | Longitude scale | White, 0–360°, 2° marks. Use the same position as the reticle. | N1, K3 |
| 3 | Mode selector | Left МП selects landing, center З tracks Earth, right Откл powers down. | C1, K2 |
| 4 | Period readout | Show decimal minutes. A value of 91.50 is 91 min 30 s. | S1, K3 |
| 5 | Period place selector | Select units, tenths or hundredths without changing period. | K3 |
| 6 | Period adjuster | Turn the central control to change the selected place. End-stop and carry feel need measurement. | K3 |
| 7 | Revolution register | Four digits to tenths, capacity 999.9 in S1. Rollover behavior unresolved. | N1 |
| 8 | Revolution adjustment | Allow initialization/reset. K3 places the counter upstream of the orbit knob. See [validation](validation.md). | S1 |
| 9 | Landing-angle setting | Adjust the motor's destination stop. Bounds and travel time need a measured example. | K2 |
| 10 | Landing-angle indication | Display the setting independently of mode. It is an angle, not a duration. | S1, K2 |
| 11 | Orbital position knob | Move along the inclined path. One latitude can be reached going north or south. | K3 |
| 12 | Daily rotation knob | Shift longitude at fixed orbital phase. Preserve latitude. | K3 |
| 13 | Shadow timing knob | Move the next light/dark boundary relative to the fixed scale. | S1, K3 |
| 14 | Light/shadow display | Distinguish the rotating percentage scale from the fixed minute scale. | S1, N1, K3 note 9 |
| 15 | Shadow duration knob | Change relative disc alignment. Dark fraction ranges from zero to half an orbit. | K3 |
| 16 | Latitude scale | 2° divisions, blue north and yellow south. Verify lettering on both halves. | N1 |
| 17 | Место посадки lamp | In normal use light it at the landing stop. Allow an independent test signal in a future console. | K2, C1 pp. 36, 41 |

## A visitor's first minute

Start switched off. Give the visitor a fictitious ground instruction with period, crossing direction, longitude and start time. They dial the period, align the equator on the ascending pass, then use the daily knob to put the desired meridian under the reticle. At the cue, select З. Accelerate through a complete revolution and ask why the starting meridian has moved. This adapts the ground correction procedure on S1 p. 31. It is an educational exercise, not a transcript of a flight.

## Mechanical behavior that changes the interface

**Normal motion.** K2 reports separate pulse-driven ratchets. K3 traces the adjustable orbital drive through three followers on a spiral cam. The followers reset without reversing the output. Changing the period should alter future speed without jumping the current position. For a cutaway, show the latitude cam and variable longitude rate. A simple continuously turning longitude pointer would give the wrong impression.

**Landing.** Model an offset with two stops. On МП the motor advances to the selected stop. On З it reverses to the fixed origin. Keep normal time advancing during the excursion. K2's circuit indicates that ordinary landing illumination depends on arrival. C1 p. 41 describes a panel test that illuminates landing indicators, supporting the idea of a second lamp path. It does not prove the bench unit's exact pin assignment. Leave mid-travel power loss and retargeting unclaimed.

**Shadow.** K3's time-lapse resolves K1's tentative drive interpretation. Two repeated sectors yield a cycle per orbit from half a physical wheel turn. S1 gives 2% graduations and a 0–20 minute setting. N1 describes at least 20 minutes of warning. Do not convert these into an unlimited digital countdown. Eclipse settings come from the operator.

## Visual survey before final art

Use a straight-on specimen photo. Record image ID, view, reference date, panel edges, reticle center, rim ellipse, shaft centers, window bounds and occlusions. Rectify perspective before normalizing to panel width and height. Treat dome glare and the reticle as layers separate from the sphere.

S1 pp. 32–33 gives a 1:100,000,000 map, implying about 127 mm globe diameter using a 12,742 km Earth. This agrees with B1's approximate five inches. The catalogue's roughly 7 by 11 inch case is a scale check only. S1 gives 10° parallels and 15° meridians, a finer latitude-circle scale at 20° N, terrain bands at 1,000 and 3,000 m and numbered 4 mm station circles. K1's border colors differ in places. Keep graticule, historical boundaries, terrain, place names and mission stickers separately editable. Use an original grid until asset rights are established.
