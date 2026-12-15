# 05: Deleting orders

Spec: `../spec.md`

**What to build:** The operator can delete a single order from any column at any time, clear one column (e.g. all Done) from its header, and delete all orders at once from the top of the Service Station. Every delete asks for confirmation first. Deleted orders disappear on every device at its next poll.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Orders module: delete one order, delete all orders of a status, delete all orders (PIN required)
- [ ] Delete icon on every card; "clear column" in each column header; "delete all" at the top
- [ ] Every delete asks for confirmation ("Really delete …?") in the Barkeeper View's language
- [ ] Deleting the WIP order frees WIP
- [ ] Tests (in-memory store): each delete variant removes exactly what it should; PIN required
- [ ] Verified by hand
