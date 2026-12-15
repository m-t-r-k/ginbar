# 02: Place an order from the Bar Menu, see it in Pending

Spec: `../spec.md`

**What to build:** While the bar is open, every recipe on the Bar Menu has a "+" control. Added drinks show up in a bar fixed to the bottom of the screen ("3 drinks · Order"). Tapping it opens an order form: drinks with quantities (change, remove), an optional Order Tag (name or table), an optional note, and "Send". A successful order clears the cart and shows a confirmation. If the bar was closed in the meantime, the guest sees "The bar is closed" and the cart is discarded. All texts follow the Menu Language. In the Service Station, the order appears within a few seconds in a Pending list (polling), showing Order Tag, drinks with quantities and note. While the bar is closed, the Bar Menu looks exactly as before. Mobile first.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Orders module: place an order (random unguessable id, createdAt, status pending); rejected while the bar is closed
- [ ] Validation: at least one item; every recipeId is an active recipe; quantity a whole number 1–20; Order Tag and note trimmed, empty becomes absent, length capped
- [ ] Orders module: read all orders (PIN required)
- [ ] Each order stored as its own Blob
- [ ] Bar Menu: "+" on every recipe only while the bar is open; the cart lives in page state only
- [ ] Bottom bar with drink count; order form with quantities, remove, Order Tag, note, Send
- [ ] Bar state checked again before sending; on "bar closed" the cart is discarded with a message
- [ ] New ordering texts in both languages in the UI text table, covered by the completeness test
- [ ] Service Station polls all orders every few seconds and lists the Pending ones
- [ ] Tests (in-memory store): closed bar rejects; validation cases; placed order is readable with status pending
- [ ] Verified by hand on a phone-sized screen (ordering) and a laptop (Service Station)
