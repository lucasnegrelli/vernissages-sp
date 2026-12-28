/* uma mostra em duas casas é uma página só: node junta.test.js (depois de gerar.js) */
const fs = require('fs'), assert = require('assert'); global.window = {}; require('./dados.js'); const D = global.window.DATA, g = {};
D.expos.filter(e => e.junto).forEach(e => (g[e.junto] = g[e.junto] || []).push(e));
for (const [j, l] of Object.entries(g)) { assert(l.length > 1, j + ': só uma casa'); ['t', 'ini', 'fim', 'd', 'img', 'cred'].forEach(k => assert(l.every(e => e[k] === l[0][k]), j + ': ' + k + ' diferente entre as casas')); }
console.log('junta: ok, ' + Object.keys(g).length);
