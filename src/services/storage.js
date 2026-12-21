import { createSeedData } from '../data/seedData';

const STORAGE_KEY = 'brightnotes_demo_store_v1';
const SESSION_KEY = 'brightnotes_demo_session_v1';

/**
 * Local demo storage layer backed by browser localStorage.
 * IMPORTANT: localStorage is ONLY for demonstration and is NOT production-secure.
 * Replace this module with Cloudflare Workers + D1 fetch calls for production.
 */
export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveStore(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.notes) || !Array.isArray(parsed.users)) {
      const seed = createSeedData();
      saveStore(seed);
      return seed;
    }
    return parsed;
  } catch {
    return createSeedData();
  }
}

export function saveStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Handle quota exceeded gracefully without crashing UI
  }
  return data;
}

export function resetStore() {
  const fresh = createSeedData();
  saveStore(fresh);
  return fresh;
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(userId) {
  try {
    if (!userId) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ userId, loggedInAt: new Date().toISOString() }));
    }
  } catch {
    // Ignore storage issues
  }
}
