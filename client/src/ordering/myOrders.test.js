import { inDisplayOrder,  recentEntries, MAX_AGE_MS } from './myOrders';

test('keeps only orders younger than 12 hours, newest first', () => {
  const now = Date.parse('2026-12-15T22:00:00Z');
  const entries = [
    { id: 'yesterday', createdAt: '2026-12-14T21:00:00Z' },
    { id: 'early', createdAt: '2026-12-15T19:00:00Z' },
    { id: 'late', createdAt: '2026-12-15T21:30:00Z' },
    { id: 'just-too-old', createdAt: '2026-12-15T09:59:00Z' },
  ];
  expect(MAX_AGE_MS).toBe(12 * 60 * 60 * 1000);
  expect(recentEntries(entries, now).map(e => e.id)).toEqual(['late', 'early']);
});

test('survives garbage in storage', () => {
  expect(recentEntries(null, Date.now())).toEqual([]);
  expect(recentEntries([{ id: 'x' }, 'nope'], Date.now())).toEqual([]);
});

describe('inDisplayOrder', () => {
  const order = (id, status, createdAt) => ({ id, status, createdAt });

  it('lists done orders first, then open ones, each oldest first', () => {
    const orders = [
      order('open-new', 'pending', '2026-12-15T20:30:00Z'),
      order('done-new', 'done', '2026-12-15T20:20:00Z'),
      order('wip-old', 'wip', '2026-12-15T20:05:00Z'),
      order('done-old', 'done', '2026-12-15T20:00:00Z'),
      order('open-mid', 'pending', '2026-12-15T20:10:00Z'),
    ];
    expect(inDisplayOrder(orders).map(o => o.id)).toEqual(['done-old', 'done-new', 'wip-old', 'open-mid', 'open-new']);
  });
});
