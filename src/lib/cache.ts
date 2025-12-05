import NodeCache from 'node-cache';

// Cache TTL in seconds (10 minutes)
const CACHE_TTL = 600;

// Initialize cache with standard TTL and check period
const cache = new NodeCache({
  stdTTL: CACHE_TTL,
  checkperiod: 120, // Check for expired keys every 2 minutes
  useClones: false, // Don't clone objects (better performance)
});

/**
 * Generate a cache key for a GitHub username
 */
export function getCacheKey(username: string): string {
  return `github:${username.toLowerCase()}`;
}

/**
 * Get cached data for a key
 */
export function getCached<T>(key: string): T | undefined {
  return cache.get<T>(key);
}

/**
 * Set data in cache
 */
export function setCache<T>(key: string, data: T): void {
  cache.set(key, data);
}

/**
 * Check if a key exists in cache
 */
export function hasCache(key: string): boolean {
  return cache.has(key);
}

/**
 * Delete a key from cache
 */
export function deleteCache(key: string): void {
  cache.del(key);
}

/**
 * Get cache statistics
 */
export function getCacheStats(): NodeCache.Stats {
  return cache.getStats();
}

/**
 * Flush all cache entries
 */
export function flushCache(): void {
  cache.flushAll();
}

export default cache;
