# 01: Language Switch and Menu Language (tracer bullet)

Spec: `../spec.md` · ADR: `docs/adr/0001-english-canonical-names-german-display-layer.md`

**What to build:** A guest on the Bar Menu page sees a plain "DE | EN" Language Switch in the main navigation (desktop and mobile). It is not shown on any other page. The initial Menu Language comes from the guest's stored choice; without one, German if the browser prefers German, otherwise English. Switching changes the Menu Language immediately without a reload and is remembered in the browser. As the first visible effect, the Bar Menu's fixed texts switch language: the Cocktail Guide entry button ("Not sure? Let us pick for you") and the filter counter ("x cocktails selected"). Everything else stays English for now.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Language Switch appears in the main navigation only while the Bar Menu page is shown, including the mobile navigation
- [x] Initial Menu Language: stored choice wins; else German for a German browser; else English; with no information, German
- [x] Switching takes effect immediately and persists across visits
- [x] Guide entry button and filter counter are shown in the current Menu Language (German and English texts)
- [x] Selected ingredient filters stay selected when switching
- [x] Tests cover the initial Menu Language decision (stored choice, German browser, non-German browser, no information)
- [x] All existing tests pass unchanged
- [ ] Verified by hand in the browser (desktop and mobile width) — open: checked only by a server-side render test (no browser tools); operator checks in the browser
