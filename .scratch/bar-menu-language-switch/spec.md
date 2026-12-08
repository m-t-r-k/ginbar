# Spec: Language Switch for the Bar Menu (DE | EN)

Status: ready-for-agent

See `GLOSSARY.md` for terms and `docs/adr/0001-english-canonical-names-german-display-layer.md` for the core decision.

## Problem Statement

The whole Gin-Perium site is German, except the Bar Menu, which is entirely English: ingredients, garnishes, glassware, units (oz), instructions, the ingredient filter and the Cocktail Guide. German-speaking guests read a menu in a foreign language with unfamiliar units, while some guests do not speak German and still need the English version. The obvious fix, translating the recipe data in place, would break the filter, the strength and flavor logic, the Cocktail Guide and the Recipe Editor, because all of them match on the English names.

## Solution

The Bar Menu gets a Language Switch (DE | EN) in the main navigation, shown only on the Bar Menu page. German is the default Menu Language. Guests whose browser is not set to German start in English. A guest's choice is remembered in their browser. In German, everything except the Cocktail Names is shown in German, and amounts are shown in cl. In English, the Bar Menu looks exactly as it does today.

The English names stay the canonical names all logic runs on. German is a pure display layer: each term (ingredient, garnish, glassware, unit) has exactly one German Name, kept in one central place, and every term always has one, even if it reads the same as the English name. Recipe instructions get a German version per recipe. The Recipe Editor requires a German Name for new ingredients (as it already requires an ABV) and a German instruction for recipes. A test guarantees that every active recipe is fully German, so there is no runtime fallback.

## User Stories

