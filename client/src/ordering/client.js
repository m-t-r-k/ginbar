// Browser side of the ordering API (ADR 0002).

const PIN_KEY = 'barkeeperPin';

export const storedPin = () => {
  try { return window.localStorage.getItem(PIN_KEY) || ''; } catch { return ''; }
};
export const storePin = (pin) => {
  try {
    if (pin) window.localStorage.setItem(PIN_KEY, pin);
    else window.localStorage.removeItem(PIN_KEY);
  } catch { /* private mode: PIN only for this session */ }
};

const request = (method, path, { body, pin } = {}) =>
  fetch(path, {
    method,
    headers: { 'content-type': 'application/json', ...(pin ? { 'x-barkeeper-pin': pin } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

// Without a reachable API (e.g. plain `vite` without Netlify) the bar counts as closed
export const fetchBarState = async () => {
  try {
    const res = await request('GET', '/api/bar');
    return res.ok ? await res.json() : { open: false };
  } catch {
    return { open: false };
  }
};

export const checkPin = async (pin) => (await request('GET', '/api/barkeeper', { pin })).status === 204;

export const setBarOpen = async (open, pin) => {
  const res = await request('PUT', '/api/bar', { body: { open }, pin });
  if (res.status === 401) throw new Error('unauthorized');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

// Resolves to { order } on success, { closed: true } when the bar closed in the meantime
export const placeOrder = async ({ items, tag, note }) => {
  const res = await request('POST', '/api/orders', { body: { items, tag, note } });
  if (res.status === 409) return { closed: true };
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return { order: await res.json() };
};

export const fetchOrders = async (pin) => {
  const res = await request('GET', '/api/orders', { pin });
  if (res.status === 401) throw new Error('unauthorized');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

// Resolves to the moved order, or { error } ('stale' | 'wip_taken' | 'invalid_move' | 'gone')
export const moveOrder = async (id, from, to, pin) => {
  const res = await request('PATCH', `/api/orders/${encodeURIComponent(id)}`, { body: { from, to }, pin });
  if (res.status === 401) throw new Error('unauthorized');
  if (res.status === 404) return { error: 'gone' };
  if (res.status === 409) return res.json();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

// Deletes one order (id), all orders of a status ({ status }), or all orders ({})
export const deleteOrders = async ({ id, status } = {}, pin) => {
  const path = id ? `/api/orders/${encodeURIComponent(id)}` : status ? `/api/orders?status=${status}` : '/api/orders';
  const res = await request('DELETE', path, { pin });
  if (res.status === 401) throw new Error('unauthorized');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
};

// Public: current state of the given orders; deleted ones are simply missing
export const fetchOrderStatus = async (ids) => {
  if (ids.length === 0) return [];
  const res = await request('GET', `/api/order-status?ids=${ids.map(encodeURIComponent).join(',')}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};
