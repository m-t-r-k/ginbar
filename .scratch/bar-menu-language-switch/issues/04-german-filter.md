# 04: German ingredient filter

Spec: `../spec.md` · ADR: `docs/adr/0001-english-canonical-names-german-display-layer.md`

**What to build:** With the Menu Language set to German, the Bar Menu's ingredient filter shows its group headings in German (e.g. "Spirituosen", "Liköre & Wein", "Sirupe & Säfte", "Sonstiges") and every ingredient chip by its German Name, sorted alphabetically by German Name. Chips keep the canonical filter label as their identity, so selections survive a language switch and the filtered recipes are identical in both Menu Languages. In English, the filter looks exactly as today.

**Blocked by:** 02 (German recipe lines)

**Status:** ready-for-agent

- [ ] Group headings in German and English, keyed by the existing group ids (ids unchanged)
- [ ] Chips show German Names in German, sorted by German Name; English unchanged
- [ ] Selections stay when switching; the same recipes match in both Menu Languages
- [ ] Completeness test covers the group headings in both languages
- [ ] Filter logic and all existing tests unchanged and passing
- [ ] Verified by hand in the browser in both Menu Languages
