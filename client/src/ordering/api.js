// Ordering API (ADR 0002): every rule lives here. The Netlify Function only injects
// the Blobs store and the PIN; tests inject memoryStore().
// Store interface: get(key) -> value | null, set(key, value), delete(key), list(prefix) -> keys.

import RECIPES from '../data/cocktail-recipes.json';
import { getActiveRecipes } from '../components/BarMenuList/cocktailLogic.js';

const BAR_KEY = 'bar';
const ORDER_PREFIX = 'order/';
const MAX_QUANTITY = 20;
const MAX_TAG = 40;
const MAX_NOTE = 200;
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
  const text = value.trim();
  if (text.length > max) return { ok: false };
  return { ok: true, text: text || undefined };
};

// Returns the order fields, or null when the body is not a valid order
const parseOrder = (body) => {
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0) return null;
  const validItems = items.every(item =>
    ACTIVE_RECIPE_IDS.has(item?.recipeId)
    && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= MAX_QUANTITY);
  const tag = optionalText(body.tag, MAX_TAG);
  const note = optionalText(body.note, MAX_NOTE);
  if (!validItems || !tag.ok || !note.ok) return null;
  return {
    items: items.map(({ recipeId, quantity }) => ({ recipeId, quantity })),
    ...(tag.text && { tag: tag.text }),
    ...(note.text && { note: note.text }),
  };
};

// Order Status moves the board allows (GLOSSARY: Order Status)
const ALLOWED_MOVES = new Set(['pending>wip', 'wip>done', 'wip>pending', 'done>wip']);

// ponytail: check-then-write without a lock; two devices within the same few ms could both win.
// Fine for one bar; switch to Blobs' conditional writes (onlyIfMatch) if it ever matters.
const moveOrder = async (store, id, body) => {
  const { from, to } = body ?? {};
  if (!ALLOWED_MOVES.has(`${from}>${to}`)) return json({ error: 'invalid_move' }, 409);
  const order = await store.get(ORDER_PREFIX + id);
  if (!order) return empty(404);
  if (order.status !== from) return json({ error: 'stale' }, 409);
  if (to === 'wip' && (await readAllOrders(store)).some(other => other.status === 'wip')) {
    return json({ error: 'wip_taken' }, 409);
  }
  const moved = { ...order, status: to };
  await store.set(ORDER_PREFIX + id, moved);
  return json(moved);
};

const STATUSES = new Set(['pending', 'wip', 'done']);

// Deletes every order, or only those with the given status
const deleteOrders = async (store, status) => {
  if (status !== null && !STATUSES.has(status)) return json({ error: 'invalid' }, 400);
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
      return empty(barkeeper ? 204 : 401);

    default:
      return empty(404);
  }
};

export const memoryStore = () => {
  const data = new Map();
  return {
    get: async (key) => (data.has(key) ? structuredClone(data.get(key)) : null),
    set: async (key, value) => { data.set(key, structuredClone(value)); },
    delete: async (key) => { data.delete(key); },
    list: async (prefix) => [...data.keys()].filter(key => key.startsWith(prefix)),
  };
};
