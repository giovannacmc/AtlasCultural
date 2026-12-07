type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

export class MemoryCache {
  private entries = new Map<string, CacheEntry<unknown>>();

  get<T>(key: string): T | undefined {
    const entry = this.entries.get(key);

    if (!entry) {
      return undefined;
    }

    if (Date.now() > entry.expiresAt) {
      this.entries.delete(key);
      return undefined;
    }

    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlInSeconds: number) {
    this.entries.set(key, {
      value,
      expiresAt: Date.now() + ttlInSeconds * 1000,
    });
  }

  async remember<T>(key: string, ttlInSeconds: number, loadValue: () => Promise<T>): Promise<T> {
    const cachedValue = this.get<T>(key);

    if (cachedValue !== undefined) {
      return cachedValue;
    }

    const freshValue = await loadValue();
    this.set(key, freshValue, ttlInSeconds);
    return freshValue;
  }
}

export const cache = new MemoryCache();
