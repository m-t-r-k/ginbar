// Pure logic of the Barkeeper View's board (GLOSSARY: Order Status).
import { isAllowedMove } from './rules';

const byCreated = (a, b) => a.createdAt.localeCompare(b.createdAt);

export const boardColumns = (orders) => ({
  pending: orders.filter(o => o.status === 'pending').sort(byCreated),
  wip: orders.filter(o => o.status === 'wip'),
  done: orders.filter(o => o.status === 'done').sort((a, b) => byCreated(b, a)),
});

// At most one order in WIP
export const canStart = (orders) => !orders.some(o => o.status === 'wip');

// Same moves the server allows; used to refuse a drag and drop before calling it
export const canMove = (order, to, orders) =>
  isAllowedMove(order.status, to) && (to !== 'wip' || canStart(orders));

const pad = (n) => String(n).padStart(2, '0');

// "20:14": local time of the order
export const clockTime = (createdAt) => {
  const created = new Date(createdAt);
  return `${pad(created.getHours())}:${pad(created.getMinutes())}`;
};

// "20:14 | +6 min": local time of the order and the time since (no words, so no translation)
export const timeLabel = (createdAt, now = new Date()) => {
  const created = new Date(createdAt);
  const minutes = Math.max(0, Math.floor((now - created) / 60000));
  const since = minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
  return `${clockTime(createdAt)}\u2002|\u2002+${since}`; // en spaces: more air around the bar
};

// True when an order shows up that the previous poll didn't have. `previousIds` is null
// before the first load, so opening the page never rings.
export const hasNewOrders = (previousIds, orders) =>
  previousIds !== null && orders.some(order => !previousIds.includes(order.id));
