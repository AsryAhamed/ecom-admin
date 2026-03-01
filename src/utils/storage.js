const SCHEMA_VERSION = '1.0.0';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(`nexadmin_${key}`);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(`nexadmin_${key}`, JSON.stringify(value)); } catch {}
  },
  remove(key) { localStorage.removeItem(`nexadmin_${key}`); },
  reset() {
    Object.keys(localStorage)
      .filter(k => k.startsWith('nexadmin_'))
      .forEach(k => localStorage.removeItem(k));
  },
  version() {
    const v = this.get('__version__');
    if (v !== SCHEMA_VERSION) {
      this.reset();
      this.set('__version__', SCHEMA_VERSION);
    }
  }
};
