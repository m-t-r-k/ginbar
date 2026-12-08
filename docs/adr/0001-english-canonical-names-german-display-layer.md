# English canonical names, German as a display layer

The Bar Menu needs a German version next to the English one, but all filter, grouping, strength and flavor logic (and its tests) matches on the English ingredient, glassware and unit names. We keep those English names as the canonical names and add German purely as display text. Every term (ingredient, garnish, glassware, unit) is translated exactly once in one central place, and every term always has a German Name, even when it reads the same as the English one, so there is no "fall back to English" logic. Translating the recipe data in place was rejected because it would have broken the logic and the Recipe Editor.

## Consequences

- New ingredients in the Recipe Editor need a German Name, just as they need an ABV. A test enforces completeness for all active recipes instead of a runtime fallback.
- Recipe instructions are the only text translated per recipe, because each is unique.
- If the rest of the site gets an English version later, the same pattern applies; it does not change this decision.
