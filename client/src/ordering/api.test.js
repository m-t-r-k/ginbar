import { handleRequest } from './api';
import { memoryStore } from './memoryStore';
import RECIPES from '../data/cocktail-recipes.json';

const PIN = '4711';
const setup = () => {
  const env = { store: memoryStore(), pin: PIN };
  const call = (method, path, { body, pin } = {}) =>
    handleRequest(
      new Request(`http://test${path}`, {
        method,
        headers: { 'content-type': 'application/json', ...(pin ? { 'x-barkeeper-pin': pin } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    );
  const openBar = () => call('PUT', '/api/bar', { body: { open: true }, pin: PIN });
  const order = (body) => call('POST', '/api/orders', { body });
  const allOrders = async () => (await call('GET', '/api/orders', { pin: PIN })).json();
  return { call, openBar, order, allOrders };
};

const ACTIVE_ID = RECIPES.find(r => !r.archived).id;
const OTHER_ACTIVE_ID = RECIPES.filter(r => !r.archived)[1].id;
const ARCHIVED_ID = RECIPES.find(r => r.archived)?.id;

describe('bar state', () => {
  it('is closed when nothing was ever stored', async () => {
    const { call } = setup();
    const res = await call('GET', '/api/bar');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ open: false });
  });

  it('can be opened and closed by the operator', async () => {
    const { call } = setup();
    expect((await call('PUT', '/api/bar', { body: { open: true }, pin: PIN })).status).toBe(200);
    expect(await (await call('GET', '/api/bar')).json()).toEqual({ open: true });
    await call('PUT', '/api/bar', { body: { open: false }, pin: PIN });
    expect(await (await call('GET', '/api/bar')).json()).toEqual({ open: false });
  });

  it('cannot be changed without the right PIN', async () => {
    const { call } = setup();
    expect((await call('PUT', '/api/bar', { body: { open: true } })).status).toBe(401);
    expect((await call('PUT', '/api/bar', { body: { open: true }, pin: '0000' })).status).toBe(401);
    expect(await (await call('GET', '/api/bar')).json()).toEqual({ open: false });
  });
});

describe('PIN check', () => {
  it('accepts the right PIN and rejects a wrong or missing one', async () => {
    const { call } = setup();
    expect((await call('GET', '/api/barkeeper', { pin: PIN })).status).toBe(204);
    expect((await call('GET', '/api/barkeeper', { pin: '1234' })).status).toBe(401);
    expect((await call('GET', '/api/barkeeper')).status).toBe(401);
  });

  it('rejects every PIN when none is configured, and says so on the PIN check', async () => {
    const res = await handleRequest(
      new Request('http://test/api/barkeeper', { headers: { 'x-barkeeper-pin': '' } }),
      { store: memoryStore(), pin: undefined },
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'pin_not_configured' });
  });
});

it('answers unknown routes with 404', async () => {
  const { call } = setup();
  expect((await call('GET', '/api/nope')).status).toBe(404);
});

describe('placing an order', () => {
  it('is rejected while the bar is closed', async () => {
    const { order, allOrders } = setup();
    const res = await order({ items: [{ recipeId: ACTIVE_ID, quantity: 1 }] });
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: 'bar_closed' });
    expect(await allOrders()).toEqual([]);
  });

  it('stores a pending order the operator can read', async () => {
    const { openBar, order, allOrders } = setup();
    await openBar();
    const res = await order({
      items: [{ recipeId: ACTIVE_ID, quantity: 2 }, { recipeId: OTHER_ACTIVE_ID, quantity: 1 }],
      tag: '  Tisch 3 ',
      note: 'little ice',
    });
    expect(res.status).toBe(201);
    const placed = await res.json();
    expect(placed).toMatchObject({
      status: 'pending',
      items: [{ recipeId: ACTIVE_ID, quantity: 2 }, { recipeId: OTHER_ACTIVE_ID, quantity: 1 }],
      tag: 'Tisch 3',
    });
    // There is no note on an order (dropped from the spec); a sent one is ignored
    expect(placed).not.toHaveProperty('note');
    expect(placed.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(Number.isNaN(Date.parse(placed.createdAt))).toBe(false);
    expect(await allOrders()).toEqual([placed]);
  });

  it('works without an Order Tag', async () => {
    const { openBar, order } = setup();
    await openBar();
    const placed = await (await order({ items: [{ recipeId: ACTIVE_ID, quantity: 1 }], tag: '   ' })).json();
    expect(placed).not.toHaveProperty('tag');
  });

  it.each([
    ['no body', undefined],
    ['no items', { items: [] }],
    ['unknown recipe', { items: [{ recipeId: 99999, quantity: 1 }] }],
    ['quantity 0', { items: [{ recipeId: ACTIVE_ID, quantity: 0 }] }],
    ['quantity 21', { items: [{ recipeId: ACTIVE_ID, quantity: 21 }] }],
    ['fractional quantity', { items: [{ recipeId: ACTIVE_ID, quantity: 1.5 }] }],
    ['an Order Tag that is not text', { items: [{ recipeId: ACTIVE_ID, quantity: 1 }], tag: 42 }],
  ])('rejects an order with %s', async (_, body) => {
    const { openBar, order, allOrders } = setup();
    await openBar();
    expect((await order(body)).status).toBe(400);
    expect(await allOrders()).toEqual([]);
  });

  it.runIf(ARCHIVED_ID)('rejects an archived recipe', async () => {
    const { openBar, order } = setup();
    await openBar();
    expect((await order({ items: [{ recipeId: ARCHIVED_ID, quantity: 1 }] })).status).toBe(400);
  });

  it('lists all orders only for the operator', async () => {
    const { call } = setup();
    expect((await call('GET', '/api/orders')).status).toBe(401);
  });
});

