/**
 * IndexedDB binary store for demo PDF uploads and payment screenshot blobs.
 * Mirrors future Cloudflare R2 private object storage keys (`private-notes/...`, `payment-proofs/...`)
 * without exhausting browser localStorage quota.
 */

const DB_NAME = 'brightnotes_blobs_v1';
const STORE_NAME = 'files';
const memoryFallback = new Map();

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export const blobStore = {
  async put(key, blob) {
    memoryFallback.set(key, blob);
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(blob, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Gracefully keep in memory fallback during private browsing restrictions
    }
    return key;
  },

  async get(key) {
    if (!key) return null;
    try {
      const db = await openDb();
      const result = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (result) return result;
    } catch {
      // Fall through to memory map
    }
    return memoryFallback.get(key) || null;
  },

  async remove(key) {
    if (!key) return;
    memoryFallback.delete(key);
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Ignore cleanup errors
    }
  },

  async clearAll() {
    memoryFallback.clear();
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Ignore
    }
  },
};
