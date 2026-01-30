/**
 * Caching system for Canvas and Gradescope API responses
 * Compatible with Cloudflare Workers runtime
 */
interface CacheConfig {
    courses: number;
    modules: number;
    module_items: number;
    file_urls: number;
    assignments: number;
    gradescope_courses: number;
    gradescope_assignments: number;
    gradescope_submissions: number;
}
/**
 * In-memory cache for Workers
 * Note: This cache is per-isolate and will be cleared on worker restart
 * For persistent caching, use KV namespace
 */
export declare class WorkerCache {
    private storage;
    /**
     * Get an item from cache if it exists and is not expired
     */
    get<T>(cacheType: keyof CacheConfig, key?: string): T | null;
    /**
     * Store an item in cache with current timestamp
     */
    set<T>(cacheType: keyof CacheConfig, value: T, key?: string): void;
    /**
     * Clear all cache entries
     */
    clear(): void;
    /**
     * Clear specific cache type
     */
    clearType(cacheType: keyof CacheConfig): void;
    /**
     * Get cache statistics for debugging
     */
    getStats(): {
        totalEntries: number;
        cacheTypes: Record<string, number>;
    };
}
export declare const cache: WorkerCache;
export type { CacheConfig };
//# sourceMappingURL=cache.d.ts.map