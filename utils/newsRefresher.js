const { refreshActiveFeeds } = require('../controllers/newsControllers');

// Keep this below NEWS_CACHE_TTL_MS so active feeds are refreshed before they expire.
const REFRESH_INTERVAL_MS = Number(process.env.NEWS_REFRESH_INTERVAL_MS) || 5 * 60 * 1000;

let timer = null;
let running = false;

const tick = async () => {
  // Skip a tick if the previous refresh is still going.
  if (running) return;
  running = true;

  try {
    const { refreshed, failed } = await refreshActiveFeeds();
    if (refreshed || failed) {
      console.log(`News refresh: ${refreshed} feeds updated, ${failed} failed`);
    }
  } catch (error) {
    // setInterval ignores the returned promise, so an error escaping here would be an
    // unhandled rejection that can crash the process. Log it and retry next tick.
    console.error(`News refresh failed: ${error.message}`);
  } finally {
    running = false;
  }
};

exports.start = (intervalMs = REFRESH_INTERVAL_MS) => {
  if (timer) return;

  timer = setInterval(tick, intervalMs);
  timer.unref();
};

exports.stop = () => {
  clearInterval(timer);
  timer = null;
};
