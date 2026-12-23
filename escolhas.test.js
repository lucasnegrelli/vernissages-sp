/* node escolhas.test.js */
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const { ESCOLHAS, escolhasDe, fimDaFila } = require('./escolhas.js'), c = { window: {} };
vm.runInNewContext(fs.readFileSync(__dirname + '/dados.js', 'utf8'), c);
const X = c.window.DATA.expos, vistos = new Set(), erros = [], hoje = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
ESCOLHAS.forEach((s, i) => {
  if (i && new Date(s.de + 'T12:00Z').getUTCDay() !== 4) erros.push(s.de + ' não é quinta');
  s.itens.forEach(x => { const k = x.v + x.t; if (vistos.has(k)) erros.push('repetida: ' + x.t); vistos.add(k); if (x.por.length > 110 || /—/.test(x.por)) erros.push('frase comprida ou com travessão: ' + x.t); });
  if (s.de >= hoje) { const l = escolhasDe(s.de, X); s.itens.filter(x => !l.some(y => y.t === x.t)).forEach(x => erros.push(s.de + ' não achei em cartaz: ' + x.t)); l.filter(x => !X[x.k].img).forEach(x => erros.push('sem foto: ' + x.t)); }
});
assert.deepStrictEqual(erros, []);
assert.deepStrictEqual(escolhasDe('2030-01-01', X), []);
console.log('Seleção em ordem, até ' + fimDaFila() + '.');
