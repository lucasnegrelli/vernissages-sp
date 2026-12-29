/* node horarios.test.js */
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const { HORARIOS, estadoCasa, horarioTxt } = require('./horarios.js');
const c = { window: {} }; vm.runInNewContext(fs.readFileSync(__dirname + '/dados.js', 'utf8'), c);
const nomes = new Set(c.window.DATA.venues.map(v => v.name));
let n = 0; const ok = (t, a, b) => { assert.deepStrictEqual(a, b, t); n++; };
ok('toda casa com horário existe no dados.js', Object.keys(HORARIOS).filter(x => !nomes.has(x)), []);
for (const [k, v] of Object.entries(HORARIOS)) {
  assert.ok(!v.h || v.h.split(';').every(p => /^\s*(dom|seg|ter|qua|qui|sex|sab)(-(dom|seg|ter|qua|qui|sex|sab))? (\?|\d{1,2}(:\d\d)?-\d{1,2}(:\d\d)?)\s*$/.test(p)), 'horário malformado: ' + k);
  for (const r of v.fecha || []) { const [a, b = a] = r.split('>'); assert.ok(/^\d{4}-\d\d-\d\d$/.test(a) && b >= a, 'recesso malformado: ' + k); }
}
n++;
ok('segunda no MASP', estadoCasa('MASP', '2027-01-04').s, 'fechado');
ok('terça no MASP vai até 20h', estadoCasa('MASP', '2027-01-05', 19 * 60).s, 'aberto');
ok('terça depois das 20h', estadoCasa('MASP', '2027-01-05', 20 * 60).s, 'fechou');
ok('faixa que dá a volta: Pinacoteca domingo', estadoCasa('Pinacoteca de São Paulo', '2027-01-03').s, 'aberto');
ok('faixa que dá a volta: Pinacoteca terça', estadoCasa('Pinacoteca de São Paulo', '2027-01-05').s, 'fechado');
ok('ter-dom inclui domingo', estadoCasa('IMS Paulista', '2027-01-03').s, 'aberto');
ok('recesso e volta', estadoCasa('Central Galeria', '2027-01-05'), { s: 'recesso', volta: '2027-01-11' });
ok('feriado sem aviso da casa', estadoCasa('Centro Cultural FIESP', '2026-12-25').s, 'feriado');
ok('sábado não informado', estadoCasa('Galeria Leme', '2027-01-16').s, 'semInfo');
ok('casa sem dado', estadoCasa('Não existe', '2027-01-05').s, 'semInfo');
ok('por extenso', horarioTxt('Galeria Luisa Strina'), 'segunda a sexta, 10h às 19h; sábado, 10h às 17h');
ok('por extenso com sábado aberto', horarioTxt('Galeria Leme'), 'segunda a sexta, 9h às 18h; sábado, confirme com a casa');
ok('sem horário fica vazio', horarioTxt('Casa Museu Ema Klabin'), '');
console.log('Todos os ' + n + ' casos passaram.');
