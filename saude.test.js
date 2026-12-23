/* node saude.test.js */
const assert = require('assert'), { resumo } = require('./saude.js');
const r = (...f) => ({ falhas: f, created_at: '2026-12-23T12:00:00Z', html_url: 'u' });
assert.strictEqual(resumo('a', []), null);
assert.strictEqual(resumo('a', [r(), r('x')]), null, 'já voltou a funcionar: não avisa');
assert.deepStrictEqual(resumo('a', [r('x'), r('x'), r()]), { nome: 'a', passo: 'x', seguidas: 2, todas: false, quando: '23/12', url: 'u' });
assert.strictEqual(resumo('a', [r('x'), r('y')]).todas, true);
console.log('Todos os 4 casos passaram.');
