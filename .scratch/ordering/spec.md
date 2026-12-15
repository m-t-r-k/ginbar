# Spec: Ordering from the Bar Menu, worked off in the Barkeeper View

Status: ready-for-agent

See `GLOSSARY.md` (section "Ordering") for terms and `docs/adr/0002-ordering-via-netlify-functions-and-polling.md` for the core decision.

## Problem Statement

On an evening at the home bar, guests pick a cocktail from the Bar Menu on their phones and then call it out across the room, or the operator has to remember what each table asked for. Orders get lost, forgotten or mixed in the wrong sequence. There is no overview of what is still open and what has already been served, and the operator has to switch to the Bar Menu to look up a recipe while mixing.

## Solution

While the operator has the bar open, the Bar Menu turns into an order form. Guests, or the operator on their behalf, add recipes to a small cart, optionally add an Order Tag (a name or a table), and send the order. The order panel stays docked at the bottom of the Bar Menu while the cart holds drinks, so there is no extra step to open a form. The ordering device shows the Order Status of its own recent orders.

The operator works from the Barkeeper View, a PIN-protected page on a laptop or tablet. It shows a Kanban board with the columns Pending, WIP and Done. The operator moves one order at a time into WIP, and sees the full recipe of every drink in that order. Done orders stay on the board as the evening's history until the operator deletes them. New orders appear automatically within a few seconds and play a sound.

When the bar is closed (the default), the Bar Menu looks exactly as it does today.

## User Stories

### Bar open / closed

1. As the operator, I want a "Bar open" switch in the Barkeeper View, so that ordering is only possible while I'm actually behind the bar.
2. As the operator, I want the bar to be closed by default, so that a fresh setup never takes orders by accident.
3. As a website visitor on an ordinary day, I want to see the Bar Menu without any ordering controls while the bar is closed, so that I'm not offered something that goes nowhere.
4. As the operator, I want closing the bar to leave all existing orders untouched, so that I can still finish what was ordered.
5. As the operator, I want the bar to stay open until I close it myself, so that it never closes in the middle of an evening.

### Placing an order (Bar Menu, mobile first)

6. As a guest, I want a "+" control on every recipe in the Bar Menu while the bar is open, so that I can add a drink to my order.
7. As a guest, I want to add the same recipe more than once, so that I can order two Negronis for my table.
8. As a guest, I want a bar fixed to the bottom of the screen showing how many drinks I've picked, so that I always see my cart while scrolling.
9. As a guest, I want to open an order form from that bar, so that I can review my order before sending it.
10. As a guest, I want to change quantities and remove drinks in the order form, so that I can fix mistakes.
11. As a guest, I want to optionally enter an Order Tag (my name or a table), so that the operator knows where the drinks go.
12. As a guest, I want to send an order without an Order Tag, so that ordering is not blocked by a field the operator can live without.
13. ~~As a guest, I want to optionally add a note.~~ Dropped: it was only ever used for "alcohol-free, please"; the Bar Menu has alcohol-free recipes.
14. As a guest, I want the ordering controls and texts in my Menu Language (DE/EN), so that ordering reads like the rest of the Bar Menu.
15. As a guest, I want a clear confirmation after sending, so that I know the order arrived.
16. As a guest, I want my cart to be cleared after a successful order, so that I don't order the same drinks twice by accident.
17. As a guest who sends an order just after the bar closed, I want to be told the bar is closed, and my cart is discarded, so that I'm not left waiting for a drink that won't come.
18. As the operator, I want to place orders for guests with the same Bar Menu controls, so that I don't need a separate order screen.
19. As a guest, I want ordering to work well on a phone held upright, so that I can order from where I'm sitting.

### Order Status for the ordering device

20. As a guest, I want to see the Order Status (Pending, WIP, Done) of the orders I sent from this device, so that I know when my drink is coming.
21. As a guest who orders several times in an evening, I want to see all of my recent orders, newest first, so that I can follow each of them.
22. As a guest, I want the status to update by itself, so that I don't have to reload the page.
23. As a guest, I want orders older than 12 hours to disappear from my device, so that last month's party doesn't follow me around.
24. As a guest, I want an order the operator deleted to disappear from my list, so that I'm not shown orders that no longer exist.
25. As a guest, I don't want to create an account or enter personal data to see my orders, so that ordering stays effortless.

### Barkeeper View: access

26. As the operator, I want the Barkeeper View at its own address (`/service-station/`) that is not linked anywhere on the site, so that guests don't stumble onto it.
27. As the operator, I want to unlock the Barkeeper View with a 4-digit PIN, so that guests can't open or close the bar or move orders.
28. As the operator, I want my device to remember the PIN, so that I don't have to enter it again every evening.
29. As the operator, I want a wrong PIN to be rejected with a clear message, so that I know to try again.
30. As the operator, I want to use the Barkeeper View on my laptop and my tablet at the same time, so that either device can be used behind the bar.
31. As the operator, I want the Barkeeper View to open in English, with its own DE | EN Language Switch, so that it suits whoever is working the bar.
32. As the operator, I want the Barkeeper View laid out for landscape screens up to about 15" (laptop, tablet), so that the board and the recipe fit side by side.

