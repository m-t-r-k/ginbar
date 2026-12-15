# 06: Order Status on the ordering device

Spec: `../spec.md`

**What to build:** After sending an order, the ordering device keeps the order's id and creation time in local storage. The Bar Menu shows a compact list "Your orders" with every order from this device that is younger than 12 hours, newest first, each with its drinks and Order Status (Pending → WIP → Done). The list updates itself by polling while any order isn't Done. Orders the operator deleted vanish from the list. Older ids are dropped from local storage. No account, no cookie. This is on trial: the operator wants to see it in use and may remove it.

**Blocked by:** 03

**Status:** done

- [x] Orders module: read orders by a list of ids, returning only those that still exist (public, no PIN)
- [x] Ordering device stores id + createdAt after a successful order; entries older than 12 h are dropped on read
- [x] "Your orders" list on the Bar Menu, newest first, with status in the Menu Language
- [x] Polls only while at least one listed order is not Done
- [x] Deleted orders disappear from the list and from local storage
- [x] The list stays visible when the bar is closed, as long as there are recent orders
- [x] Tests: read by ids drops missing ones; 12-hour pruning (pure logic); status texts in both languages
- [x] Verified in headless Chrome at 390×844 (order placed, list shows "Eingegangen")
- [ ] Operator: watch the status change on a phone while moving the order on the board

## Comments

- Public endpoint `GET /api/order-status?ids=…` (max 50 ids); ids are random UUIDs.
- Guest-facing status words: Received / Being mixed / Ready (Eingegangen / Wird gemixt / Fertig), plus a three-step bar.
