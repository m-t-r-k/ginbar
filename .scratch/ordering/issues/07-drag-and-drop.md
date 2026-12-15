# 07: Drag and drop on the board

Spec: `../spec.md`

**What to build:** Cards on the Service Station board can also be dragged between columns, using the browser's native drag and drop. A drop does exactly what the matching button does, with the same rules and the same rejection hints: a drop that isn't an allowed move (e.g. Pending → Done, or into a taken WIP) is refused. Drop targets highlight while dragging. Buttons keep working.

**Blocked by:** 03

**Status:** done

- [x] Cards are draggable; columns are drop targets with a visible highlight
- [x] A drop triggers the same status change as the matching button, with the same expected-status check
- [x] Disallowed drops are refused visibly without calling the server
- [x] Verified in headless Chrome with dispatched drag events (allowed drops move, refused drops do not reach the server)
- [ ] Operator: try a real mouse drag on the laptop and a touch drag on the tablet (touch drag and drop depends on the browser; the buttons always work)

## Comments

- While dragging, allowed columns get a green dashed outline, refused ones are dimmed.
- `canMove` in the board logic mirrors the server rules and is tested.
