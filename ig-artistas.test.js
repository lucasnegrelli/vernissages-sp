'use strict';
const a = require('assert'), { lembra, confere, marcados, citados } = require('./ig-artistas.js');
a.ok(confere('Nuno Ramos', 'Nuno Ramos | artista')); a.ok(confere('Ana Raylander Mártis dos Anjos', 'Ana Anjos')); a.ok(!confere('Nuno Ramos', 'Nuno Silva')); a.ok(!confere('Cabelo', 'Cabelo e Cia')); a.ok(confere('Véio', 'Véio')); a.ok(!confere('Véio', ''));
a.ok(lembra('juliana_dossantos', 'Juliana dos Santos')); a.ok(!lembra('galeriatal', 'Juliana dos Santos'));
a.deepStrictEqual(marcados('Obra de @Nuno.Ramos. e @nuno.ramos na @casa_x'), ['nuno.ramos', 'casa_x']);
a.deepStrictEqual(citados('Nuno Ramos (nuno.ramos) abre com ramos de flores, foto rafaelramos_ e nunoramosestudio. #nunoramos site nunoramos.com.br', 'Nuno Ramos'), ['nuno.ramos', 'rafaelramos_', 'nunoramosestudio']);
a.deepStrictEqual(citados('Curadoria de Juliana e santos', 'Juliana dos Santos'), []);
console.log('ig-artistas: ok');
