# Gin-Perium

Private gin website: gin recommendations, tasting guides and a home-bar cocktail menu. All pages are German except the Bar Menu, which is English.

## Bar Menu

**Bar Menu**:
The page listing every active cocktail the home bar can mix, with an ingredient filter and the Cocktail Guide.
_Avoid_: Cocktail list, drinks page

**Menu Language**:
The language a guest reads the Bar Menu in: German or English. For now it applies to the Bar Menu only; the rest of the site is German.
_Avoid_: Locale, site language

**Language Switch**:
The DE | EN control a guest uses to change the Menu Language.
_Avoid_: Language toggle, translator

**Recipe**:
One cocktail in the Bar Menu: its name, ingredients, garnish, glassware and instructions.
_Avoid_: Drink, cocktail (when the data entry is meant)

**Cocktail Name**:
The recipe's title, a proper name (e.g. "Espresso Martini").

**Ingredient**:
Something that goes into a recipe, identified by its canonical English name (e.g. "dark rum").
_Avoid_: Zutat-Key, component

**Canonical Name**:
The fixed English name of an ingredient, glassware or unit that all filtering, grouping, strength and flavor logic depends on. It doubles as the English text guests see.
_Avoid_: ID, key (in conversation)

**German Name**:
The German text shown for an ingredient, garnish, glassware or unit when the Menu Language is German. It changes only what guests read, never the logic. Each term is translated exactly once and reused wherever it appears. Every one has a German Name, even when it reads the same as the English one (e.g. "Campari").
_Avoid_: Translation key, label

**Garnish**:
Ingredients that decorate a recipe and do not count towards its volume or strength.

**Cocktail Guide**:
The question flow ("Not sure? Let us pick for you") that recommends recipes by strength, flavor, base spirit and length.
_Avoid_: Wizard, recommender

**Recipe Editor**:
The local-only page (`/dev-edit-recipes/`) where the operator adds and edits recipes and ingredients.
_Avoid_: Admin, CMS