1. As a German-speaking guest, I want the Bar Menu in German by default, so that I can read it without translating in my head.
2. As a guest whose browser is not set to German, I want the Bar Menu to start in English, so that I can understand it without looking for a switch.
3. As a guest, I want a DE | EN Language Switch in the main navigation on the Bar Menu page, so that I can change the Menu Language at any time.
4. As a guest, I want the Language Switch to appear only on the Bar Menu page, so that I am not offered a switch that does nothing on the other, German-only pages.
5. As a guest, I want my Menu Language choice remembered in my browser, so that I don't have to switch again on my next visit.
6. As a guest, I want the Language Switch reachable in the mobile navigation as well, so that I can switch on my phone.
7. As a guest, I want switching the Menu Language to change the page immediately without a reload, so that I don't lose my place.
8. As a guest, I want my selected ingredient filters to stay selected when I switch the Menu Language, so that I don't have to filter again.
9. As a guest, I want Cocktail Names to stay in their original form in both languages, so that I can order a "Espresso Martini" by its real name.
10. As a German-speaking guest, I want ingredient names in German (e.g. "Zitronensaft" instead of "lemon juice"), so that I know what is in the drink.
11. As a German-speaking guest, I want garnishes in German (e.g. "Zitronenzeste"), so that I know how the drink is decorated.
12. As a German-speaking guest, I want the glassware named in German, so that I understand what glass the drink is served in.
13. As a German-speaking guest, I want amounts in cl instead of oz, so that the quantities are familiar to me.
14. As a German-speaking guest, I want cl amounts rounded to 0.5 cl with a decimal comma (e.g. "4,5 cl"), so that they read like a German bar menu.
15. As a German-speaking guest, I want small units in German (BL, Dash, Tropfen, Blätter, Zweig), so that the whole recipe line is German.
16. As a German-speaking guest, I want the preparation instructions in German, so that I can follow how the drink is made.
17. As a guest, I want the key verbs in the instructions still highlighted in German (e.g. SHAKEN, RÜHREN), so that the steps stay as easy to scan as in English.
18. As an English-speaking guest, I want the English Bar Menu to look exactly as it does today, including oz, so that nothing changes for me.
19. As a German-speaking guest, I want the ingredient filter groups in German (e.g. "Spirituosen", "Liköre & Wein", "Sirupe & Säfte", "Sonstiges"), so that I can filter in my language.
20. As a German-speaking guest, I want the filter's ingredient chips in German and sorted alphabetically by their German Names, so that I can find an ingredient quickly.
21. As a German-speaking guest, I want the filter's counter text in German (e.g. "12 Cocktails ausgewählt"), so that the filter reads consistently.
22. As a German-speaking guest, I want the Cocktail Guide entry button in German, so that I know it will help me choose.
23. As a German-speaking guest, I want every Cocktail Guide question, hint and option (strength levels, flavors, spirits, length) in German, so that I can answer the questions.
24. As a German-speaking guest, I want the Cocktail Guide's result headings, buttons and "near miss" reasons in German (e.g. "etwas stärker als gewünscht"), so that I understand why a drink is suggested.
25. As a German-speaking guest, I want the ingredients listed on Cocktail Guide result cards in German, so that the results match the rest of the menu.
26. As a guest, I want the filter and the Cocktail Guide to suggest exactly the same drinks in both languages, so that the Menu Language never changes the recommendations.
27. As a guest, I want the "New" badge to behave the same in both languages, so that new drinks stay visible.
28. As the operator, I want every ingredient, garnish, glassware and unit to be translated exactly once in one central place, so that I never maintain a term twice.
29. As the operator, I want every term to always have a German Name, even when it is the same word as in English, so that there is no special rule about when English is shown in German.
30. As the operator, I want the Recipe Editor to require a German Name when I add a new ingredient, just as it requires an ABV, so that the German menu never has gaps.
31. As the operator, I want existing ingredients to need no extra input in the Recipe Editor, because their German Name already exists, so that editing a recipe stays as quick as today.
32. As the operator, I want to enter a German Name for a new garnish in the Recipe Editor, so that new garnishes are complete too.
33. As the operator, I want a "German instructions" field for each recipe in the Recipe Editor, so that I can write and correct the German instructions.
34. As the operator, I want the Recipe Editor to refuse saving an active recipe that lacks German instructions or uses a term without a German Name, so that I can't publish an incomplete German menu by accident.
35. As the operator, I want a test that fails if any active recipe is not fully German, so that missing translations are caught before any guest sees them.
36. As the operator, I want a first draft of all German Names and instructions, so that I only have to review and correct, not translate from scratch.
37. As the operator, I want to review the glassware translations individually, so that glass names match the terms I actually use at my bar.
38. As the operator, I want the canonical English names, the filter logic, the strength and flavor logic and the Cocktail Guide ranking to stay untouched, so that the feature cannot break what already works.
39. As the operator, I want the existing tests to keep passing unchanged, so that I have proof nothing broke.
40. As the operator, I want archived recipes to be allowed without German text, so that I don't have to translate drinks I don't serve; when I reactivate one, the Recipe Editor asks for the missing German text.
41. As a future developer, I want the decision "English canonical, German display layer" recorded in an ADR, so that nobody "fixes" the English names into German later.
42. As a future developer, I want the same pattern to extend to the rest of the site if it ever gets an English version, so that this work isn't thrown away.

## Implementation Decisions

