# 07: Drag and drop on the board

Spec: `../spec.md`

**What to build:** Cards on the Service Station board can also be dragged between columns, using the browser's native drag and drop. A drop does exactly what the matching button does, with the same rules and the same rejection hints: a drop that isn't an allowed move (e.g. Pending → Done, or into a taken WIP) is refused. Drop targets highlight while dragging. Buttons keep working.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Cards are draggable; columns are drop targets with a visible highlight
- [ ] A drop triggers the same status change as the matching button, with the same expected-status check
- [ ] Disallowed drops are refused visibly without calling the server
- [ ] Verified by hand on a laptop (mouse) and a tablet (touch)
