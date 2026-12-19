# INK-2S faceplate

This study uses the front view of the collector's instrument in
[Ken Shirriff’s overview](https://www.righto.com/2023/01/inside-globus-ink-mechanical-navigation.html)
and the labeled panel and control descriptions in
[his mechanism analysis](https://www.righto.com/2023/03/reverse-engineering-globus-ink-soviet.html).
The photographs were used for visual inspection. No specimen photograph
or article illustration is distributed. See also the [research index](../docs/research/README.md).

## Model

The original Blender model uses a 1200 × 800 front elevation, including the
mounting tabs. The coordinate space is shared with the CSS controls. The
dimensions are estimates from photographs. Blender renders the enamel,
edge wear, fasteners, knobs, bezel, lettering, and switch positions with
fixed lighting. The browser renders the moving map, equator joint, reticle,
scale strips, counter drums, selector position and indicator lamp.
The maps and panels have separate artwork sources.

The paint loss and scuffs are an interpretation of handling wear. The model
does not reproduce the marks or provenance of a specific flight unit.
Legends are redrawn in condensed lettering. The mounting hardware, switch
angles and period selector detents are approximate. The display lamp and
extra white index marks improve visibility. The globe remains a full circular
projection. The sides of the internal frame are omitted.

The four-digit revolution register advances from orbital drive travel.
The adjustment sets a bias in tenths. The model wraps at 1000 revolutions
and treats manual orbit correction and landing travel as independent of
the register. These are provisional choices. Measured carry timing and
the exact physical couplings remain open. The mechanical shadow wheels
are viewed through a compressed window. The minute scale is calibrated
for the 92-minute demonstration.

## Rebuild the two assets

Run from the project root using Blender 4.3.2, ImageMagick and Liberation
Sans Bold installed at the Debian path used in instrument.py. The geometry
is seeded. Lighting noise and compression can vary by platform.

    SAMPLES=48 blender -b -t 8 -P tools/instrument.py
    convert /tmp/ink-body.png -quality 91 dist/chassis.webp
    SAMPLES=24 SWITCHES=1 TARGET=/tmp/selectors.png blender -b -t 8 -P tools/instrument.py
    convert /tmp/selectors.png -quality 95 dist/selectors.webp
    node test.mjs
    node controls.test.mjs

The top row of the sprite sheet runs from landing through Earth to off.
The bottom row selects whole minutes, tenths, or hundredths. The knob and
selector are separate targets. The browser needs only the static dist/ tree.

## Functional checks

Use the English labels to locate the shafts, then hide them to check the
Cyrillic panel. Use F for an uncluttered view, Escape to leave, and Space
to toggle playback. Select Setup drill and set 91.50 minutes. Move the
outer orbit wheel to 0° and the inner daily knob to 45° E. Select Earth.
The next ascending equator crossing should be at about 21.74° E.

Use a nonzero counter setting and select landing. The lamp should illuminate
only at the stop. The counter should continue at its tracking rate. Select
Earth and check the return to the live ground track. The motor timing and
angle limits are demonstration values, with no descent correction.
