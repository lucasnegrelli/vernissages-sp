const a = require('assert'), { flopou } = require('./revisar-post.js'); const h = Date.parse('2026-12-29T12:00:00Z');
const m = x => ({ tipo: 'FEED', quando: '2026-12-21T12:00:00Z', curtidas: 1, comentarios: 0, salvos: 0, envios: 0, ...x });
a(flopou(m(), h)); a(!flopou(m({ quando: '2026-12-28T12:00:00Z' }), h)); a(!flopou(m({ envios: 1 }), h)); a(!flopou(m({ curtidas: 2 }), h)); a(!flopou(m({ curtidas: null }), h)); a(!flopou(m({ comentarios: 1 }), h));
console.log('revisar-post: ok');
