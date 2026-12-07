// Periodically refreshes cached news in the background, so users see recent
// articles without waiting on NewsAPI.
const { refreshCache } = require('./newsService');
const {
    NEWS_API_KEY,
    NEWS_REFRESH_INTERVAL_MS,
    NEWS_REFRESH_ACTIVE_WITHIN_MS,
    NEWS_REFRESH_MAX_ENTRIES,
} = require('../config');

let timer = null;
let running = false;

async function runOnce() {
    if (running) return; // previous run still going; skip rather than overlap
    running = true;
    const started = Date.now();
    try {
        const { refreshed, failed } = await refreshCache({
            activeWithinMs: NEWS_REFRESH_ACTIVE_WITHIN_MS,
            maxEntries: NEWS_REFRESH_MAX_ENTRIES,
        });
        if (refreshed || failed) {
            console.log(`[news] background refresh: ${refreshed} updated, ${failed} failed (${Date.now() - started} ms)`);
        }
    } catch (err) {
        console.error('[news] background refresh crashed:', err);
    } finally {
        running = false;
    }
}

function start() {
    if (timer) return;
    if (!NEWS_API_KEY) {
        console.warn('[news] background refresh disabled: NEWS_API_KEY is not set');
        return;
    }
    if (!(NEWS_REFRESH_INTERVAL_MS > 0)) {
        console.log('[news] background refresh disabled (NEWS_REFRESH_INTERVAL_MS=0)');
        return;
    }
    timer = setInterval(runOnce, NEWS_REFRESH_INTERVAL_MS);
    timer.unref(); // don't keep the process alive just for this
    console.log(`[news] background refresh every ${Math.round(NEWS_REFRESH_INTERVAL_MS / 1000)} s`);
}

function stop() {
    clearInterval(timer);
    timer = null;
}

module.exports = { start, stop, runOnce };
