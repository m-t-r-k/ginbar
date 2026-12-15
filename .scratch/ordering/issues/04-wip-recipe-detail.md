# 04: Full recipe of the order in WIP

Spec: `../spec.md`

**What to build:** Next to the board, the Service Station shows the order that is in WIP as an accordion with one entry per drink, each with its quantity ("2× Negroni"). Exactly one entry is open at a time, the first by default; a single drink is always open. The open entry shows the full recipe, with exactly the content the Bar Menu shows (ingredients with amounts, garnish, glassware, instructions), in large, easy-to-read type, through the same display layer, so German Names and cl work when the Barkeeper View is in German. With nothing in WIP, the area shows a calm empty state. A recipe that no longer exists shows as "unknown recipe" instead of failing.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Accordion of the WIP order's drinks with quantities; exactly one open; first open by default
- [ ] Opening another drink closes the previous one
- [ ] Recipe content identical to the Bar Menu's, rendered through the existing display layer
- [ ] Readable from a step away on a ~15" screen
- [ ] Empty state when nothing is in WIP; "unknown recipe" for a missing recipe id
- [ ] Selection resets to the first drink when a different order enters WIP
- [ ] Verified by hand with a one-drink and a multi-drink order
