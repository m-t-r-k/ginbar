# 05: German Cocktail Guide

Spec: `../spec.md` · ADR: `docs/adr/0001-english-canonical-names-german-display-layer.md`

**What to build:** With the Menu Language set to German, the Cocktail Guide is entirely German: questions, hints, all options (strength levels, flavor profiles, spirits, length), progress and dialog labels, buttons (Back, Next, Recommend now, Start over, View recipe), result headings, the "nothing fits" message and the near-miss reasons (e.g. "etwas stärker als gewünscht"). Result cards list ingredients by their German Names. Option ids stay unchanged, so the Cocktail Guide recommends exactly the same drinks in both Menu Languages. In English, it looks exactly as today.

**Blocked by:** 02 (German recipe lines)

**Status:** ready-for-agent

- [ ] Every fixed Cocktail Guide text exists in German and English, keyed by existing ids (ids unchanged)
- [ ] Near-miss reasons are built in the current Menu Language, including spirit and flavor names inside them
- [ ] Result cards show German ingredient names in German
- [ ] Recommendations and near misses are identical in both Menu Languages
- [ ] Completeness test covers all fixed Cocktail Guide texts in both languages
- [ ] Cocktail logic and all existing tests unchanged and passing
- [ ] Verified by hand in the browser in both Menu Languages
