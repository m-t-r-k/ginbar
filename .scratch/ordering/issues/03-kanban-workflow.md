# 03: Kanban workflow with buttons

Spec: `../spec.md`

**What to build:** The Service Station shows a Kanban board with the columns Pending, WIP and Done. Pending is sorted oldest first and Done newest first. Each card shows the order time and how long ago it was placed ("20:14 · 6 min ago"), the Order Tag, the drinks with quantities and the note. Buttons move cards: Pending "Start" → WIP; WIP "Done" → Done and "Back" → Pending; Done "Back" → WIP. Any Pending order can be started, but only one order can be in WIP: Start is disabled while WIP is taken. With two devices open, the first click wins and the slower device gets a short hint and the current board. Done orders stay on the board as history.

**Blocked by:** 02

**Status:** done

- [x] Orders module: change status with the expected current status; allowed moves only pending→wip, wip→done, wip→pending, done→wip
- [x] Move to WIP rejected while another order is in WIP
- [x] Change rejected when the order is no longer in the expected status (first click wins) or no longer exists
- [x] Board with three columns, laid out for landscape screens about 1024–1440 px wide
- [x] Pure board logic: column sorting, button enablement, "time · Δt" label (Δt updates while the page is open)
- [x] Rejected moves show a short hint and refresh the board
- [x] Tests (in-memory store): every allowed and disallowed move, single-WIP rule, first click wins
- [x] Tests (pure logic): sorting, Start disabled while WIP taken, time label
- [x] Verified in headless Chrome (board at 1440×900 and 1024×768); "first click wins" covered by tests and curl
- [ ] Operator: try two devices at once

## Comments

- The time label is language-neutral: "20:14 · +6 min".
- Done → Back is also disabled while WIP is taken (it would move into WIP).
- Barkeeper texts already live in `serviceText` (EN + DE); ticket 08 adds the switch.
- Review fix: moves and the single-WIP rule now use conditional Blobs writes plus a WIP lock. Verified with unit tests and sequentially against local Blobs (netlify dev). The local emulator is not atomic (10-round race: 7/10 and 6/10), so the concurrent case is still open: run the race script against a deploy preview.
- Verified on the deploy preview (hosted Blobs), 2026-12-15: two orders started at once give exactly one WIP 10/10; the same click twice gives first-wins 10/10.
