'use strict';
/* ig-descobrir.js: o buscador de casas de arte do Brasil no Instagram. Sem IA, só leitura, pela API oficial (perfis profissionais).
   Anda pela lista ig-descobrir.txt (cidade @ @ @) um pedaço por vez, até perto do limite da Meta, e na próxima vez continua de onde parou.
   Quem não abre fica 60 dias de fora; quem abre é relido a cada 6 dias.
   Não publica nada no site: anota em radar/ig-casas.json quem existe e em radar/ig-mostras-brasil.json o que está em cartaz, com o link do post. */
const fs = require('fs');
const A = 'https://graph.facebook.com/v23.0', T = process.env.IG_LEITURA_TOKEN, I = process.env.IG_LEITURA_ID, TETO = +process.env.TETO || 75;
const EST = 'radar/ig-casas.json', SAI = 'radar/ig-mostras-brasil.json';
const le = (f, p) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { return p; } };
const M = 'jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez', N = Object.fromEntries(M.split('|').map((m, i) => [m, i + 1])), d2 = n => String(n).padStart(2, '0');
const VIVA = /exposi|mostra|individual|coletiva|em cartaz|visita[cç]/i, FORA = /recesso|retorn|voltamos|reabr|f[ée]rias coletivas|inscri[cç]|edital|matr[ií]cula|oficina|curso|convocat/i;

/* "até 28 de fevereiro", "12/12 a 07/03", "encerra em 30 de janeiro de 2027": o fim do que a legenda anuncia. Sem ano, vale o próximo depois do post */
function fins(c, d) {
  const o = [], re = new RegExp('(?:até|ate|\\ba|à|ao|-|–|—|encerra\\w*(?: em)?)\\s*(?:o\\s*)?(?:dia\\s*)?(?:(\\d{1,2})º?(?:\\s*de)?\\s*(' + M + ')[a-zç]*\\.?(?:\\s*(?:de|\\/|,)?\\s*(20\\d\\d))?|(\\d{1,2})[./](\\d{1,2})(?:[./](\\d{2,4}))?)', 'gi');
  for (const m of c.matchAll(re)) {
    const dia = +(m[1] || m[4]), mes = m[2] ? N[m[2].toLowerCase().slice(0, 3)] : +m[5], a = m[3] || m[6]; if (!(dia > 0 && dia < 32 && mes > 0 && mes < 13)) continue;
    const y = a ? +(a.length === 2 ? '20' + a : a) : +d.slice(0, 4) + (mes < +d.slice(5, 7) ? 1 : 0), p = c.slice(Math.max(0, m.index - 110), m.index + 50).replace(/\s+/g, ' ').trim();
    if (!FORA.test(p)) o.push({ f: `${y}-${d2(mes)}-${d2(dia)}`, p });
  }
  return o;
}
function mostras(h, c, x, hoje) {
  const o = [], vis = new Set();
  for (const m of ((x.media || {}).data || [])) { const d = (m.timestamp || '').slice(0, 10), t = m.caption || ''; if (!VIVA.test(t)) continue;
    const f = fins(t, d).find(z => z.f > hoje && Date.parse(z.f) - Date.parse(d) < 420 * 864e5); if (!f || vis.has(f.f)) continue; vis.add(f.f);
    o.push({ h, n: x.name || h, c, d, fim: f.f, u: m.permalink, p: f.p.slice(-150) }); }
  return o;
}
module.exports = { fins, mostras };
if (require.main !== module) return;

(async () => {
  const hoje = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10), est = le(EST, {}), dias = d => (Date.parse(hoje) - Date.parse(d || '2000-01-01')) / 864e5, cid = {};
  for (const l of fs.readFileSync('ig-descobrir.txt', 'utf8').split(/\r?\n/)) { const [c, ...h] = l.trim().split(/\s+/); h.forEach(x => { if (!cid[x]) cid[x] = c; }); }
  const fila = Object.keys(cid).filter(h => dias((est[h] || {}).d) >= (est[h] && !est[h].n ? 60 : 6)).sort((a, b) => ((est[a] || {}).d || '').localeCompare((est[b] || {}).d || ''));
  let lista = le(SAI, []).filter(x => x.fim >= hoje), uso = 0, parar = '', li = 0, ab = 0;
  for (const h of fila) {
    if (parar || uso >= TETO) break;
    const f = `business_discovery.username(${h}){username,name,website,followers_count,media.limit(12){caption,permalink,timestamp}}`;
    let j = {}; try {
      const r = await fetch(`${A}/${I}?fields=${encodeURIComponent(f)}`, { headers: { Authorization: 'Bearer ' + T }, signal: AbortSignal.timeout(30000) });
      for (const k of ['x-app-usage', 'x-business-use-case-usage']) for (const n of (r.headers.get(k) || '').matchAll(/"(?:call_count|total_cputime|total_time)":(\d+)/g)) uso = Math.max(k === 'x-app-usage' ? 0 : uso, +n[1]);
      j = await r.json();
    } catch (_) { continue; }
    if (j.error && [190, 10, 200, 4, 17, 32, 613].includes(j.error.code)) { parar = 'código ' + j.error.code; break; }
    const x = j.business_discovery; li++;
    if (!x) est[h] = { d: hoje };
    else { ab++; const u = ((((x.media || {}).data || [])[0] || {}).timestamp || '').slice(0, 10); est[h] = { d: hoje, c: cid[h], n: x.name || h, s: x.followers_count, w: x.website, u }; lista = lista.filter(y => y.h !== h).concat(mostras(h, cid[h], x, hoje)); }
    await new Promise(k => setTimeout(k, 350));
  }
  lista.sort((a, b) => a.c.localeCompare(b.c) || a.h.localeCompare(b.h) || a.fim.localeCompare(b.fim));
  fs.writeFileSync(EST, '{\n' + Object.keys(est).sort().map(h => JSON.stringify(h) + ':' + JSON.stringify(est[h])).join(',\n') + '\n}\n');
  fs.writeFileSync(SAI, '[\n' + lista.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  console.log(`li ${li}, abriram ${ab}; faltam ${Math.max(0, fila.length - li)}; ${lista.length} mostras em cartaz; uso ${uso}% ${parar}`);
})();
