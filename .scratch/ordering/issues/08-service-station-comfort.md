# 08: Sound, screen wake lock and Language Switch at the Service Station

Spec: `../spec.md`

**What to build:** The Service Station plays a short sound whenever an order appears that it hasn't seen before (not on first load), keeps the screen on while it is visible, and has its own DE | EN Language Switch that defaults to English and is remembered on the device, separately from the Bar Menu's Menu Language. All Barkeeper View texts exist in both languages.

**Blocked by:** 02

**Status:** done

- [x] Sound on new orders only, never on the first load; unlocked by the PIN entry or another user interaction
- [x] Screen wake lock requested while the page is visible and re-requested after returning to the tab; silently skipped where unsupported
- [x] Language Switch on the Service Station, default English, stored separately from the Bar Menu's choice
- [x] All Barkeeper View texts in both languages, covered by a completeness test
- [x] Verified in headless Chrome: no tone on first load, two tones on a new order; DE/EN switch persists across reloads
- [ ] Operator: hear the sound on the laptop/tablet and check the screen stays on

## Comments

- The sound is generated with Web Audio (two short tones), no audio file. Any click or key press on the page unlocks it.
- Wake lock is skipped silently where the browser lacks it.
