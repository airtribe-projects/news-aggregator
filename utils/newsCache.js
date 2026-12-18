const NodeCache = require("node-cache");

// Cache news for 5 minutes
const newsCache = new NodeCache({
  stdTTL: 300,
  checkperiod: 60,
});

module.exports = newsCache;