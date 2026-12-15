# 04: Full recipe of the order in WIP

Spec: `../spec.md`

**What to build:** Next to the board, the Service Station shows the order that is in WIP as an accordion with one entry per drink, each with its quantity ("2× Negroni"). Exactly one entry is open at a time, the first by default; a single drink is always open. The open entry shows the full recipe, with exactly the content the Bar Menu shows (ingredients with amounts, garnish, glassware, instructions), in large, easy-to-read type, through the same display layer, so German Names and cl work when the Barkeeper View is in German. With nothing in WIP, the area shows a calm empty state. A recipe that no longer exists shows as "unknown recipe" instead of failing.

**Blocked by:** 03

**Status:** done

- [x] Accordion of the WIP order's drinks with quantities; exactly one open; first open by default
- [x] Opening another drink closes the previous one
- [x] Recipe content identical to the Bar Menu's, rendered through the existing display layer
- [x] Readable from a step away on a ~15" screen
- [x] Empty state when nothing is in WIP; "unknown recipe" for a missing recipe id
- [x] Selection resets to the first drink when a different order enters WIP
- [x] Verified in headless Chrome with a multi-drink order at 1024×768 and 1440×900

## Comments

- The recipe sits in the WIP column (which is wider), below the WIP card, so the board stays three columns.
- Glassware is shown as well (the Bar Menu overlay does not show it), as agreed in the grilling.
- Header and footer of the site are hidden on the Service Station: at 1024 px the site navigation overlapped the board.
- Pre-existing, not fixed here: amounts like 3.33333 oz show unrounded (fraction table stops at 2¾), and the glassware data has "Vine glass".
