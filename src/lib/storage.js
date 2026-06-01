// Simple localStorage wrapper exposed as async functions
// (so the rest of the app can stay agnostic about the storage backend)

export const Store = {
  async get(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val == null ? fallback : JSON.parse(val);
    } catch (e) {
      console.error('Store.get failed', key, e);
      return fallback;
    }
  },
  async set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Store.set failed', key, e);
    }
  },
  async remove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* noop */ }
  },
};