describe('moving an order on the board', () => {
  const setupWithOrders = async (count = 2) => {
    const ctx = setup();
    await ctx.openBar();
    const ids = [];
    for (let i = 0; i < count; i++) {
      ids.push((await (await ctx.order({ items: [{ recipeId: ACTIVE_ID, quantity: 1 }] })).json()).id);
    }
    const move = (id, from, to, pin = PIN) => ctx.call('PATCH', `/api/orders/${id}`, { body: { from, to }, pin });
    const statusOf = async (id) => (await ctx.allOrders()).find(o => o.id === id)?.status;
    return { ...ctx, ids, move, statusOf };
  };

  it('follows Pending → WIP → Done and back again', async () => {
    const { ids: [id], move, statusOf } = await setupWithOrders(1);
    const res = await move(id, 'pending', 'wip');
    expect(res.status).toBe(200);
    expect((await res.json()).status).toBe('wip');
    expect((await move(id, 'wip', 'pending')).status).toBe(200);
    expect(await statusOf(id)).toBe('pending');
    await move(id, 'pending', 'wip');
    expect((await move(id, 'wip', 'done')).status).toBe(200);
    expect(await statusOf(id)).toBe('done');
    expect((await move(id, 'done', 'wip')).status).toBe(200);
    expect(await statusOf(id)).toBe('wip');
  });

  it.each([
    ['pending', 'done'],
    ['done', 'pending'],
    ['pending', 'pending'],
    ['wip', 'served'],
  ])('refuses the move %s → %s', async (from, to) => {
    const { ids: [id], move, statusOf } = await setupWithOrders(1);
    if (from !== 'pending') await move(id, 'pending', 'wip');
    if (from === 'done') await move(id, 'wip', 'done');
    const res = await move(id, from, to);
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: 'invalid_move' });
    expect(await statusOf(id)).toBe(from);
  });

  it('allows only one order in WIP', async () => {
    const { ids: [first, second], move, statusOf } = await setupWithOrders(2);
    await move(first, 'pending', 'wip');
    const res = await move(second, 'pending', 'wip');
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: 'wip_taken' });
    expect(await statusOf(second)).toBe('pending');
    await move(first, 'wip', 'done');
    expect((await move(second, 'pending', 'wip')).status).toBe(200);
  });

  it('lets the first click win when two devices move the same order', async () => {
    const { ids: [id], move, statusOf } = await setupWithOrders(1);
    await move(id, 'pending', 'wip');
    const late = await move(id, 'pending', 'wip');
    expect(late.status).toBe(409);
    expect(await late.json()).toEqual({ error: 'stale' });
    expect(await statusOf(id)).toBe('wip');
  });

  it('answers 404 for an order that no longer exists', async () => {
    const { move } = await setupWithOrders(0);
    expect((await move('nope', 'pending', 'wip')).status).toBe(404);
  });

  it('requires the PIN', async () => {
    const { ids: [id], move, statusOf } = await setupWithOrders(1);
    expect((await move(id, 'pending', 'wip', '0000')).status).toBe(401);
    expect(await statusOf(id)).toBe('pending');
  });
});

