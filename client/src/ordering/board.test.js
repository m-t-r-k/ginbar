import { boardColumns, canMove, canStart, hasNewOrders, timeLabel } from './board';

const at = (h, m) => new Date(2026, 11, 15, h, m).toISOString();
const order = (id, status, createdAt) => ({ id, status, createdAt, items: [] });

describe('board columns', () => {
  const orders = [
    order('late', 'pending', at(20, 30)),
    order('early', 'pending', at(20, 0)),
    order('served-first', 'done', at(19, 0)),
    order('served-last', 'done', at(19, 30)),
    order('mixing', 'wip', at(20, 10)),
  ];

  it('shows Pending oldest first and Done newest first', () => {
    const { pending, wip, done } = boardColumns(orders);
    expect(pending.map(o => o.id)).toEqual(['early', 'late']);
    expect(wip.map(o => o.id)).toEqual(['mixing']);
    expect(done.map(o => o.id)).toEqual(['served-last', 'served-first']);
  });

  it('allows Start only while WIP is free', () => {
    expect(canStart(orders)).toBe(false);
    expect(canStart(orders.filter(o => o.status !== 'wip'))).toBe(true);
    expect(canStart([])).toBe(true);
  });
});

describe('time label', () => {
  it('shows the order time and how long ago it was placed', () => {
    const now = new Date(2026, 11, 15, 20, 20, 30);
    expect(timeLabel(at(20, 14), now)).toBe('20:14\u2002|\u2002+6 min');
    expect(timeLabel(at(20, 20), now)).toBe('20:20\u2002|\u2002+0 min');
    expect(timeLabel(at(18, 5), now)).toBe('18:05\u2002|\u2002+2 h 15 min');
  });
});

describe('drop rules (same as the buttons)', () => {
  const pending = order('p', 'pending', at(20, 0));
  const wip = order('w', 'wip', at(20, 5));
  const done = order('d', 'done', at(19, 0));

  it('allows the button moves while WIP is free', () => {
    const board = [pending, done];
    expect(canMove(pending, 'wip', board)).toBe(true);
    expect(canMove(done, 'wip', board)).toBe(true);
    expect(canMove(wip, 'done', [wip])).toBe(true);
    expect(canMove(wip, 'pending', [wip])).toBe(true);
  });

  it('refuses moves into a taken WIP, skipped steps and drops on the own column', () => {
    const board = [pending, wip, done];
    expect(canMove(pending, 'wip', board)).toBe(false);
    expect(canMove(done, 'wip', board)).toBe(false);
    expect(canMove(pending, 'done', board)).toBe(false);
    expect(canMove(done, 'pending', board)).toBe(false);
    expect(canMove(pending, 'pending', board)).toBe(false);
  });
});

describe('new order sound', () => {
  const a = order('a', 'pending', at(20, 0));
  const b = order('b', 'pending', at(20, 1));

  it('stays silent on the first load', () => {
    expect(hasNewOrders(null, [a, b])).toBe(false);
  });

  it('rings when an order appears that was not there before', () => {
    expect(hasNewOrders(['a'], [a, b])).toBe(true);
  });

  it('stays silent when orders only move or disappear', () => {
    expect(hasNewOrders(['a', 'b'], [{ ...a, status: 'wip' }, b])).toBe(false);
    expect(hasNewOrders(['a', 'b'], [a])).toBe(false);
  });
});
