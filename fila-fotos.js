#!/usr/bin/env node
/* fila-fotos.js: a fila das mostras em cartaz sem foto, aqui e no vernissages.com.br. Só regra, sem IA.
   node fila-fotos.js lista   grava .fila-ig.txt com os perfis das casas que têm mostra sem foto (o ig-brasil.js lê depois)
   node fila-fotos.js         junta candidatas (página da mostra + posts que citam o título) e escreve .render/fila-fotos.md
   Nunca põe foto no ar: cartaz, retrato e fachada passam pela regra, então quem escolhe é gente. */
'use strict';
const fs = require('fs');
const UA = { 'user-agent': 'vernissages-sp/1.0 (+https://vernissagessp.com.br/robo.html)' };
const HOJE = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
const liso = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const perfil = u => ((String(u || '').match(/instagram\.com\/([A-Za-z0-9._]+)/) || [])[1] || (/^@/.test(u || '') ? u.slice(1) : '')).replace(/^(p|reel|explore)$/, '').toLowerCase();
const aberta = m => (!m.fim || m.fim >= HOJE);

/* mostras sem foto dos dois sites, das que fecham antes para as que fecham depois */
function fila(sp, br) {
  const V = Object.fromEntries(sp.venues.map(v => [v.name, v])), K = Object.fromEntries(br.casas.map(k => [k.id, k]));
  return [
    ...sp.expos.filter(e => !e.img && aberta(e)).map(e => ({ t: e.t, c: e.v, cid: 'sao-paulo', fim: e.fim || '', u: (V[e.v] || {}).site || '', ig: perfil((V[e.v] || {}).ig) })),
    ...br.mostras.filter(m => !m.img && aberta(m)).map(m => { const k = K[m.v] || {}; return { t: m.t, c: k.n || m.v, cid: k.c || '', fim: m.fim || '', u: m.u || '', ig: perfil(k.site) }; }),
  ].sort((a, b) => (a.fim || '9').localeCompare(b.fim || '9'));
}
/* o post fala desta mostra? Título inteiro, ou o começo dele quando é comprido. Título de uma palavra só vale no perfil da casa. */
function cita(m, legenda, h) {
  const t = liso(m.t.split(' — ')[0]), c = ' ' + liso(legenda) + ' ';
  if (t.length < 5 || (!t.includes(' ') && h !== m.ig)) return false;
  return c.includes(' ' + t + ' ') || (t.length > 22 && c.includes(' ' + t.slice(0, 20)));
}
/* fotos de dentro da página: só as que têm o título no texto alternativo ou no nome do arquivo */
function daPagina(html, m, base) {
  const p = liso(m.t).split(' ').filter(x => x.length > 4), L = new Set();
  for (const x of html.matchAll(/<img\b[^>]*>/gi)) {
    const src = (x[0].match(/\b(?:data-src|src)="([^"]+)"/i) || [])[1] || '', alt = (x[0].match(/\balt="([^"]*)"/i) || [])[1] || '';
    if (!src || /^data:|\.svg|logo|icone|icon|avatar/i.test(src)) continue;
    const s = liso(alt + ' ' + decodeURIComponent(src.replace(/%(?![0-9a-f]{2})/gi, '')));
    if (p.length && p.filter(w => s.includes(w)).length >= Math.min(2, p.length)) try { L.add(new URL(src.replace(/&amp;/g, '&'), base).href); } catch (_) {}
  }
  return [...L].slice(0, 4);
}
module.exports = { fila, cita, daPagina, perfil };

if (require.main === module) (async () => {
  const w = {}; new Function('window', fs.readFileSync('dados.js', 'utf8'))(w);
  const br = process.env.BR_DADOS ? JSON.parse(fs.readFileSync(process.env.BR_DADOS, 'utf8')) : await (await fetch('https://raw.githubusercontent.com/lucasnegrelli/vernissages-br/main/dados.json')).json();
  const F = fila(w.DATA, br);
  if (process.argv[2] === 'lista') {
    const P = {}; for (const m of F) if (m.ig) (P[m.cid] ||= new Set()).add(m.ig);
    for (const l of fs.readFileSync('ig-fotos.txt', 'utf8').split(/\r?\n/)) { const [c, ...h] = l.trim().split(/\s+/); if (F.some(m => m.cid === c && !m.ig)) h.forEach(x => (P[c] ||= new Set()).add(x.toLowerCase())); }
    fs.writeFileSync('.fila-ig.txt', Object.entries(P).map(([c, s]) => c + ' ' + [...s].join(' ')).join('\n') + '\n');
    return console.log(F.length + ' sem foto; ' + Object.values(P).reduce((n, s) => n + s.size, 0) + ' perfis para ler');
  }
  let ig = {}; try { ig = JSON.parse(fs.readFileSync('ig-brasil-saida.json', 'utf8')); } catch (_) {}
  const Q = [...F];
  await Promise.all([...Array(6)].map(async () => { let m; while ((m = Q.shift())) {
    m.posts = []; m.fotos = [];
    for (const [h, d] of Object.entries(ig)) for (const p of d.m) if (p.i.length && (h === m.ig || d.c === m.cid) && cita(m, p.c, h) && m.posts.length < 5) m.posts.push([p.d, p.u, p.i.length]);
    if (/^http/.test(m.u) && !/instagram\.com|sescsp\.org|dasartes\.com/.test(m.u)) try { const r = await fetch(m.u, { headers: UA, signal: AbortSignal.timeout(12000) }); if (r.ok) m.fotos = daPagina(await r.text(), m, m.u); } catch (_) {}
  } }));
  const com = F.filter(m => m.posts.length || m.fotos.length), linha = m => `- **${m.t}** · ${m.c} · ${m.fim ? 'até ' + m.fim.split('-').reverse().join('/') : 'sem data de fim'}` + m.posts.map(p => `\n  - [post de ${p[0].split('-').reverse().join('/')}](${p[1]}), ${p[2]} imagem(ns)`).join('') + m.fotos.map(u => `\n  - [foto da página](${u})`).join('');
  fs.mkdirSync('.render', { recursive: true });
  fs.writeFileSync('.render/fila-fotos.md', `**${F.length} mostras em cartaz sem foto** em ${HOJE.split('-').reverse().join('/')}. ${com.length} têm candidata para conferir. Cartaz, retrato e fachada não entram.\n\n## Com candidata\n${com.map(linha).join('\n') || '- nenhuma'}\n\n## Sem candidata: pedir para a casa\n${F.filter(m => !com.includes(m)).map(linha).join('\n') || '- nenhuma'}\n`);
  fs.writeFileSync('.render/fila-fotos.txt', String(F.length));
  console.log(F.length, 'sem foto;', com.length, 'com candidata');
  process.exit(0);
})();
