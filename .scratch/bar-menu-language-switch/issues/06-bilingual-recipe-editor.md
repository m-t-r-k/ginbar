# 06: Bilingual Recipe Editor

Spec: `../spec.md` · ADR: `docs/adr/0001-english-canonical-names-german-display-layer.md`

**What to build:** In the Recipe Editor, the operator can enter "German instructions" for each recipe and a "German Name" whenever a new ingredient or garnish is added (existing terms need no extra input, just as with ABV today). German Names are written once into the central dictionary, never per recipe. The editor's dev server refuses to save an active recipe that lacks German instructions or uses a term without a German Name, with a clear error message. Archived recipes may be saved without German text; reactivating one asks for what is missing.

**Blocked by:** 02 (German recipe lines), 03 (German instructions)

**Status:** done

- [x] "German instructions" field per recipe, loaded and saved with the recipe
- [x] "German Name" required when adding a new ingredient or garnish; stored once in the central dictionary
- [x] Existing ingredients and garnishes need no new input
- [x] Dev server rejects active recipes with missing German instructions or German Names, with a clear message; archived recipes are exempt
- [x] Completeness test still passes after saving a recipe through the editor
- [ ] Verified by hand (UI): add a recipe with a new ingredient and garnish, edit an existing recipe, try saving incomplete German data, reactivate an archived recipe

Note: the dev server validation was verified through its API (11 cases: existing recipe, missing German instructions, archived/reactivated, new garnish/glass without German Name, removing/duplicating/emptying German Names). The editor UI itself is not yet clicked through.
