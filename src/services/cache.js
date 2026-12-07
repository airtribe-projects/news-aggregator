// In-memory cache with time-to-live, stale fallback and request de-duplication.
// The methods are async so this can later be swapped for Redis or similar
// without changing callers.
class TtlCache {
    constructor({ ttlMs, maxEntries = 200 }) {
        this.ttlMs = ttlMs;
        this.maxEntries = maxEntries;
        this.entries = new Map(); // key -> { value, storedAt, lastAccessedAt, meta }
        this.inFlight = new Map(); // key -> Promise, so concurrent misses share one load
    }

    // Returns { value, fresh, storedAt } or undefined. Expired entries are still
    // returned (fresh: false) so callers can fall back to them if a reload fails.
    async get(key) {
        const entry = this.entries.get(key);
        if (!entry) return undefined;
        entry.lastAccessedAt = Date.now();
        return {
            value: entry.value,
            fresh: Date.now() - entry.storedAt < this.ttlMs,
            storedAt: entry.storedAt,
        };
    }

    async set(key, value, meta) {
        const existing = this.entries.get(key);
        this.entries.delete(key); // re-insert so Map order = least recently stored first
        this.entries.set(key, {
            value,
            storedAt: Date.now(),
            lastAccessedAt: existing ? existing.lastAccessedAt : Date.now(),
            meta: meta || (existing && existing.meta),
        });
        while (this.entries.size > this.maxEntries) {
            this.entries.delete(this.entries.keys().next().value);
        }
    }

    /**
     * Returns the cached value if fresh; otherwise runs loader() and caches its result.
     * If loader() fails and a stale value exists, returns the stale value instead.
     * meta is stored with the entry (used by the background refresher to re-run the load).
     * Resolves to { value, cached, stale, storedAt }.
     */
    async getOrLoad(key, loader, meta) {
        const hit = await this.get(key);
        if (hit && hit.fresh) {
            return { value: hit.value, cached: true, stale: false, storedAt: hit.storedAt };
        }

        try {
            const value = await this.load(key, loader, meta);
            return { value, cached: false, stale: false, storedAt: Date.now() };
        } catch (err) {
            if (hit) {
                return { value: hit.value, cached: true, stale: true, storedAt: hit.storedAt };
            }
            throw err;
        }
    }

    // Runs loader() once per key at a time and stores the result.
    async load(key, loader, meta) {
        if (this.inFlight.has(key)) return this.inFlight.get(key);

        const promise = (async () => {
            try {
                const value = await loader();
                await this.set(key, value, meta);
                return value;
            } finally {
                this.inFlight.delete(key);
            }
        })();
        this.inFlight.set(key, promise);
        return promise;
    }

    // Entries read within the last `withinMs`, most recently read first.
    async recentlyUsed(withinMs) {
        const cutoff = Date.now() - withinMs;
        return [...this.entries.entries()]
            .filter(([, e]) => e.lastAccessedAt >= cutoff)
            .sort((a, b) => b[1].lastAccessedAt - a[1].lastAccessedAt)
            .map(([key, e]) => ({ key, meta: e.meta, storedAt: e.storedAt }));
    }

    async clear() {
        this.entries.clear();
        this.inFlight.clear();
    }
}

module.exports = TtlCache;
