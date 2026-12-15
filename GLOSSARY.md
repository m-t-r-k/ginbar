# Gin-Perium

Private gin website: gin recommendations, tasting guides and a home-bar cocktail menu. All pages are German except the Bar Menu, which is English.

## Bar Menu

**Bar Menu**:
The page listing every active cocktail the home bar can mix, with an ingredient filter and the Cocktail Guide.
_Avoid_: Cocktail list, drinks page

**Menu Language**:
The language a guest reads the Bar Menu in: German or English. For now it applies to the Bar Menu and the Barkeeper View only; the rest of the site is German.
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

## Ordering

**Order**:
A request for one or more recipes to be mixed at the home bar during an evening. A guest places it from the Bar Menu, or the operator places it for them. No money is involved.
_Avoid_: Purchase, Bestellung (in code)

**Order Tag**:
An optional free-text hint on an order that says who it is for, such as a guest's name or a table ("Tisch 3"). An order without one is still valid.
_Avoid_: Customer, guest name (as a required field)

**Order Status**:
Where an order stands: **Pending** (placed, not started), **Mixing** (being mixed; at most one order at a time; stored as `wip`) or **Done** (served). Done orders stay visible as history until the operator deletes them.
_Avoid_: Erledigt, open/closed

**Barkeeper View**:
The page where the operator sees incoming orders live and works through them. It has its own Language Switch and opens in English. Its page title and address are **Service Station** (`/service-station/`); in conversation and code both names mean this page.
_Avoid_: Admin, dashboard, kitchen display

**Recipe Editor**:
The local-only page (`/dev-edit-recipes/`) where the operator adds and edits recipes and ingredients.
_Avoid_: Admin, CMS
