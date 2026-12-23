/**
 * prazo.js — acha a data em que as INSCRIÇÕES terminam num texto. Usado por todos os radares de editais.
 *
 * Até 23/12/2026 o radar jogava fora as datas vencidas e ficava com qualquer data futura. "Inscrições até 7/11;
 * a residência vai até 26/02" virava prazo 26/02, e chamada fechada aparecia aberta. Agora:
 *   1. cada data ganha o rótulo da palavra mais próxima na mesma frase (inscrição, resultado, residência...);
 *   2. só data de inscrição conta, mesmo que já tenha passado (aí a chamada está fechada);
 *   3. sem data de inscrição clara, devolve null ("sem data"). Nunca chuta.
 * Casos reais em prazo.test.js: errou uma, entra lá.
 */
'use strict';
const HOJE = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
const M = { janeiro: 1, fevereiro: 2, marco: 3, abril: 4, maio: 5, junho: 6, julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12,
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, fev: 2, feb: 2, mar: 3, abr: 4, apr: 4, mai: 5, jun: 6, jul: 7, ago: 8, aug: 8, set: 9, sep: 9, sept: 9, out: 10, oct: 10, nov: 11, dez: 12, dec: 12 };
const NOMES = Object.keys(M).sort((a, b) => b.length - a.length).join('|');
const SIM = /inscri|inscrev|candidat|prazo|deadline|submiss|submit|\bapply|applications?|(abert[ao]s?|open|vai|vao),? (ate|until|till)|clos(es|ing)|encerra(m|-se)?\b|propostas? ate|envio d/g;
const NAO = /resultad|divulga|selecionad|residenc|residenci|exposic|exhibition|mostra\b|periodo|period\b|entrevista|recesso|fechad|publicad|atualiza|inicio|em cartaz|visitac|temporada|anunci|notif|announce|festival|production|stay\b|commission|prize:|programme:|ciclo/g;
const FIM = /[.;!?•\n]\s|\s[–—|·]\s/g;
const plano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[ \t\u00a0]+/g, ' ');
const pad = n => String(n).padStart(2, '0');
const ultimo = (re, s) => { let m, i = -1; re.lastIndex = 0; while ((m = re.exec(s))) i = m.index; return i; };

/* data sem ano: o ano da referência, ou o seguinte se ali ela já teria passado há mais de meio ano */
function comAno(d, mo, y, ref) {
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  if (y) return `${y < 100 ? y + 2000 : y}-${pad(mo)}-${pad(d)}`;
  const a = +ref.slice(0, 4), iso = `${a}-${pad(mo)}-${pad(d)}`;
  return (Date.parse(ref) - Date.parse(iso)) / 864e5 > 180 ? `${a + 1}-${pad(mo)}-${pad(d)}` : iso;
}
function datas(t, ref) {
  const out = [];
  const usa = (re, f) => { for (const m of t.matchAll(re)) { const iso = f(m); if (iso && !out.some(o => m.index < o.fim && m.index + m[0].length > o.ini)) out.push({ iso, ini: m.index, fim: m.index + m[0].length }); } };
  usa(/\b(\d{1,2})[\/.](\d{1,2})[\/.](\d{4}|\d{2})\b/g, m => comAno(+m[1], +m[2], +m[3], ref));
  usa(new RegExp(`\\b(\\d{1,2})(?:º|o|st|nd|rd|th)?[ .]*(?:de |of )?(${NOMES})\\b\\.?,?(?: ?(?:de )?(\\d{4}))?`, 'g'), m => comAno(+m[1], M[m[2]], +m[3] || 0, ref));
  usa(new RegExp(`\\b(${NOMES})\\.? (\\d{1,2})(?:st|nd|rd|th)?\\b(?:,? (\\d{4}))?`, 'g'), m => comAno(+m[2], M[m[1]], +m[3] || 0, ref));
  usa(/\b(\d{1,2})\/(\d{1,2})\b(?!\/)/g, m => comAno(+m[1], +m[2], 0, ref));
  return out;
}
function ehInscricao(t, d) {
  let antes = t.slice(Math.max(0, d.ini - 170), d.ini);
  const corte = ultimo(FIM, antes); if (corte > -1) antes = antes.slice(corte + 1);
  const s = ultimo(SIM, antes), n = ultimo(NAO, antes);
  if (s > n) return true;
  /* "inscrições para a residência X vão até 7 de novembro": a residência é o assunto, não a data */
  if (s > -1 && /\b(ate|until|by|till)( o dia| as \d+h\d*,?( de| do dia)?)? ?$/.test(antes) && !/acontec|ocorr|realiz|sera|held|runs/.test(antes.slice(n))) return true;
  if (n > -1) return false;
  /* "até 13 de dezembro, as inscrições gratuitas" */
  let depois = t.slice(d.fim, d.fim + 130); const f = depois.search(/[.;!?•\n]\s|\s[–—|·]\s/); if (f > -1) depois = depois.slice(0, f);
  if (/^,? o? ?[^.]{0,60}(torna publico|recebe|abre) /.test(depois) && /edital|chamada|convocat/.test(t.slice(Math.max(0, d.ini - 90), d.ini) + depois)) return true;   /* "de 25/11 a 19/01 o museu torna público o edital" */
  const ds = depois.search(/inscri|candidatur|applications/), dn = depois.search(/resultad|residenc|exposic|exhibition/);
  return ds > -1 && (dn < 0 || ds < dn);
}
/* ref: data de publicação da matéria (ou hoje), para completar data sem ano */
function acharPrazo(txt, ref) {
  const t = plano(txt), r = /^\d{4}-\d\d-\d\d$/.test(ref || '') ? ref : HOJE;
  const boas = datas(t, r).filter(d => ehInscricao(t, d)).map(d => d.iso).sort();
  return boas.length ? boas[boas.length - 1] : null;   /* a última: fim do intervalo e prorrogação */
}
module.exports = { acharPrazo, HOJE };
