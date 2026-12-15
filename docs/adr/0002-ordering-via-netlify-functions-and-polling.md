# Ordering runs on Netlify Functions and Blobs, with polling instead of push

Ordering is the first feature that needs a live backend, because the site is otherwise a static build on Netlify. We keep it inside the existing Netlify site: Netlify Functions take orders and Netlify Blobs store them. The Barkeeper View and the ordering device poll every few seconds, so there is no realtime connection. This adds no second service, account or set of keys, and polling only while the Barkeeper View is open is a few hundred tiny requests per evening.

## Considered Options

- **A realtime service (Supabase, Firebase, Ably):** rejected for now. It would give instant updates, but at the cost of a second service to set up and maintain.
- **Web Push to the operator's phone:** rejected. It is not needed, because the operator works from the open Barkeeper View, and on iOS it only works when the page is installed to the home screen.
- **A self-hosted server:** rejected. It would be another machine to maintain and keep online.

## Consequences

- New orders appear with a delay of a few seconds. Switch to a realtime service if that delay becomes a real annoyance.
- The Barkeeper View is protected by a single 4-digit PIN. A bot could guess it, but the worst it could do is open or close the bar or tick off orders, which is an accepted risk.
- Blobs survive redeploys, so past orders stay stored and can feed statistics later.
- "At most one order in WIP" and "first click wins" rely on the Blobs' conditional writes, which the hosted service applies atomically. The local Blobs emulator of the Netlify CLI checks and writes in separate steps, so simultaneous clicks can both win locally; that race can only be checked against a real deploy.
