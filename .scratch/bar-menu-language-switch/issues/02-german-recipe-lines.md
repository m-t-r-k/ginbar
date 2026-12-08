# 02: German recipe lines (ingredients, garnishes, glassware, cl)

Spec: `../spec.md` · ADR: `docs/adr/0001-english-canonical-names-german-display-layer.md`

**What to build:** With the Menu Language set to German, the recipe detail view and the recipe cards in the Bar Menu show every ingredient and garnish by its German Name, the glassware in German, and amounts in cl with German units. In English, both look exactly as today. All German Names live in one central dictionary keyed by the canonical English term; each term (ingredient, garnish, glassware, unit) appears exactly once, garnishes that are also ingredients share their entry, and every term has a German Name even when it reads the same as in English. This ticket includes the first German draft of all terms. A pure display module turns a recipe plus Menu Language into the lines a guest sees; the views render through it. Cocktail Names are never translated.

**Blocked by:** 01 (Language Switch and Menu Language)

**Status:** done

- [x] Central dictionary with a German draft for every ingredient, garnish, glassware and unit used by any recipe
- [x] Display module: German converts oz to cl (1 oz = 3 cl, rounded to 0.5 cl, decimal comma) and maps units (teaspoon → BL, dashes → Dash, drops → Tropfen, leaves → Blätter, sprig/twig → Zweig); English output equals today's
- [x] Recipe detail view and recipe cards render through the display module; Cocktail Names unchanged
- [x] Tests for the display module using real recipes (e.g. 1.5 oz → "4,5 cl", 0.75 oz → "2,5 cl", 0.25 oz → "1 cl", unit mapping, German Names, glassware, English unchanged)
- [x] Completeness test: every ingredient, garnish, glassware and unit of an active recipe has a German Name
- [x] Canonical English names and all existing logic untouched; all existing tests pass unchanged
- [ ] Verified by hand in the browser in both Menu Languages — open: checked only by a server-side render test (no browser tools); operator checks in the browser

Note: glassware is not displayed anywhere in the Bar Menu today (only inside the instruction text), so no new glassware display was added; the German glass names are in the dictionary and appear in the German instructions.
