/* Testa a leitura do sites-mostras.js sem abrir site nenhum. Rodar: node sites-mostras.test.js */
const assert = require('assert');
const m = require('./sites-mostras.js');
let n = 0;
const caso = (nome, f) => { f(); n++; console.log('ok  ' + nome); };
const p = t => m.periodos(t).map(x => x.ini + '>' + x.fim);

caso('datas por extenso', () => assert.deepStrictEqual(p('De 24 de setembro de 2026 a 28 de fevereiro de 2027'), ['2026-09-24>2027-02-28']));
caso('datas com barra', () => assert.deepStrictEqual(p('19/12/2026 a 18/07/2027'), ['2026-12-19>2027-07-18']));
caso('datas com ponto', () => assert.deepStrictEqual(p('30.10.2026 — 31.01.2027'), ['2026-10-30>2027-01-31']));
caso('vírgula antes do ano', () => assert.deepStrictEqual(p('11 de novembro, 2026 – 30 de janeiro, 2027'), ['2026-11-11>2027-01-30']));
caso('mês antes do dia, em inglês', () => assert.deepStrictEqual(p('Nov 7, 2026 – Jan 29, 2027'), ['2026-11-07>2027-01-29']));
caso('ligadas por até', () => assert.deepStrictEqual(p('14/11/2026 até 07/03/2027'), ['2026-11-14>2027-03-07']));
caso('sem ano no fim não vira período', () => assert.deepStrictEqual(p('12/11 a 07/03'), []));
caso('título perde a palavra Exposição e o nome da casa', () => assert.strictEqual(m.limpaTitulo('Exposição Língua-Mãe | Museu Judaico', 'Museu Judaico'), 'Língua-Mãe'));
caso('página de lista não vira mostra', () => assert.strictEqual(m.limpaTitulo('- Exposições', 'Casa X'), ''));
caso('mesma mostra com e sem o nome do artista', () => assert.ok(m.mesmoTitulo('Longitudes — Johanna Calle', 'Longitudes')));
caso('mostras diferentes não se confundem', () => assert.ok(!m.mesmoTitulo('Fóssil Ficção', 'Sequência ritmada')));
caso('cartão do Sesc', () => {
  const c = m.lerCartaoSesc({ u: 'x', l: ['Cosmo/Chão', 'curadoria de Fulana', 'Exposições', '19/11/2026 a 25/07/2027', 'Avenida Paulista'] });
  assert.strictEqual([c.titulo, c.ini, c.fim, c.unidade].join('|'), 'Cosmo/Chão|2026-11-19|2027-07-25|Avenida Paulista');
});
caso('cartão do Sesc que não é exposição', () => assert.strictEqual(m.lerCartaoSesc({ u: 'x', l: ['Show', 'Música', '19/11/2026 a 25/07/2027', 'Pompeia'] }), null));
caso('atividade do Sesc sem ano: o ano sai do encerramento', () => {
  const h = { html: '<meta property="og:title" content="Rosa Magalhães - Sesc São Paulo"><p>Home | Pompeia | Exposições | Rosa</p><p>Datas e horários 12/11 a 07/03</p>' };
  const c = m.lerAtividadeSesc(h, 'x');
  assert.ok(c && c.unidade === 'Pompeia' && c.ini < c.fim && c.ini.endsWith('-11-12') && c.fim.endsWith('-03-07'));
});
console.log(`\nTodos os ${n} casos passaram.`);
