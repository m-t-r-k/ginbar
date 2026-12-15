// Orders placed from this device: ids + creation time in local storage, no account (spec: ordering).
const STORAGE_KEY = 'myOrders';
export const MAX_AGE_MS = 12 * 60 * 60 * 1000;

const isEntry = (e) => typeof e?.id === 'string' && !Number.isNaN(Date.parse(e?.createdAt));

// Entries younger than 12 hours, newest first
export const recentEntries = (entries, now) => (Array.isArray(entries) ? entries : [])
  .filter(isEntry)
  .filter(e => now - Date.parse(e.createdAt) < MAX_AGE_MS)
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

const write = (entries) => {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch { /* private mode */ }
};

export const readMyOrders = () => {
  let stored = null;
  try { stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY)); } catch { /* unreadable: start fresh */ }
  const recent = recentEntries(stored, Date.now());
  write(recent);
  return recent;
};

export const rememberOrder = ({ id, createdAt }) => write([{ id, createdAt }, ...readMyOrders()]);

// Keep only the ids the server still knows (deleted orders disappear)
export const keepOnly = (ids) => write(readMyOrders().filter(e => ids.includes(e.id)));

// "Your orders": done orders first, then the open ones (Pending and WIP); each group oldest first
export const inDisplayOrder = (orders) => [...orders].sort((a, b) =>
  (b.status === 'done') - (a.status === 'done') || a.createdAt.localeCompare(b.createdAt));
