# 03: German instructions

Spec: `../spec.md` · ADR: `docs/adr/0001-english-canonical-names-german-display-layer.md`

**What to build:** With the Menu Language set to German, the recipe detail view shows the preparation instructions in German. Each recipe stores its German instructions next to the English ones. Key verbs are written in uppercase in German too (e.g. SHAKEN, RÜHREN, ABSEIHEN) and stay highlighted exactly as in English. This ticket includes the first German draft of the instructions for all active recipes. The display module returns the instructions for the chosen Menu Language.

**Blocked by:** 02 (German recipe lines)

**Status:** done

- [x] Every active recipe has German instructions (first draft), keyword verbs in uppercase
- [x] Recipe detail view shows the instructions in the current Menu Language, with keyword highlighting working in both
- [x] Display module returns the instructions per Menu Language; tests cover both languages
- [x] Completeness test: every active recipe has German instructions; archived recipes are exempt
- [x] All existing tests pass unchanged
- [ ] Verified by hand in the browser in both Menu Languages — open: checked only by a server-side render test (no browser tools); operator checks in the browser
