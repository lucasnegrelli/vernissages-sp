'use strict';
/* ig-artistas.js: acha o Instagram dos artistas da agenda pela API oficial da Meta. Sem IA, só leitura, só perfil profissional.
   Lê as legendas da casa onde o artista expõe, pega os @ marcados e só aceita o @ cujo perfil tem o mesmo nome do artista.
   Não copia foto nem texto do perfil: guarda o @ em radar/artistas-ig.json, para o ícone da página. */
const fs = require('fs');
const A = 'https://graph.facebook.com/v23.0', T = process.env.IG_LEITURA_TOKEN, I = process.env.IG_LEITURA_ID, TETO = +process.env.TETO || 60, SAI = 'radar/artistas-ig.json';
const le = (f, p) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { return p; } };
const { slug } = require('./radar-artistas.js');
const junto = s => slug(s).replace(/-/g, ''), MIUDO = /^(de|da|do|dos|das|e|di|del|van|von|la|le)$/;
const partes = n => slug(n).split('-').filter(x => x.length > 1 && !MIUDO.test(x));
/* o @ lembra o nome? serve para não gastar leitura com todo mundo que a casa marca */
const lembra = (h, n) => { const u = h.toLowerCase().replace(/[^a-z0-9]/g, ''), p = partes(n); return p.length > 1 ? u.includes(p[0]) || u.includes(p[p.length - 1]) : u.includes(junto(n)); };
/* o perfil é dessa pessoa? nome e sobrenome têm que estar no nome do perfil; nome de uma palavra só tem que ser igual */
const confere = (nome, perfil) => { const p = partes(nome), q = partes(perfil || ''); return p.length > 1 ? q.includes(p[0]) && q.includes(p[p.length - 1]) : p.length === 1 && q.length === 1 && q[0] === p[0]; };
const marcados = c => [...new Set((String(c).match(/@[A-Za-z0-9._]{3,30}/g) || []).map(x => x.slice(1).replace(/\.+$/, '').toLowerCase()))];
/* a Meta entrega a legenda sem o símbolo @: "@nuno.ramos" chega "nuno.ramos". Vale a palavra toda em minúscula que lembra o nome e não é só o próprio nome ou sobrenome escrito no texto */
const citados = (c, n) => [...new Set((String(c).match(/(?<![\w#.])[a-z0-9_][a-z0-9._]{3,29}(?![\wÀ-ÿ])/g) || []).map(x => x.replace(/\.+$/, '')))].filter(x => lembra(x, n) && !partes(n).includes(x.replace(/[^a-z0-9]/g, '')) && !/\.(com|br|org|art)$/.test(x));
const CASA = /galeria|gallery|museu|museum|instituto|institute|est[uú]dio de|editora|escrit[oó]rio|produtora|centro cultural|funda[cç][aã]o/i;
module.exports = { lembra, confere, marcados, citados };
if (require.main !== module) return;

/* casa -> artistas em cartaz nela */
function pares() {
  const P = {}, w = {}, poe = (h, n) => { h = String(h || '').replace(/^@|.*instagram\.com\//, '').replace(/\/.*$/, ''); if (h && n) (P[h] = P[h] || new Set()).add(n); };
  new Function('window', fs.readFileSync('dados.js', 'utf8'))(w); const D = w.DATA || Object.values(w)[0], ac = le('acervo.json', { expos: [], artistas: {} }), V = Object.fromEntries(D.venues.map(v => [v.name, v]));
  const dono = {}; for (const k in ac.artistas) for (const m of ac.artistas[k].mostras) (dono[m] = dono[m] || []).push(ac.artistas[k].nome);
  for (const e of ac.expos) if (V[e.v]) (dono[e.id] || []).forEach(n => poe(V[e.v].ig, n));
  const B = le('radar/brasil.json', { casas: [], mostras: [] }), K = Object.fromEntries((Array.isArray(B.casas) ? B.casas : Object.values(B.casas)).map(c => [c.id, c]));
  /* fora de SP o cadastro não tem o @ da casa: vale o que o ig-descobrir.js já abriu, com o mesmo nome e na mesma cidade */
  const IG = le('radar/ig-casas.json', {}), igual = s => partes(s).filter(x => !/^(galeria|museu|gallery|arte|art|contemporanea|instituto)$/.test(x)).join(' '), achaIg = c => { if (!c) return ''; const q = igual(c.n), l = Object.entries(IG).filter(([, v]) => v.n && v.c === c.c && q && (igual(v.n) === q || q.length > 5 && igual(v.n).startsWith(q))); return l.length === 1 ? l[0][0] : ''; };
  for (const m of B.mostras) String(m.a || '').split(/,| e /).map(x => x.trim()).filter(x => x.length > 3).forEach(n => poe((K[m.v] || {}).ig || achaIg(K[m.v]), n));
  return P;
}
(async () => {
  const P = pares(), est = { achados: {}, casas: {}, perfis: {}, ...le(SAI, {}) }, hoje = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10), dias = d => (Date.parse(hoje) - Date.parse(d || '2000-01-01')) / 864e5;
  let uso = 0, parar = '', li = 0, novos = 0, ab = 0, posts = 0, arrobas = 0; const erros = {};
  if (process.argv.includes('--pares')) { const v = Object.values(P); console.log(v.length, 'casas com Instagram e artista;', new Set(v.flatMap(s => [...s])).size, 'artistas'); return; }
  async function perfil(h, campos) {
    if (parar || uso >= TETO) { parar = parar || 'uso ' + uso + '%'; return null; }
    let j = {}; try {
      const r = await fetch(`${A}/${I}?fields=${encodeURIComponent(`business_discovery.username(${h}){${campos}}`)}`, { headers: { Authorization: 'Bearer ' + T }, signal: AbortSignal.timeout(30000) }); li++;
      for (const k of ['x-app-usage', 'x-business-use-case-usage']) for (const n of (r.headers.get(k) || '').matchAll(/"(?:call_count|total_cputime|total_time)":(\d+)/g)) uso = Math.max(k === 'x-app-usage' ? 0 : uso, +n[1]);
      j = await r.json();
    } catch (_) { return null; }
    if (j.error) erros[j.error.code + ' ' + String(j.error.message).slice(0, 90)] = (erros[j.error.code + ' ' + String(j.error.message).slice(0, 90)] || 0) + 1;
    if (j.error && [190, 10, 200, 4, 17, 32, 613].includes(j.error.code)) parar = 'código ' + j.error.code;
    await new Promise(k => setTimeout(k, 350));
    return j.business_discovery || null;
  }
  const casas = Object.keys(P).filter(h => (process.env.TUDO || dias(est.casas[h]) >= 10) && [...P[h]].some(n => !est.achados[slug(n)])).sort((a, b) => (est.casas[a] || '').localeCompare(est.casas[b] || ''));
  for (const h of casas) {
    if (parar) break;
    const x = await perfil(h, 'username,media.limit(30){caption,permalink}'); if (parar) break; est.casas[h] = hoje; if (!x) continue; ab++;
    const vis = {}; for (const m of ((x.media || {}).data || [])) for (const a of marcados(m.caption)) if (!vis[a]) vis[a] = m.permalink;
    posts += ((x.media || {}).data || []).length; arrobas += Object.keys(vis).length;
    for (const n of P[h]) { const k = slug(n); if (est.achados[k]) continue;
      for (const m of ((x.media || {}).data || [])) for (const a of citados(m.caption, n)) if (!vis[a]) { vis[a] = m.permalink; arrobas++; }
      for (const a of Object.keys(vis).filter(a => a !== h.toLowerCase() && lembra(a, n)).slice(0, 4)) {
        if (dias((est.perfis[a] || {}).d) < 60) { if (!est.perfis[a].n) continue; } else { const p = await perfil(a, 'username,name'); if (parar) break; est.perfis[a] = { d: hoje, ...(p && { n: p.name || '' }) }; }
        const nome = est.perfis[a].n; if (nome && !CASA.test(nome) && confere(n, nome)) { est.achados[k] = { n, ig: a, de: vis[a], d: hoje }; novos++; break; }
      } }
  }
  const o = x => '{\n' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(x[k])).join(',\n') + '\n}';
  fs.writeFileSync(SAI, `{"achados":${o(est.achados)},\n"casas":${o(est.casas)},\n"perfis":${o(est.perfis)}}\n`);
  console.log(`li ${li} perfis; ${novos} artistas novos, ${Object.keys(est.achados).length} no total; faltam ${casas.filter(h => est.casas[h] !== hoje).length} casas; uso ${uso}% ${parar}`);
  console.log(`abriram ${ab} casas, ${posts} posts, ${arrobas} perfis marcados`, JSON.stringify(erros));
})();
