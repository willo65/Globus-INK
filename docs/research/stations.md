# Nine stickers on the Soyuz globe

[Research notebook](README.md) · [Panel evidence](sources.md) · [Station data and artwork](../../dist/stations.mjs)

The photographed instrument carries seven numbered land markers and two more over water. The emulator reconstructs that Soviet network for the Apollo–Soyuz period. Each location comes from a mission table. The correspondence between a printed number and a name is a geographic inference. These numbers identify stickers on this globe and should not be used as Soviet NIP facility numbers.

## Reading the photographs

[Ken Shirriff’s Asia photograph](https://static.righto.com/images/globus-overview/map.jpg) shows 1–7. The thin stroke on the Kamchatka disc is easiest to see in the full image. His [North America photograph](https://static.righto.com/images/globus-overview/north-america.jpg) shows 8 east of Nova Scotia and 9 by Honduras. The latter is visible even though the [accompanying text](https://www.righto.com/2023/01/inside-globus-ink-mechanical-navigation.html) counts only through 8. The nearby pale dots and rectangular Latin abbreviations belong to a separate US network, outside this reconstruction. Association with the mission is plausible. The photographs do not establish flight provenance.

| Sticker | Reconstructed station or ship | Code | Latitude | Longitude | Geographic clue |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | Petropavlovsk-Kamchatsky | ППК | 53.0° N | 158.7° E | Kamchatka |
| 2 | Tbilisi | ТБЛ | 41.6° N | 45.2° E | Between the Black and Caspian seas |
| 3 | Kolpashevo | КЛП | 58.2° N | 82.9° E | North of Novosibirsk |
| 4 | Ulan-Ude | УЛД | 51.8° N | 107.6° E | East of Lake Baikal |
| 5 | Ussuriysk | УСК | 43.9° N | 131.6° E | Near Vladivostok |
| 6 | Yevpatoria | ЕВТ | 45.2° N | 33.4° E | Crimea |
| 7 | Dzhusaly | ДЖС | 45.7° N | 63.5° E | East of the Aral Sea |
| 8 | Kosmonavt Yuri Gagarin | КЮГ | 44.6° N | 59.6° W | Atlantic, off Nova Scotia |
| 9 | Akademik Sergei Korolev | АСК | 16.4° N | 87.3° W | Caribbean, off Honduras |

## What the records establish

- [I. K. Bazhinov and V. D. Yastrebov, 1978, table 1](https://djvu.online/file/ad8PPrIRI2TF3) supplies mission positions and Cyrillic abbreviations for all nine entries. Search for Джусалы in the text. Coordinates retain the table’s precision. The two ships are shown at their assigned locations, with no simulated drift.
- [Joint mission press material, Soviet flight control](https://www.ibiblio.org/apollo/Documents/ASTP2.pdf#page=164) lists the same seven land stations and Atlantic research ships. The [final flight plan, JSC-09137, p. xvi](https://www.ibiblio.org/apollo/Documents/56028570-Apollo-Soyuz-July-15-Launch-Final-Flight-Plan.pdf#page=18) locates SP1 off Nova Scotia and SP2 off Honduras. The flight plan by itself does not identify the hulls.
- [NASA SP-4233, Apollo–Soyuz network account](https://www.nasa.gov/wp-content/uploads/2023/03/sp-4233.pdf#page=236) places Korolev near Canada and Gagarin near Chile. This conflicts with the Soviet table. We follow the table because it ties each ship to a coordinate pair and both positions agree with independent flight-plan regions and both photographed discs.
- [Yu. Tiapchenko, Sirius, pp. 31–32](https://cosmoworld.ru/spaceencyclopedia/publications/soyuz7.pdf#page=31) recalls early launch-site application of white station circles and gives a 4 mm diameter with black numerals for the VHF markings. This family specification guides the artwork. Digit strokes, tilt and paper tone are interpretive. No published photograph is bundled.

## How to check it

Select **Stations** and then **7**. On the north-up map, 3 should appear above and right, 2 and 6 to the left. Select 8 and 9 to check the two western longitudes. Close the viewer, reset to 92 minutes and move the timeline to 90°. Tap the enlarged globe’s 3 to inspect Kolpashevo. Closing should restore the paused 51.77° N, 84.15° E fix.

The discs project onto the same rotating sphere as the atlas, beneath the reticle. Each paper disc approximates a small tangent plane. A 4 mm disc on a 127 mm globe spans about 400 km at map scale. Its edge is not a radio horizon. No AOS, LOS or live communications status is inferred. The independent viewer can center stations north of the orbit’s maximum latitude without altering either drive.

Run `node stations.test.mjs` with the two existing suites. The tests compare the directory to table 1, check the hemisphere and tangent projection, and recover marker coordinates from the atlas through several orbits and motor offsets.
