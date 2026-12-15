interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const cacheStore = new Map<string, CacheEntry<unknown>>()
const inFlightStore = new Map<string, Promise<unknown>>()

/**
 * Fetch data with in-memory TTL caching and in-flight Promise deduplication.
 * Concurrent callers requesting the same key share a single network HTTP request.
 */
export function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number,
): Promise<T> {
  const now = Date.now()
  const cached = cacheStore.get(key)
  if (cached && now < cached.expiresAt) {
    return Promise.resolve(cached.value as T)
  }

  const existingPromise = inFlightStore.get(key)
  if (existingPromise) {
    return existingPromise as Promise<T>
  }

  const promise = fetcher()
    .then((result) => {
      cacheStore.set(key, {
        value: result,
        expiresAt: Date.now() + ttlMs,
      })
      return result
    })
    .finally(() => {
      inFlightStore.delete(key)
    })

  inFlightStore.set(key, promise)
  return promise
}

/**
 * Find an unexpired cached value or currently in-flight Promise matching a key predicate.
 * Useful when a component needs a subset (e.g. top 5 recent posts) of an already in-flight page-1 query.
 */
export function findCachedOrInFlight<T>(
  predicate: (key: string) => boolean,
): Promise<T> | null {
  const now = Date.now()
  for (const [key, entry] of cacheStore.entries()) {
    if (now < entry.expiresAt && predicate(key)) {
      return Promise.resolve(entry.value as T)
    }
  }
  for (const [key, promise] of inFlightStore.entries()) {
    if (predicate(key)) {
      return promise as Promise<T>
    }
  }
  return null
}

export function invalidateCacheByPrefix(prefix: string): void {
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key)
    }
  }
  for (const key of inFlightStore.keys()) {
    if (key.startsWith(prefix)) {
      inFlightStore.delete(key)
    }
  }
}

export function clearQueryCache(): void {
  cacheStore.clear()
  inFlightStore.clear()
}