### Barkeeper View: the board

33. As the operator, I want a Kanban board with the columns Pending, WIP and Done, so that I see at a glance what is open, in progress and served.
34. As the operator, I want new orders to appear in Pending within a few seconds without reloading, so that I can leave the page open all evening.
35. As the operator, I want a sound when a new order arrives, so that I notice it while I'm mixing.
36. As the operator, I want the screen to stay on while the Barkeeper View is open, so that the board doesn't disappear into standby.
37. As the operator, I want Pending sorted oldest first, so that whoever waited longest is served first.
38. As the operator, I want Done sorted newest first, so that the latest served order is on top.
39. As the operator, I want each card to show the order time and how long ago it was placed (e.g. "20:14 · 6 min ago"), so that I see how long guests have been waiting.
40. As the operator, I want each card to show the Order Tag (if any), the drinks with their quantities, so that I know exactly what to make and for whom.
41. As the operator, I want to start any Pending order, not only the top one, so that I can pull a quick drink forward.
42. As the operator, I want at most one order in WIP, with Start disabled while one is there, so that I always know which order I'm working on.
43. As the operator, I want to move the WIP order to Done, so that it becomes history and WIP is free again.
44. As the operator, I want to move an order back (WIP → Pending, Done → WIP), so that I can undo a wrong click.
45. As the operator, I want to move cards with buttons and by drag and drop, so that I can use whichever is quicker on the device in hand.
46. As the operator using two devices, I want a clear hint when the other device already changed an order, so that two clicks at once don't put the board in a wrong state (the first one wins).

### Barkeeper View: the recipe of the order in WIP

47. As the operator, I want to see the full recipe of the order in WIP next to the board, so that I don't have to leave the page to mix it.
48. As the operator, I want the recipe to show exactly what the Bar Menu shows for it (ingredients with amounts, garnish, glassware, instructions), only larger and easy to read, so that I can read it from a step away.
49. As the operator, I want an order with several drinks shown as an accordion with exactly one recipe open at a time, so that I focus on one drink.
50. As the operator, I want the first drink open by default, and a single drink always open, so that I can start mixing immediately.
51. As the operator, I want each drink in the accordion to show its quantity ("2× Negroni"), so that I make the right number.

### Barkeeper View: deleting

52. As the operator, I want to delete a single order at any time, so that I can remove a duplicate or a joke.
53. As the operator, I want to delete all orders of one column (e.g. clear Done), so that I can tidy up the history.
54. As the operator, I want to delete all orders at once, so that I can start an evening fresh.
55. As the operator, I want every delete to ask for confirmation, so that a stray click doesn't wipe the evening.

## Implementation Decisions

