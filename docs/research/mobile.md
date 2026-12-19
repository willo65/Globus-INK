# Phase 13 · Small screens and keyboard operation

Below 761 CSS pixels the emulator adds full-size mode buttons beneath the readings. They operate the same switch as the Cyrillic legends, including the landing lock during the setup drill. **Zoom panel** enlarges the whole instrument in a horizontal scroll area. Swipe the metal to pan, drag a dial vertically to turn it, or open **Settings** for precise input. Browser pinch zoom remains available.

**Skip panel controls** moves keyboard focus to playback. **F** focuses the instrument and **Escape** restores focus to the view button. **Space** operates the focused native button when applicable. Otherwise it toggles playback. The emulator starts paused when reduced motion is requested. Enabling that preference while running also pauses it. Disabling the preference leaves playback paused.

## Checks

Run `node mobile.test.mjs` alongside the existing Node suites. It exercises the application handlers with a minimal DOM and simulated clock, including mode synchronization, zoom state, reduced motion, focus and slider announcements.

For browser review, check these separately.

- At 320 and 390 CSS pixels, check the full width of the toolbar, station buttons, period controls and landing estimate. The page should scroll vertically. Only the enlarged panel should pan sideways.
- Toggle panel zoom, pan to the rightmost knobs, adjust a dial, then fit the panel again. Check that zoom alone leaves the orbit untouched.
- Run the setup drill with the mobile mode buttons. Verify that Landing unlocks only after correct alignment.
- Navigate by Tab, skip to playback, enter instrument view and use Space on a mode button. Escape should exit instrument view. Check each dialog's name and its focus return with a screen reader.
- Try portrait and landscape with increased browser zoom. Check native scrolling, touch and assistive technology on a physical device before release.

The compact layout preserves the original artwork and physical control positions. Some scaled faceplate targets remain small. The separate mode row, exact fields and zoom view provide alternate ways to operate them.
