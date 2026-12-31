'use strict';
const test = require('node:test'), A = require('node:assert'), { lerPost } = require('./instagram-mostras.js');
const post = (legenda, data) => lerPost({ legenda, data });
test('período sem ano que só cabe no ano seguinte vira dúvida', () => {
  A.match(post('Exposição "Cuidado com a Pintura"\nAbertura 17/01\nAté 28/02', '2026-12-22').duvida || '', /sem ano/);
});
test('com o ano escrito, a mostra de janeiro entra', () => {
  const r = post('Exposição "Mar Aberto"\nAbertura 17/01/2027\nAté 28/02/2027', '2026-12-22');
  A.equal(r.ini, '2027-01-17'); A.equal(r.fim, '2027-02-28');
});
test('fim no ano seguinte com abertura neste ano continua entrando', () => {
  const r = post('Exposição "Mar Aberto"\nAbertura 12/12\nAté 16/01', '2026-12-10');
  A.equal(r.ini, '2026-12-12'); A.equal(r.fim, '2027-01-16');
});
test('data não vira nome de artista', () => {
  A.equal(post('Da Xilogravura à Impressão 3D | Até 16 de janeiro de 2027\nAbertura 12/12', '2026-12-10').artista, null);
  A.equal(post('Mar Aberto | Ana Souza\nAbertura 12/12', '2026-12-10').artista, 'Ana Souza');
});
