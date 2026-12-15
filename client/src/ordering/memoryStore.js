// In-memory stand-in for the Netlify Blobs store, used by the tests. Same interface:
// get(key) -> value | null, getEntry(key) -> { value, etag } | null,
// set(key, value, { onlyIfMatch, onlyIfNew }) -> true when written, delete(key), list(prefix) -> keys.
export const memoryStore = () => {
  const data = new Map();
  let version = 0;
  return {
    get: async (key) => (data.has(key) ? structuredClone(data.get(key).value) : null),
    getEntry: async (key) => (data.has(key) ? structuredClone(data.get(key)) : null),
    set: async (key, value, { onlyIfMatch, onlyIfNew } = {}) => {
      if (onlyIfNew && data.has(key)) return false;
      if (onlyIfMatch !== undefined && data.get(key)?.etag !== onlyIfMatch) return false;
      data.set(key, { value: structuredClone(value), etag: String(++version) });
      return true;
    },
    delete: async (key) => { data.delete(key); },
    list: async (prefix) => [...data.keys()].filter(key => key.startsWith(prefix)),
  };
};
