'use strict';
const a = require('assert'), { fila, cita, daPagina, perfil } = require('./fila-fotos.js');
a.equal(perfil('https://www.instagram.com/museumineiro/'), 'museumineiro'); a.equal(perfil('@mits.galeria'), 'mits.galeria'); a.equal(perfil('https://site.com'), '');
const f = fila({ venues: [{ name: 'X', site: 'https://x.com', ig: '@x' }], expos: [{ t: 'Tem', v: 'X', img: 'a.jpg' }, { t: 'Falta', v: 'X', img: '', fim: '2999-01-02' }, { t: 'Velha', v: 'X', img: '', fim: '2020-01-01' }] },
  { casas: [{ id: 'k', n: 'K', c: 'recife', site: 'https://www.instagram.com/kk/' }], mostras: [{ v: 'k', t: 'Antes', fim: '2999-01-01', u: 'https://k.com' }, { v: 'k', t: 'Com foto', img: 'z' }] });
a.deepEqual(f.map(m => m.t), ['Antes', 'Falta']); a.equal(f[0].ig, 'kk');
a.ok(cita({ t: 'Entre Frequências' }, 'Abertura de “Entre frequências”, hoje', 'z')); a.ok(!cita({ t: 'Samba', ig: 'museu' }, 'roda de samba', 'outro')); a.ok(!cita({ t: 'Raio Azul' }, 'raio de luz azul', 'z'));
a.deepEqual(daPagina('<img src="/logo.png" alt="Poéticas no Tempo"><img alt="Poéticas no Tempo, Dulce" src="/f/obra.jpg"><img src="/outra.jpg" alt="Festa">', { t: 'Poéticas no Tempo' }, 'https://m.com/a'), ['https://m.com/f/obra.jpg']);
console.log('ok');