describe('deleting orders', () => {
  // One order per status: pending, wip, done, plus a second pending one
  const setupBoard = async () => {
    const ctx = setup();
    await ctx.openBar();
    const place = async () => (await (await ctx.order({ items: [{ recipeId: ACTIVE_ID, quantity: 1 }] })).json()).id;
    const [pending, wip, done, pending2] = [await place(), await place(), await place(), await place()];
    const move = (id, from, to) => ctx.call('PATCH', `/api/orders/${id}`, { body: { from, to }, pin: PIN });
    await move(done, 'pending', 'wip');
    await move(done, 'wip', 'done');
    await move(wip, 'pending', 'wip');
    const remaining = async () => (await ctx.allOrders()).map(o => o.id).sort();
    return { ...ctx, ids: { pending, wip, done, pending2 }, remaining };
  };

  it('deletes a single order', async () => {
    const { call, ids, remaining } = await setupBoard();
    expect((await call('DELETE', `/api/orders/${ids.wip}`, { pin: PIN })).status).toBe(204);
    expect(await remaining()).toEqual([ids.pending, ids.done, ids.pending2].sort());
  });

  it('deletes all orders of one status', async () => {
    const { call, ids, remaining } = await setupBoard();
    expect((await call('DELETE', '/api/orders?status=pending', { pin: PIN })).status).toBe(204);
    expect(await remaining()).toEqual([ids.wip, ids.done].sort());
  });

  it('deletes all orders', async () => {
    const { call, remaining } = await setupBoard();
    expect((await call('DELETE', '/api/orders', { pin: PIN })).status).toBe(204);
    expect(await remaining()).toEqual([]);
  });

  it('frees WIP when the WIP order is deleted', async () => {
    const { call, ids } = await setupBoard();
    await call('DELETE', `/api/orders/${ids.wip}`, { pin: PIN });
    const res = await call('PATCH', `/api/orders/${ids.pending}`, { body: { from: 'pending', to: 'wip' }, pin: PIN });
    expect(res.status).toBe(200);
  });

  it('rejects an unknown status', async () => {
    const { call, remaining } = await setupBoard();
    expect((await call('DELETE', '/api/orders?status=served', { pin: PIN })).status).toBe(400);
    expect(await remaining()).toHaveLength(4);
  });

  it('requires the PIN for every delete', async () => {
    const { call, ids, remaining } = await setupBoard();
    expect((await call('DELETE', `/api/orders/${ids.wip}`)).status).toBe(401);
    expect((await call('DELETE', '/api/orders?status=done')).status).toBe(401);
    expect((await call('DELETE', '/api/orders', { pin: '0000' })).status).toBe(401);
    expect(await remaining()).toHaveLength(4);
  });
});

describe('reading orders by id (ordering device)', () => {
  it('returns only the asked-for orders that still exist, without a PIN', async () => {
    const { call, openBar, order } = setup();
    await openBar();
    const place = async () => (await (await order({ items: [{ recipeId: ACTIVE_ID, quantity: 1 }] })).json()).id;
    const [mine, other] = [await place(), await place()];
    await call('PATCH', `/api/orders/${mine}`, { body: { from: 'pending', to: 'wip' }, pin: PIN });
    const res = await call('GET', `/api/order-status?ids=${mine},gone-id`);
    expect(res.status).toBe(200);
    const found = await res.json();
    expect(found.map(o => [o.id, o.status])).toEqual([[mine, 'wip']]);
    expect(found.some(o => o.id === other)).toBe(false);
  });

  it('returns nothing for no ids', async () => {
    const { call } = setup();
    expect(await (await call('GET', '/api/order-status')).json()).toEqual([]);
  });
});

