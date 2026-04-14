import { useCallback, useRef, useState, useEffect } from 'react';

/**
 * Simple in-memory cache for API responses.
 * Provides stale-while-revalidate behavior.
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

const DEFAULT_TTL = 2 * 60 * 1000; // 2 minutes

/** Get a cached value if it exists and is still fresh. */
export function getCached<T>(key: string, ttl = DEFAULT_TTL): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > ttl) return null;
  return entry.data as T;
}

/** Set a value in the cache. */
export function setCache<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/** Remove from cache. */
export function invalidateCache(keyOrPattern: string): void {
  if (keyOrPattern.includes('*')) {
    const prefix = keyOrPattern.replace('*', '');
    for (const key of cache.keys()) {
      if (key.startsWith(prefix)) cache.delete(key);
    }
  } else {
    cache.delete(keyOrPattern);
  }
}

/** Clear complete cache. */
export function clearCache(): void {
  cache.clear();
}

// ─── React Hook ─────────────────────────────────────────────

interface UseApiCacheOptions<T> {
  /** Unique cache key */
  key: string;
  /** Async function that fetches data */
  fetcher: () => Promise<T>;
  /** Time in ms data is considered fresh (default: 2 min) */
  ttl?: number;
  /** Auto-fetch on mount (default: true) */
  autoFetch?: boolean;
  /** Enable background refetch when cache is stale (default: true) */
  silentRefresh?: boolean;
}

/**
 * Hook that provides stale-while-revalidate caching for API calls.
 * Returns cached data immediately, then updates in the background.
 */
export function useApiCache<T>({
  key,
  fetcher,
  ttl = DEFAULT_TTL,
  autoFetch = true,
  silentRefresh = true,
}: UseApiCacheOptions<T>) {
  const cached = getCached<T>(key, ttl);
  const [data, setData] = useState<T | null>(cached);
  const [loading, setLoading] = useState(!cached && autoFetch);
  const [error, setError] = useState<Error | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const refresh = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError(null);
      try {
        const result = await fetcherRef.current();
        setData(result);
        setCache(key, result);
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)));
        // On error, keep stale data if available
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [key],
  );

  useEffect(() => {
    if (!autoFetch) return;

    if (cached) {
      // Data from cache — do silent background refresh if stale
      if (silentRefresh) {
        const entry = cache.get(key);
        const age = entry ? Date.now() - entry.timestamp : Infinity;
        if (age > ttl * 0.5) {
          // Refresh in background when cache is > 50% of TTL
          refresh(true);
        }
      }
    } else {
      refresh(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { data, loading, error, refresh };
}
