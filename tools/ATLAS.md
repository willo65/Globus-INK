# INK-2S globe artwork

The browser loads a single locally bundled equirectangular plate. The original
cartography is an interpretation of the instrument family. It does not identify
a particular flight, map edition or year. All coordinates are spherical with
east-positive longitude. The left edge is 180° W and the top is 90° N.

## Evidence and choices

- [Ken Shirriff’s specimen, front view and globe detail](https://www.righto.com/2023/01/inside-globus-ink-mechanical-navigation.html) guided the palette, ink weights, relative hierarchy of Cyrillic labels and red Soviet frontier. No photograph, scan or original map pixels are included. The [nine Soviet station stickers](../docs/research/stations.md) are separate from the atlas. The browser projects them onto the map at runtime. US tracking labels, routes and other political markings remain outside this edition.
- [Tiapchenko, Sirius, section 5, pp. 32–33](https://cosmoworld.ru/spaceencyclopedia/publications/soyuz7.pdf#page=32) informed the 10° parallels, 15° meridians, longitude ticks along 20° N and 1,000 and 3,000 m terrain bands. The extra lowland tint below 230 m is artistic. City selection, lettering and symbol sizes are interpretive. The label list uses selected older Russian forms including Ленинград and Свердловск.
- Made with [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public domain vector data. The build rasterizes 1:50m land, lakes, glaciated areas and selected rivers. The Natural Earth 1:10m historic lake layer supplies a late-1950s Aral Sea in place of its modern parts. The red line uses shared land edges between the aggregate of the fifteen former Soviet republics and their neighbors in the modern 1:50m countries layer. This is a geographic approximation and omits other historical boundaries. The projection uses generalized ice and terrain near the poles.
- National Geophysical Data Center, 1993. [5-minute Gridded Global Relief Data (ETOPO5)](https://doi.org/10.7289/V5D798BF). National Geophysical Data Center, NOAA. Accessed 16 December 2026. This public NOAA relief dataset is used for generalized elevation tints only. Big-endian heights are shifted from Greenwich to the antimeridian, smoothed and classified in metres. This derivative is unsuitable for navigation.
- Type is rasterized using DejaVu Sans Condensed. No font files are distributed.

## Rebuild

Run from the repository root on Debian with Python 3.12, NumPy 2.3.5,
Pillow 13.0.0, pyshp 3.2.0 and the fonts-dejavu-extra package installed.

    python tools/atlas.py /tmp/globus-atlas
    node test.mjs
    node controls.test.mjs
    node stations.test.mjs

The script contains source URLs, SHA-256 pins, rendering steps and geographic
checks. Review future upstream revisions before updating a pin. The input
cache stays outside the web root. Only dist/ is needed for the browser.
The grid remains available if texture decoding fails. The map uses WebGL 2
where available with a software projection fallback.

## Alignment checks

At reset the sightline is in the Gulf of Guinea. With the drive paused and
its orbital angle set to 90°, the sightline should reach 51°46′ N, 90° E.
Daily correction changes the meridian. Landing travel changes the displayed
orbital phase. The map, plain grid and coordinate dials all use this corrected
attitude. The orientation is mathematically checked and still needs comparison
against a timed recording of the specimen.