- **Backend in the existing Netlify site (ADR 0002).** Netlify Functions provide a small HTTP API under `/api/...`; Netlify Blobs store the bar state and the orders. Nothing outside Netlify is added. The site currently has no Netlify config file in the repo; one is introduced to declare the functions directory and keep the SPA fallback for page routes while letting `/api/*` reach the functions. Local development runs through the Netlify CLI so functions and Blobs work locally.
- **Storage shape.** One Blob holds the bar state (`open: boolean`, default closed when missing). Each order is its own Blob keyed by its id, so two guests ordering at the same moment never overwrite each other. A small WIP lock Blob records which order last entered WIP. Status changes use the Blobs' conditional writes (only if unchanged / only if new), so two devices clicking at once can never both win.
- **Order shape.** `id` (random, unguessable), `createdAt` (ISO timestamp), `status` (`pending | wip | done`), `items` (list of `{ recipeId, quantity }`, where `recipeId` is the recipe's existing numeric id), `tag` (optional string). (An earlier `note` field was dropped; a sent note is ignored.) Orders reference recipes by id only; the recipe content comes from the recipe data bundled with the client, which is also how the Barkeeper View renders the full recipe.
- **One orders module, thin adapters.** All ordering rules live in one module that works against a small store interface (get/set/delete/list): place order, read orders by ids, read all orders, change status, delete one / by status / all, read and set bar state. The Netlify Functions only translate HTTP to calls on this module and inject the Netlify Blobs store. Tests inject an in-memory store.
- **Rules enforced by the orders module (the server is the source of truth):**
  - Placing an order is rejected while the bar is closed.
  - An order must contain at least one item; every `recipeId` must be an active recipe; every quantity is a whole number from 1 to 20; the Order Tag is trimmed, empty becomes absent, and it is cut to its maximum length. The same recipe listed twice becomes one line.
  - Status moves are only pending → wip, wip → done, wip → pending, done → wip. A move to WIP is rejected while another order is in WIP.
  - A status change states the status it expects to move from; if the order is no longer in that status (another device was faster), the change is rejected. This is "first click wins".
- **API contract (all JSON).**
  - Public: read bar state; place an order (rejected with a "bar closed" error when closed); read orders by a list of ids (returns only the ones that still exist).
  - Barkeeper (requires the PIN in a request header): set bar state; read all orders; change an order's status; delete one order; delete all orders of a status; delete all orders.
  - The PIN is compared on the server against an environment variable set in Netlify. A missing or wrong PIN is rejected with 401. The 4-digit PIN is guessable by a bot; accepted risk (ADR 0002).
- **Polling.** The Barkeeper View polls all orders every few seconds while it is open. The ordering device polls the statuses of its own order ids every few seconds while it lists any order, so deleted orders vanish and an undone Done shows up again. The Bar Menu reads the bar state when it loads; when an order is sent after the bar closed, the server's rejection is the check.
- **Ordering device memory.** The ordering device keeps its order ids with their creation time in the browser's local storage. Ids older than 12 hours are dropped on read. No account, no cookie, no personal data.
- **Cart.** Lives in the Bar Menu page state only (no persistence). Discarded on a successful order and on a "bar closed" rejection.
- **Bar Menu texts.** New ordering texts join the existing per-language UI text table, so they follow the Menu Language and its completeness tests.
- **Barkeeper View.** A new route `/service-station/`, not linked from the navigation and excluded in `robots.txt`. The PIN is kept in the device's local storage after a successful check. Its Language Switch is separate from the Bar Menu's and defaults to English. It shows recipes through the same display layer as the Bar Menu (ADR 0001), so German Names and cl amounts work the same way. The layout targets landscape screens roughly 1024–1440 px wide; phones are out of scope for this page.
- **Sound and screen.** The Barkeeper View plays a short sound whenever an order appears that it hasn't seen before (not on first load). Browsers only allow sound after a user interaction; entering the PIN or toggling the bar counts. It requests a screen wake lock while visible.
- **Board ordering logic** (sorting per column, which buttons are enabled, the "time · Δt" label) is pure client-side logic, kept separate from the rendering.
- **Drag and drop** uses the browser's native drag and drop, and does exactly what the corresponding button does (same rules, same rejection hints).

## Testing Decisions

- A good test checks behaviour through the public surface of a module (what goes in, what comes out, which calls are rejected) and never its internals. Tests run in Vitest's node environment, like the existing ones.
- **Main seam: the orders module, against an in-memory store.** This covers nearly every rule: bar closed rejects orders; validation of items, quantities, recipe ids and Order Tag; the allowed status moves; at most one WIP; "first click wins"; delete one / by status / all; read by ids drops missing ones.
- **PIN check:** the barkeeper operations reject a missing or wrong PIN and accept the right one. This is tested at the same seam by calling it the way the function adapter does.
- **Pure client logic:** board sorting (Pending oldest first, Done newest first), button enablement (Start disabled while WIP is taken), the "time · Δt" label, and the 12-hour pruning of the device's order ids.
- **UI text completeness:** the new ordering and Barkeeper texts exist in both languages, extending the existing UI text tests.
- Prior art: `cocktailLogic.test.js`, `ginFilterLogic.test.js` (pure logic), `uiText.test.js` and `displayRecipe.test.js` (language completeness).
- Not tested automatically: the Netlify adapters themselves, polling, sound, wake lock and drag and drop. These are verified by hand in the browser.

## Out of Scope

- Payment, prices, or anything involving money.
- Statistics or history views (e.g. most ordered drink). Orders stay stored, so this can be added later.
- Push notifications, realtime connections, and any service outside Netlify.
- Spam or bot protection for guests (rate limits, captchas, QR codes with secrets).
- Brute-force protection for the PIN.
- User accounts, per-operator logins, multiple PINs.
- Automatic closing of the bar.
- Barkeeper View on phones.
- Editing an order after it was sent (delete and order again instead).
- Per-drink status within an order.

## Further Notes

- If a recipe is deactivated or deleted while an order for it is still on the board, the card shows the recipe id as "unknown recipe" instead of failing.
- The Recipe Editor stays local-only; the Barkeeper View is the first operator page that runs on the live site.
- The Order Status shown to guests is on trial: the operator wants to see it in use and may remove it if it feels like too much.

## Changes after testing (2026-12-15)

- Closing the bar ends the evening: every order that is not Done (Pending and WIP) is deleted; Done orders stay as history. The Service Station asks first when unfinished orders exist.
- "Your orders" on the Bar Menu is shown only while the bar is open.
