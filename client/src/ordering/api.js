// Ordering API (ADR 0002): every rule lives here. The Netlify Function only injects
// the Blobs store and the PIN; tests inject memoryStore().
// Store interface: get(key) -> value | null, set(key, value), delete(key), list(prefix) -> keys.

const BAR_KEY = 'bar';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const empty = (status) => new Response(null, { status });

// ponytail: plain 4-digit PIN without rate limiting, accepted risk (ADR 0002)
const isBarkeeper = (request, pin) => Boolean(pin) && request.headers.get('x-barkeeper-pin') === pin;

const readBody = async (request) => {
  try { return await request.json(); } catch { return null; }
};

export const handleRequest = async (request, { store, pin }) => {
  const { pathname } = new URL(request.url);
  const route = `${request.method} ${pathname.replace(/\/+$/, '')}`;
  const barkeeper = isBarkeeper(request, pin);

  switch (route) {
    case 'GET /api/bar':
      return json({ open: (await store.get(BAR_KEY))?.open === true });

    case 'PUT /api/bar': {
      if (!barkeeper) return empty(401);
      const body = await readBody(request);
      if (typeof body?.open !== 'boolean') return json({ error: 'invalid' }, 400);
      await store.set(BAR_KEY, { open: body.open });
      return json({ open: body.open });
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
