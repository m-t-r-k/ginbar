import { getStore } from '@netlify/blobs';
import { handleRequest } from '../../src/ordering/api.js';

// Thin adapter (ADR 0002): Netlify Blobs as the store, the PIN from the environment.
// Strong consistency, otherwise a new order may take up to a minute to show on the board.
const blobsStore = () => {
  const store = getStore({ name: 'ordering', consistency: 'strong' });
  return {
    get: (key) => store.get(key, { type: 'json' }),
    set: (key, value) => store.setJSON(key, value),
    delete: (key) => store.delete(key),
    list: async (prefix) => (await store.list({ prefix })).blobs.map(blob => blob.key),
  };
};

export default (request) => handleRequest(request, { store: blobsStore(), pin: process.env.BARKEEPER_PIN });

export const config = { path: '/api/*' };