- **Canonical names stay English.** Recipe data keeps its English ingredient, garnish, glassware and unit names; they remain the input to all existing logic (grouping, filter labels, ABV, strength, flavors, spirits, length) and double as the English display text. No existing logic function changes its behavior (ADR 0001).
- **One central German dictionary** maps every canonical English term (ingredient, garnish, glassware, unit) to its German Name. Garnishes that are also ingredients (e.g. "basil") share one entry. Each term appears exactly once. This dictionary is part of the data the Recipe Editor reads and writes.
- **Recipe instructions** get a German version stored on each recipe, next to the English instructions. Uppercase keyword highlighting keeps working on the German text (German keywords in uppercase).
- **Fixed UI texts** of the Bar Menu, the filter and the Cocktail Guide (group names, strength levels, flavor profiles, length options, questions, hints, buttons, result headings, near-miss reasons) get German and English versions keyed by their existing ids. The ids the logic uses (e.g. strength 'light', flavor 'sour', group 'Spirits') do not change; only what is displayed does.
- **New display module (main test seam):** a pure function takes a recipe and a Menu Language and returns everything a guest sees for it: Cocktail Name (unchanged), each ingredient and garnish line as display amount, display unit and display name, the glassware, and the instructions. For German it converts oz to cl (1 oz = 3 cl, rounded to 0.5 cl, decimal comma) and maps units (teaspoon → BL, dashes → Dash, drops → Tropfen, leaves → Blätter, sprig/twig → Zweig). For English it returns today's output unchanged. The Bar Menu list, the recipe detail view, the Cocktail Guide result cards and the filter chips render through it, or through the same dictionary lookups.
- **Filter chips** keep the canonical filter label as their identity (selection state, matching); only the shown text is translated. In German, chips are sorted by German Name.
- **Menu Language state:** a small pure function decides the initial Menu Language from the stored choice (if any) and the browser's preferred languages: stored choice wins; otherwise German if the browser prefers German, else English. The choice is persisted in the browser's local storage. The Menu Language is shared between the navigation (where the switch lives) and the Bar Menu page.
- **Language Switch placement:** in the main navigation (desktop and mobile), rendered only while the Bar Menu page is shown. Visual design is deferred; a plain "DE | EN" control is enough for now.
- **Recipe Editor:** gains a "German instructions" field per recipe and a "German Name" field for new ingredients and garnishes (prefilled empty, required). The editor's dev server validation, which already requires an ingredients entry for active recipes, additionally rejects active recipes that lack German instructions or reference a term without a German Name. Existing terms need no new input.
- **No runtime fallback.** Missing German text is treated as a bug caught by tests and editor validation, not patched at display time.
- **Translation draft:** the first German draft of all dictionary entries and all active recipes' instructions is produced as part of this work and handed to the operator for review; glassware names get an explicit review.

## Testing Decisions

- Good tests here check what a guest would see or what the operator relies on (inputs → displayed output), never internal structure. They run as plain Vitest tests without a browser, like the existing ones.
- **Display module:** tests feed real recipes (by Cocktail Name, like the existing `byTitle` helper) and a Menu Language, and assert the displayed lines: oz → cl conversion and rounding (e.g. 1.5 oz → "4,5 cl", 0.75 oz → "2,5 cl", 0.25 oz → "1 cl"), unit mapping, German Names, glassware, German instructions, and that English output equals today's.
- **Completeness test** (modelled on the existing "every ingredient of an active recipe has an entry" test): every ingredient, garnish, glassware and unit used by an active recipe has a German Name; every active recipe has German instructions; every fixed UI text id (groups, strength levels, flavors, length options, spirits, guide questions and near-miss reasons) has both a German and an English text.
- **Initial Menu Language:** tests cover stored choice wins, German browser → DE, non-German browser → EN, no information → DE.
- **Existing tests stay unchanged and green:** the cocktail logic, Cocktail Guide and gin filter tests are the proof that the canonical names and all logic are untouched.
- **Not automated:** the Language Switch UI and the Recipe Editor/dev server validation (no UI or server test setup exists). They are verified by hand in the browser; the completeness test still catches incomplete committed data.
- **Prior art:** the existing cocktail logic tests and Cocktail Guide tests.

## Out of Scope

- An English version of the rest of the site (gin pages, tasting guide, home, imprint).
- The visual design of the Language Switch beyond a plain DE | EN control.
- Translating Cocktail Names.
- Changing the canonical English names, fixing their spelling (e.g. "rosmary"), or changing any filter, strength, flavor or ranking logic.
- Language-specific URLs or shareable links per Menu Language.
- Converting units for English (English keeps oz).

## Further Notes

- The German draft needs the operator's review before release, especially glassware and bar terms (e.g. how to name "rich demerara syrup").
- 33 active recipes, 68 ingredients and 10 distinct garnishes (partly overlapping with ingredients), 7 glassware types and 8 units are in scope for translation today.
