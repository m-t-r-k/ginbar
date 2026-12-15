// Ordering API (ADR 0002): every rule lives here. The Netlify Function only injects
// the Blobs store and the PIN; tests inject memoryStore() (same store interface, see there).

import RECIPES from '../data/cocktail-recipes.json';
import { getActiveRecipes } from '../components/BarMenuList/cocktailLogic.js';
import { isAllowedMove, MAX_QUANTITY, MAX_TAG, ORDER_STATUSES } from './rules.js';

const BAR_KEY = 'bar';
const ORDER_PREFIX = 'order/';
// Holds { id } of the order that last entered WIP; makes "at most one WIP" race-free
const WIP_LOCK_KEY = 'wip-lock';
const ACTIVE_RECIPE_IDS = new Set(getActiveRecipes(RECIPES).map(recipe => recipe.id));

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const empty = (status) => new Response(null, { status });

// ponytail: plain 4-digit PIN without rate limiting, accepted risk (ADR 0002)
const isBarkeeper = (request, pin) => Boolean(pin) && request.headers.get('x-barkeeper-pin') === pin;

const readBody = async (request) => {
  try { return await request.json(); } catch { return null; }
};

const optionalText = (value, max) => {
  if (value === undefined || value === null) return { ok: true };
  if (typeof value !== 'string') return { ok: false };
  // Capped, not rejected: the form already limits the length
  const text = value.trim().slice(0, max).trim();
  return { ok: true, text: text || undefined };
};

// The same recipe listed twice becomes one line (capped like a single line)
const mergeItems = (items) => {
  const quantities = new Map();
  items.forEach(({ recipeId, quantity }) => quantities.set(recipeId, Math.min((quantities.get(recipeId) ?? 0) + quantity, MAX_QUANTITY)));
  return [...quantities].map(([recipeId, quantity]) => ({ recipeId, quantity }));
};

// Returns the order fields, or null when the body is not a valid order
const parseOrder = (body) => {
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0) return null;
  const validItems = items.every(item =>
    ACTIVE_RECIPE_IDS.has(item?.recipeId)
    && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= MAX_QUANTITY);
  const tag = optionalText(body.tag, MAX_TAG);
  if (!validItems || !tag.ok) return null;
  return {
    items: mergeItems(items),
    ...(tag.text && { tag: tag.text }),
  };
};

// Claims the single WIP slot for order `id`. Conditional writes on the lock make sure
// two devices starting two orders at once can't both win.
const claimWip = async (store, id) => {
  const lock = await store.getEntry(WIP_LOCK_KEY);
  if (!lock) {
    // No lock yet (first start ever): fall back to looking at the orders themselves
    if ((await readAllOrders(store)).some(other => other.status === 'wip' && other.id !== id)) return false;
    return store.set(WIP_LOCK_KEY, { id }, { onlyIfNew: true });
  }
  // The lock is only taken while its order is still in WIP (done, moved back or deleted frees it)
  const holder = await store.get(ORDER_PREFIX + lock.value.id);
  if (holder?.status === 'wip' && holder.id !== id) return false;
  return store.set(WIP_LOCK_KEY, { id }, { onlyIfMatch: lock.etag });
};

const moveOrder = async (store, id, body) => {
  const { from, to } = body ?? {};
  if (!isAllowedMove(from, to)) return json({ error: 'invalid_move' }, 409);
  const entry = await store.getEntry(ORDER_PREFIX + id);
  if (!entry) return empty(404);
  if (entry.value.status !== from) return json({ error: 'stale' }, 409);
  if (to === 'wip' && !(await claimWip(store, id))) return json({ error: 'wip_taken' }, 409);
  const moved = { ...entry.value, status: to };
  // First click wins: the write fails if another device changed the order meanwhile
  if (!(await store.set(ORDER_PREFIX + id, moved, { onlyIfMatch: entry.etag }))) return json({ error: 'stale' }, 409);
  return json(moved);
};

// Deletes every order, or only those with the given status
const deleteOrders = async (store, status) => {
  if (status !== null && !ORDER_STATUSES.includes(status)) return json({ error: 'invalid' }, 400);
  const doomed = (await readAllOrders(store)).filter(order => status === null || order.status === status);
  await Promise.all(doomed.map(order => store.delete(ORDER_PREFIX + order.id)));
  return empty(204);
};

const isBarOpen = async (store) => (await store.get(BAR_KEY))?.open === true;

const readAllOrders = async (store) => {
  const keys = await store.list(ORDER_PREFIX);
  return (await Promise.all(keys.map(key => store.get(key)))).filter(Boolean);
};

export const handleRequest = async (request, { store, pin }) => {
  const { pathname, searchParams } = new URL(request.url);
  const route = `${request.method} ${pathname.replace(/\/+$/, '')}`;
  const barkeeper = isBarkeeper(request, pin);
  const orderId = pathname.match(/^\/api\/orders\/([^/]+)\/?$/)?.[1];

  if (orderId) {
    if (!barkeeper) return empty(401);
    if (request.method === 'PATCH') return moveOrder(store, orderId, await readBody(request));
    if (request.method === 'DELETE') {
      await store.delete(ORDER_PREFIX + orderId);
      return empty(204);
    }
    return empty(404);
  }

  switch (route) {
    case 'GET /api/bar':
      return json({ open: await isBarOpen(store) });

    case 'PUT /api/bar': {
      if (!barkeeper) return empty(401);
      const body = await readBody(request);
      if (typeof body?.open !== 'boolean') return json({ error: 'invalid' }, 400);
      await store.set(BAR_KEY, { open: body.open });
      // Closing the bar ends the evening: unfinished orders go, done ones stay as history.
      // The WIP lock needs no reset, it is free once its order is gone.
      if (!body.open) {
        const unfinished = (await readAllOrders(store)).filter(order => order.status !== 'done');
        await Promise.all(unfinished.map(order => store.delete(ORDER_PREFIX + order.id)));
      }
      return json({ open: body.open });
    }

    case 'POST /api/orders': {
      if (!(await isBarOpen(store))) return json({ error: 'bar_closed' }, 409);
      const fields = parseOrder(await readBody(request));
      if (!fields) return json({ error: 'invalid' }, 400);
      const order = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: 'pending', ...fields };
      await store.set(ORDER_PREFIX + order.id, order);
      return json(order, 201);
    }

    case 'GET /api/orders':
      if (!barkeeper) return empty(401);
      return json(await readAllOrders(store));

    case 'DELETE /api/orders':
      if (!barkeeper) return empty(401);
      return deleteOrders(store, searchParams.get('status'));

    // Public: the ordering device asks for its own orders by their unguessable ids
    case 'GET /api/order-status': {
      const ids = (searchParams.get('ids') || '').split(',').filter(Boolean).slice(0, 50);
      const found = await Promise.all(ids.map(id => store.get(ORDER_PREFIX + id)));
      return json(found.filter(Boolean));
    }

    case 'GET /api/barkeeper':
      // A missing BARKEEPER_PIN must not look like a wrong PIN
      if (!pin) return json({ error: 'pin_not_configured' }, 503);
      return empty(barkeeper ? 204 : 401);

    default:
      return empty(404);
  }
};
