var assert = require('assert');
var votdCache = require('../lib/votd');

describe('Verse of the day cache', function() {
  var verse = { text: 'In the beginning...', bookname: 'Genesis', chapter: '1', verse: '1' };

  it('should fetch the verse only once', function(done) {
    var calls = 0;
    var get = votdCache.create(function(cb) {
      calls++;
      setTimeout(function() { cb(null, [verse]); }, 10);
    });

    var remaining = 3;
    function check(err, votd) {
      assert.ifError(err);
      assert.deepEqual(votd, verse);
      if (--remaining) return;
      get(function(err, votd) {
        assert.ifError(err);
        assert.deepEqual(votd, verse);
        assert.equal(calls, 1);
        done();
      });
    }
    get(check); get(check); get(check);
  });

  it('should not cache errors', function(done) {
    var calls = 0;
    var get = votdCache.create(function(cb) {
      calls++;
      if (calls === 1) return cb(new Error('API down'));
      cb(null, [verse]);
    });

    get(function(err) {
      assert.ok(err);
      get(function(err, votd) {
        assert.ifError(err);
        assert.deepEqual(votd, verse);
        assert.equal(calls, 2);
        done();
      });
    });
  });
});
