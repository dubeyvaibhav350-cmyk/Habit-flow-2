// storage.js
// Drop-in replacement for the Claude artifact "window.storage" API, backed by
// the browser's real localStorage so the app works as a standalone PWA.
// Keeps the same async get/set/delete/list shape the app was written against.

const PREFIX = "habitflow:";

function withPrefix(key) {
  return PREFIX + key;
}

const storage = {
  /**
   * @param {string} key
   * @returns {Promise<{key:string, value:string, shared:boolean} | null>}
   */
  async get(key) {
    try {
      const raw = window.localStorage.getItem(withPrefix(key));
      if (raw === null || raw === undefined) return null;
      return { key, value: raw, shared: false };
    } catch (err) {
      console.error("storage.get failed:", err);
      return null;
    }
  },

  /**
   * @param {string} key
   * @param {string} value
   * @returns {Promise<{key:string, value:string, shared:boolean} | null>}
   */
  async set(key, value) {
    try {
      window.localStorage.setItem(withPrefix(key), value);
      return { key, value, shared: false };
    } catch (err) {
      console.error("storage.set failed (localStorage may be full or blocked):", err);
      return null;
    }
  },

  /**
   * @param {string} key
   * @returns {Promise<{key:string, deleted:boolean, shared:boolean} | null>}
   */
  async delete(key) {
    try {
      window.localStorage.removeItem(withPrefix(key));
      return { key, deleted: true, shared: false };
    } catch (err) {
      console.error("storage.delete failed:", err);
      return null;
    }
  },

  /**
   * @param {string} [prefix]
   * @returns {Promise<{keys:string[], prefix:string, shared:boolean} | null>}
   */
  async list(prefix = "") {
    try {
      const keys = [];
      const scanPrefix = withPrefix(prefix);
      for (let i = 0; i < window.localStorage.length; i++) {
        const fullKey = window.localStorage.key(i);
        if (fullKey && fullKey.startsWith(scanPrefix)) {
          keys.push(fullKey.slice(PREFIX.length));
        }
      }
      return { keys, prefix, shared: false };
    } catch (err) {
      console.error("storage.list failed:", err);
      return null;
    }
  },
};

export default storage;
