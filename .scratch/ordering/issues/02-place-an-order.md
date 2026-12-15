# 02: Place an order from the Bar Menu, see it in Pending

Spec: `../spec.md`

**What to build:** While the bar is open, every recipe on the Bar Menu has a "+" control. Added drinks show up in a bar fixed to the bottom of the screen ("3 drinks · Order"). Tapping it opens an order form: drinks with quantities (change, remove), an optional Order Tag (name or table), an optional note, and "Send". A successful order clears the cart and shows a confirmation. If the bar was closed in the meantime, the guest sees "The bar is closed" and the cart is discarded. All texts follow the Menu Language. In the Service Station, the order appears within a few seconds in a Pending list (polling), showing Order Tag, drinks with quantities and note. While the bar is closed, the Bar Menu looks exactly as before. Mobile first.

**Blocked by:** 01

**Status:** done

- [x] Orders module: place an order (random unguessable id, createdAt, status pending); rejected while the bar is closed
- [x] Validation: at least one item; every recipeId is an active recipe; quantity a whole number 1–20; Order Tag and note trimmed, empty becomes absent, length capped
- [x] Orders module: read all orders (PIN required)
- [x] Each order stored as its own Blob
- [x] Bar Menu: "+" on every recipe only while the bar is open; the cart lives in page state only
- [x] Bottom bar with drink count; order form with quantities, remove, Order Tag, note, Send
- [x] On "bar closed" the cart is discarded with a message (the server rejects the order; no separate pre-check needed)
- [x] New ordering texts in both languages in the UI text table, covered by the completeness test
- [x] Service Station polls all orders every few seconds and lists the Pending ones
- [x] Tests (in-memory store): closed bar rejects; validation cases; placed order is readable with status pending
- [x] Verified end to end via Netlify CLI with curl (closed → 409, valid → 201, invalid → 400, listed for the operator)
- [ ] Operator: check the ordering UI in a browser on a phone and the Service Station on a laptop
