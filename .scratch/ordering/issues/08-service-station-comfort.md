# 08: Sound, screen wake lock and Language Switch at the Service Station

Spec: `../spec.md`

**What to build:** The Service Station plays a short sound whenever an order appears that it hasn't seen before (not on first load), keeps the screen on while it is visible, and has its own DE | EN Language Switch that defaults to English and is remembered on the device, separately from the Bar Menu's Menu Language. All Barkeeper View texts exist in both languages.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Sound on new orders only, never on the first load; unlocked by the PIN entry or another user interaction
- [ ] Screen wake lock requested while the page is visible and re-requested after returning to the tab; silently skipped where unsupported
- [ ] Language Switch on the Service Station, default English, stored separately from the Bar Menu's choice
- [ ] All Barkeeper View texts in both languages, covered by a completeness test
- [ ] Verified by hand: sound plays on a new order from a second device; screen stays on
