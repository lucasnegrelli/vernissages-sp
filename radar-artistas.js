'use strict';
/* radar-artistas.js: nascimento, site e Instagram dos artistas da agenda, na base aberta Wikidata (CC0). Sem IA e sem custo.
   O perigo aqui é o xará. Só entra sozinho em artistas-base.json quem é único com aquele nome, trabalha com arte e tem registro
   num acervo de referência (Itaú Cultural, Getty, RKD, Benezit). O resto vai para radar/artistas-conferir.json.
   artistas-base.json: "ok" são os conferidos à mão, "nao" os reprovados; o robô nunca mexe nesses dois. */
const fs = require('fs'), path = require('path');
const BASE = path.join(__dirname, 'artistas-base.json'), CONF = path.join(__dirname, 'radar', 'artistas-conferir.json');
const le = (f, p) => { try { return JSON.parse(fs.readFileSync(path.resolve(__dirname, f), 'utf8')); } catch (_) { return p; } };
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ART = /artist|painter|sculptor|photograph|illustrat|printmaker|engraver|drafts|ceramic|muralist|collagist|carver|weaver|serigrapher|lithograph|cartoonist/i, FORA = /recording artist|martial artist|make-?up artist|comics artist|penciller/i;

/* junta as linhas da base por pessoa e separa: entra sozinho, precisa de conferência ou não serve */
function separa(nomes, linhas, base) {
  const P = {}, auto = {}, conferir = [];
  for (const b of linhas) {
    const k = slug(b.l), id = b.i.split('/').pop(), e = ((P[k] = P[k] || {})[id] = P[k][id] || { q: id, oc: new Set() });
    if (b.oc) e.oc.add(b.oc); if (b.prova) e.prova = 1;
    if (b.n && +b.np >= 9) { if (e.ano && e.ano !== b.n.slice(0, 4)) e.duas = 1; e.ano = e.ano || b.n.slice(0, 4); } if (b.m) e.morte = b.m.slice(0, 4);
    for (const x of ['lg', 'site', 'ig']) if (b[x] && !e[x]) e[x] = b[x];
  }
  for (const k in nomes) {
    if (base.nao[k] || base.ok[k]) continue;
    const c = Object.values(P[k] || {}).filter(e => [...e.oc].some(o => ART.test(o) && !FORA.test(o))); if (!c.length) continue;
    const e = c[0], f = { q: e.q, ...(e.ano && { ano: e.ano }), ...(e.morte && { morte: e.morte }), ...(e.lg && { lugar: e.lg }), ...(e.site && { site: e.site }), ...(e.ig && { ig: e.ig }) };
    const porque = c.length > 1 ? 'mais de uma pessoa com esse nome' : !e.prova ? 'sem registro em acervo de referência' : e.duas ? 'duas datas de nascimento' : !e.ano ? 'sem ano de nascimento' : +e.ano < 1900 ? 'nasceu antes de 1900' : '';
    if (porque) conferir.push({ k, n: nomes[k], porque, ...f }); else auto[k] = f;
  }
  return { auto, conferir };
}
/* todos os nomes: os que têm página e os de uma mostra só */
function nomes() { const N = {}, a = le('acervo.json', {}).artistas || {}, u = le('radar/artistas-uma.json', {}); for (const k in a) N[k] = a[k].nome; for (const k in u) if (!N[k]) N[k] = u[k][0];
  /* no GitHub a lista de uma mostra só é gerada na montagem e não fica guardada: os nomes saem do cadastro das mostras */
  for (const m of le('radar/brasil.json', { mostras: [] }).mostras) for (const n of String(m.a || '').split(/,| e /).map(x => x.trim())) if (n.length > 4 && n.length < 45 && !N[slug(n)]) N[slug(n)] = n;
  return N; }
module.exports = { separa, slug, nomes };
if (require.main !== module) return;

const PROVAS = 'P4399|P245|P650|P2843'.split('|').map(p => 'wdt:' + p).join('|');
const Q = l => `SELECT ?i ?l ?oc ?n ?np ?m ?lg ?site ?ig ?prova WHERE{VALUES ?l{${l.flatMap(n => ['pt', 'pt-br', 'en', 'es', 'mul'].map(g => JSON.stringify(n) + '@' + g)).join(' ')}} ?i rdfs:label ?l; wdt:P31 wd:Q5; wdt:P106 ?o. ?o rdfs:label ?oc. FILTER(lang(?oc)="en") OPTIONAL{?i p:P569/psv:P569 [wikibase:timeValue ?n; wikibase:timePrecision ?np]} OPTIONAL{?i wdt:P570 ?m} OPTIONAL{?i wdt:P19 ?lu. ?lu rdfs:label ?lg. FILTER(lang(?lg)="pt")} OPTIONAL{?i wdt:P856 ?site} OPTIONAL{?i wdt:P2003 ?ig} OPTIONAL{?i ${PROVAS} ?prova}}`;
(async () => {
  const N = nomes(), base = { ok: {}, nao: {}, auto: {}, ...le('artistas-base.json', {}) }, T = Object.values(N), linhas = []; let falhas = 0, lotes = 0;
  for (let i = 0; i < T.length; i += 70) {
    lotes++;
    try {
      const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', signal: AbortSignal.timeout(40000), body: 'query=' + encodeURIComponent(Q(T.slice(i, i + 70))),
        headers: { 'user-agent': 'vernissages-sp/1.0 (+https://vernissagessp.com.br/robo.html)', accept: 'application/sparql-results+json', 'content-type': 'application/x-www-form-urlencoded' } });
      if (!r.ok) throw new Error('http ' + r.status);
      for (const b of (await r.json()).results.bindings) linhas.push(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
    } catch (e) { falhas++; console.log('lote', lotes, e.message); if (/429|403/.test(e.message)) break; }
    await new Promise(k => setTimeout(k, 500));
  }
  if (falhas > lotes / 3) { console.log('base fora do ar: fica tudo como estava'); return; }
  const s = separa(N, linhas, base), novos = Object.keys(s.auto).filter(k => !base.auto[k]);
  /* lote que falhou não apaga ninguém: o que já estava continua */
  const auto = { ...base.auto, ...s.auto }; for (const k in auto) if (base.nao[k] || base.ok[k]) delete auto[k];
  /* ícone só para site que abre */
  const abre = async u => { try { const r = await fetch(u, { headers: { 'user-agent': 'vernissages-sp/1.0 (+https://vernissagessp.com.br/robo.html)' }, signal: AbortSignal.timeout(12000) }); return r.ok; } catch (_) { return false; } };
  const cs = [...Object.values(auto), ...Object.values(base.ok)].filter(v => v.site); let mortos = 0;
  for (let i = 0; i < cs.length; i += 12) await Promise.all(cs.slice(i, i + 12).map(async v => { if (await abre(v.site)) delete v.fora; else { v.fora = 1; mortos++; } }));
  const ord = o => Object.fromEntries(Object.entries(o).sort((a, b) => a[0].localeCompare(b[0]))), txt = o => '{\n' + Object.entries(ord(o)).map(([k, v]) => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}';
  fs.writeFileSync(BASE, `{"ok": ${txt(base.ok)},\n"nao": ${txt(base.nao)},\n"auto": ${txt(auto)}}\n`);
  fs.writeFileSync(CONF, '[\n' + s.conferir.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  console.log(`${T.length} nomes; ${Object.keys(base.ok).length} conferidos, ${Object.keys(auto).length} automáticos (${novos.length} novos), ${s.conferir.length} para conferir; ${cs.length} sites, ${mortos} não abriram`);
})();
