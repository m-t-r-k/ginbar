# 01: Service Station with PIN and the "Bar open" switch (tracer bullet)

Spec: `../spec.md` · ADR: `docs/adr/0002-ordering-via-netlify-functions-and-polling.md`

**What to build:** The operator opens `/service-station/` on the live site (not linked anywhere), enters the 4-digit PIN and sees a "Bar open" switch. Flipping it is stored on the server and survives reloads and redeploys. The bar is closed when nothing was ever stored. A wrong PIN is rejected with a clear message, and the right one is remembered on the device. The Bar Menu reads the bar state on load (no visible change yet). This ticket sets up everything later tickets build on: Netlify config with a functions directory, an `/api/*` route next to the SPA fallback, Netlify Blobs, the PIN as a Netlify environment variable, local development through the Netlify CLI, and the orders module with its store interface and an in-memory store for tests.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Netlify config in the repo declares the functions; `/api/*` reaches the functions; page routes still fall back to the SPA
- [ ] Local development runs functions and Blobs through the Netlify CLI; how to start it is documented in the README or package scripts
- [ ] Orders module exposes read and set bar state against an injected store; bar state defaults to closed when missing
- [ ] Barkeeper operations require the PIN (request header) and reject a missing or wrong PIN with 401; the PIN comes from an environment variable
- [ ] `/service-station/` route exists, is not linked from the navigation and is disallowed in `robots.txt`
- [ ] PIN entry screen; a successful PIN is stored on the device; a stored PIN that stops working (PIN changed) brings the PIN screen back
- [ ] "Bar open" switch shows the server state and changes it
- [ ] The Bar Menu fetches the bar state on load; the page looks unchanged
- [ ] Tests (in-memory store): bar state default closed, set and read back, PIN required / wrong / right
- [ ] All existing tests pass
- [ ] Verified by hand: locally via Netlify CLI, and the operator sets the PIN environment variable in Netlify before the first deploy
