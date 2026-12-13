const memoryFallback = new Map<string, string>();

export async function loadSetting(key: string): Promise<string | null> {
  try {
    if (window.pillowfort?.storage?.getItem) {
      const val = await Promise.race([
        window.pillowfort.storage.getItem(key),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (val !== null) return val;
    }
  } catch {
    // ignore platform storage errors
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

export async function saveSetting(key: string, value: string): Promise<void> {
  memoryFallback.set(key, value);
  try {
    if (window.pillowfort?.storage?.setItem) {
      await window.pillowfort.storage.setItem(key, value);
      return;
    }
  } catch {
    // ignore
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // sandboxed iframe fallback already stored in memoryFallback
  }
}
