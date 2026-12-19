# Project GLOBUS — Globus INK

A historically faithful, interactive web emulation of the Soviet electromechanical spacecraft navigation instrument.

Founded December 15, 2026.

## Mission

Preserve the appearance, operating principles and user experience of the Globus INK for future generations. Make an ingenious piece of spaceflight engineering accessible to anyone with a web browser.

Intended home: https://oconnelltx.com/globus/

This is an independent educational project, not an operational navigation system or an official NASA or Roscosmos product.

## Design principles

- Historical fidelity first. Select a specific documented instrument variant before reproducing the panel, Cyrillic markings, controls, globe and counters.
- Functional authenticity: reconstruct original mathematical behavior and control semantics from documented evidence; label approximations and unknowns.
- Digital preservation: publish source attribution, technical explanations and reproducible tests.
- Browser-first, responsive, accessible and inexpensive to host. Prefer static hosting, no accounts and no required backend.
- Preserve the original face; provide optional English explanations outside the instrument.
- Allow at most one tasteful advertisement outside the instrument. Do not compromise the experience or introduce advertising until the emulator itself works.

## Proposed operating modes

1. Historical emulation: original instrument behavior and manual initialization, with orbital progression and landing prediction where supported by evidence.
2. Demonstration: pause, reset and accelerated simulation time, with explanatory overlays.
3. Optional live ISS mode: current orbital data and a separately validated propagator, clearly distinguished from historical emulation. Display epoch and data freshness; do not imply the original instrument could operate this way.

## Engineering approach (provisional)

Separate simulation state and mathematics from rendering, input handling and optional modern data adapters. Use a deterministic simulation clock, unit-tested coordinate transformations and explicit units. Evaluate WebGL/Three.js or an equivalent rendering approach for a textured 3D globe and an interactive panel. Use original or appropriately licensed assets; do not copy reference photography or cartography without permission. Keep data provenance and assumptions in the repository.

## Roadmap

- [x] Document the instrument variants, panel geometry, markings and controls in the research notebook.
- [x] Select a reference variant and establish a traceable control/behavior specification.
- [x] Prototype orbital motion, Earth rotation, initialization and ground position computation with independent checks.
- [x] Build the physical-looking panel and rotating globe, and connect functional controls and counters.
- [x] Model the documented two-axis landing display and identify the assumed coupling and timing.
- [ ] Add optional tutorial, time acceleration and live ISS mode.
- [ ] Test desktop/mobile usability, performance, accessibility and deterministic simulation.
- [ ] Publish to oconnelltx.com with historical notes, credits and a single unobtrusive ad placement if appropriate.

## Research starting points

- Ken Shirriff's engineering articles on the Globus INK: https://www.righto.com/ — locate the original articles, verify their scope and trace cited documentation.
- Locate period technical manuals, museum photographs and documented instrument specimens.
- Establish the rights and attribution requirements for all visual assets and data before publication.

## Status

The private Soyuz ИНК-2С prototype runs directly from `dist/`. Serve that directory over HTTP. Run `node test.mjs`, `node controls.test.mjs`, `node stations.test.mjs`, `node sound.test.mjs` and `node landing.test.mjs` from the repository root.

[Phase 10](docs/research/landing.md) adds Earth rotation during descent. Open **Settings** and select **Load TMA-16M example** to compare the current position with the estimated landing point. The example uses a fitted angle from a later flight plan. The physical gearing remains unverified.

[Phase 9](docs/research/sound.md) adds synthesized mechanism sounds. Choose **Sound** or press **M**, then select **МП** for landing and **З** to return. Adjust volume in **Settings**.

[Phase 8](docs/research/stations.md) reconstructs nine Soviet tracking markers. Select **Stations** beneath the panel or tap a numbered sticker on the enlarged globe to inspect it.

[Phase 7 validation](docs/research/validation.md) covers the horizontal globe shaft, shadow countdown, counter, landing stops and power-off alignment. See the [research notebook](docs/research/README.md) for the evidence register. Production hosting and live tracking are pending.
