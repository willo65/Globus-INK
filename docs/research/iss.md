# Phase 12 · ISS ground track

Choose **ISS tracker** beneath the instrument. The historical drive pauses and stays paused when the viewer closes. The modern viewer uses its own clock, orbital model and north-up camera. It leaves the INK-2S shafts, dials, timeline, sound preference and ground station key alone.

## Try it

1. Scrub through the June 2019 example without connecting to a tracking service. The center mark shows the ground position. The dashed line traces the preceding 15 minutes and the arrow follows the next 15 minutes. Both are model estimates on the exhibit atlas.
2. Choose **Track now** to request the ISS element set once from [Where the ISS at?](https://wheretheiss.at/w/developer). The provider sees the network request. The browser omits credentials and referrer. No account, location, background polling or persistent storage is needed.
3. If the provider is unreachable, the browser blocks cross-origin requests, or your host restricts external connections, paste both lines of a current NORAD 25544 TLE in **Use your own ISS elements**. A name line is optional. Processing stays local. Pasted data needs to come from a trusted source. Checksums detect many copying errors but cannot establish provenance.

## Model and limitations

The browser computes a fresh estimate each second using its UTC clock. The epoch shown below the readout is the element epoch. The two times generally differ. We reject input over 48 hours old or over six hours in the future. Those are exhibit choices. A running estimate freezes and shows a warning at expiry. Closing the viewer stops updates and cancels an outstanding request. Reload with **Track now** after an orbit change or to refresh the data.

[Satellite.js](https://github.com/shashwatak/satellite-js) propagates the two-line elements using SGP4. It converts the TEME position to geodetic coordinates with Greenwich mean sidereal time and a WGS84 ellipsoid. Speed is the magnitude of inertial velocity. The map centers on the geodetic latitude and longitude using the same spherical atlas projection as the station viewer. Ground track samples are spaced 30 seconds apart. The display is an educational estimate. Clock errors, drag, reboosts, stale elements and the simplified projection can all contribute to error. The ISS supplies no direct telemetry to this exhibit.

## Reproduction

The only vendored library is [satellite.js 6.0.1](https://www.npmjs.com/package/satellite.js/v/6.0.1), MIT licensed. The 2019 sample appears in its README. The library loads locally with the viewer. To reproduce the static module, unpack the npm package, retain the function expression in `dist/satellite.min.js` from `(function(){"use strict"` through its matching closing parenthesis, and invoke it in place of the UMD loader. Destructure the four named exports shown in `dist/iss-sgp4.mjs`. Include the package's LICENSE.md notice. No package installation is required to serve the site.

Run `node iss.test.mjs`. Three independent reference points were calculated with the Python [sgp4 2.25](https://pypi.org/project/sgp4/2.25/) implementation using Satrec.twoline2rv with the README elements at 12:13, 12:43 and 13:43 UTC on 5 June 2019. For each TEME vector, subtract gstime from the azimuth and use Bowring's closed-form WGS84 geodetic conversion. The test allows 0.000001° in position and 0.01 m in altitude for differences between numerical conversions. These tolerances compare implementations only. Other tests check the date line, north-up centering, freshness, user opt-in, API errors and closing the viewer. Provider responses in the suite are simulated to keep it deterministic and offline.
