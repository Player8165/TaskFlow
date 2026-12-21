const store = new Map();

export function getCached(key) {
  return store.get(key);
}

export function setCached(key, value) {
  store.set(key, value);
}

export function invalidatePrefix(prefix) {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export function clearCache() {
  store.clear();
}