describe('two devices clicking at the same moment', () => {
  const setupPending = async (count) => {
    const ctx = setup();
    await ctx.openBar();
    const ids = [];
    for (let i = 0; i < count; i++) {
      ids.push((await (await ctx.order({ items: [{ recipeId: ACTIVE_ID, quantity: 1 }] })).json()).id);
    }
    const move = (id, from, to) => ctx.call('PATCH', `/api/orders/${id}`, { body: { from, to }, pin: PIN });
    return { ...ctx, ids, move };
  };

  it('never puts two different orders into WIP', async () => {
    const { ids: [a, b], move, allOrders } = await setupPending(2);
    const results = await Promise.all([move(a, 'pending', 'wip'), move(b, 'pending', 'wip')]);
    expect(results.map(r => r.status).sort()).toEqual([200, 409]);
    expect((await allOrders()).filter(o => o.status === 'wip')).toHaveLength(1);
  });

  it('lets only one of two identical clicks through', async () => {
    const { ids: [a], move, allOrders } = await setupPending(1);
    const results = await Promise.all([move(a, 'pending', 'wip'), move(a, 'pending', 'wip')]);
    expect(results.map(r => r.status).sort()).toEqual([200, 409]);
    expect((await allOrders())[0].status).toBe('wip');
  });

  it('frees WIP again after the WIP order is done, moved back or deleted', async () => {
    const { ids: [a, b, c, d], move, call } = await setupPending(4);
    await move(a, 'pending', 'wip');
    await move(a, 'wip', 'done');
    expect((await move(b, 'pending', 'wip')).status).toBe(200);
    await move(b, 'wip', 'pending');
    expect((await move(c, 'pending', 'wip')).status).toBe(200);
    await call('DELETE', `/api/orders/${c}`, { pin: PIN });
    expect((await move(d, 'pending', 'wip')).status).toBe(200);
  });
});

describe('overlong texts', () => {
  it('cuts the Order Tag to its maximum length instead of rejecting', async () => {
    const { openBar, order } = setup();
    await openBar();
    const res = await order({ items: [{ recipeId: ACTIVE_ID, quantity: 1 }], tag: 'x'.repeat(50) });
    expect(res.status).toBe(201);
    const placed = await res.json();
    expect(placed.tag).toBe('x'.repeat(40));
  });
});

it('merges the same recipe listed twice in one order', async () => {
  const { openBar, order } = setup();
  await openBar();
  const placed = await (await order({ items: [
    { recipeId: ACTIVE_ID, quantity: 2 },
    { recipeId: OTHER_ACTIVE_ID, quantity: 1 },
    { recipeId: ACTIVE_ID, quantity: 19 },
  ] })).json();
  expect(placed.items).toEqual([{ recipeId: ACTIVE_ID, quantity: 20 }, { recipeId: OTHER_ACTIVE_ID, quantity: 1 }]);
});

describe('closing the bar', () => {
  it('deletes every order that is not done; done orders stay as history', async () => {
    const { call, openBar, order, allOrders } = setup();
    await openBar();
    const place = async () => (await (await order({ items: [{ recipeId: ACTIVE_ID, quantity: 1 }] })).json()).id;
    const move = (id, from, to) => call('PATCH', `/api/orders/${id}`, { body: { from, to }, pin: PIN });
    const [done, wip, pending] = [await place(), await place(), await place()];
    await move(done, 'pending', 'wip');
    await move(done, 'wip', 'done');
    await move(wip, 'pending', 'wip');

    await call('PUT', '/api/bar', { body: { open: false }, pin: PIN });

    expect((await allOrders()).map(o => o.id)).toEqual([done]);
    expect(pending).toBeDefined();

    // The cleared WIP no longer blocks the next evening
    await openBar();
    const next = await place();
    expect((await move(next, 'pending', 'wip')).status).toBe(200);
  });
});
