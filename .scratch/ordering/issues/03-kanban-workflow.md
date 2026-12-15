# 03: Kanban workflow with buttons

Spec: `../spec.md`

**What to build:** The Service Station shows a Kanban board with the columns Pending, WIP and Done. Pending is sorted oldest first and Done newest first. Each card shows the order time and how long ago it was placed ("20:14 · 6 min ago"), the Order Tag, the drinks with quantities and the note. Buttons move cards: Pending "Start" → WIP; WIP "Done" → Done and "Back" → Pending; Done "Back" → WIP. Any Pending order can be started, but only one order can be in WIP: Start is disabled while WIP is taken. With two devices open, the first click wins and the slower device gets a short hint and the current board. Done orders stay on the board as history.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Orders module: change status with the expected current status; allowed moves only pending→wip, wip→done, wip→pending, done→wip
- [ ] Move to WIP rejected while another order is in WIP
- [ ] Change rejected when the order is no longer in the expected status (first click wins) or no longer exists
- [ ] Board with three columns, laid out for landscape screens about 1024–1440 px wide
- [ ] Pure board logic: column sorting, button enablement, "time · Δt" label (Δt updates while the page is open)
- [ ] Rejected moves show a short hint and refresh the board
- [ ] Tests (in-memory store): every allowed and disallowed move, single-WIP rule, first click wins
- [ ] Tests (pure logic): sorting, Start disabled while WIP taken, time label
- [ ] Verified by hand with two browser windows at once
