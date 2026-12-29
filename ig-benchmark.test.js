const a = require('assert'), { mede } = require('./ig-benchmark.js');
const h = Date.parse('2026-12-29T12:00:00Z'), p = (l, d, x = {}) => ({ like_count: l, comments_count: 0, media_type: 'IMAGE', timestamp: new Date(h - d * 864e5).toISOString(), ...x });
const d = { username: 'x', followers_count: 9, media: { data: [p(10, 3), p(10, 4), p(10, 5), p(10, 6), p(10, 7), p(10, 8), p(10, 9), p(30, 10), p(999, 1)] } };
const m = mede(d, h); a.strictEqual(m.base, 10); a.strictEqual(m.posts[0].x, 3); a.strictEqual(m.posts.length, 8); a.strictEqual(mede({ media: { data: [] } }, h), null);
console.log('ig-benchmark: ok');
