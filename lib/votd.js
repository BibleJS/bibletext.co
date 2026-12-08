/**
 * In-memory cache for the verse of the day.
 *
 * The verse only changes once a day, so there is no need to hit the
 * Bible API on every request. The verse is fetched once per (UTC) day and
 * concurrent requests made while it is being fetched share the same call.
 * Errors are not cached.
 */

function today() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Creates a cached getter around `fetch(callback)`.
 */
exports.create = function(fetch) {
  var cached = null;
  var cachedDay = null;
  var pending = null;

  return function getVotd(callback) {
    var day = today();

    if (cached && cachedDay === day) {
      return process.nextTick(function() {
        callback(null, cached);
      });
    }

    if (pending) return pending.push(callback);
    pending = [callback];

    fetch(function(err, data) {
      var callbacks = pending;
      pending = null;

      var votd = data && data[0];
      if (!err && !votd) err = new Error('Could not get the verse of the day.');

      if (!err) {
        cached = votd;
        cachedDay = day;
      }

      callbacks.forEach(function(cb) {
        cb(err || null, err ? undefined : votd);
      });
    });
  };
};

/**
 * Default cached getter, backed by the bible-english API.
 */
exports.get = exports.create(function(callback) {
  require('bible-english').getVerse('votd', callback);
});
