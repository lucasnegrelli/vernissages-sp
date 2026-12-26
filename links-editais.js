#!/usr/bin/env node
/* links-editais.js — abre todo dia o link de cada edital antes de publicar. Sem IA. (26/12/2026: uma residência na
   Espanha seguia na lista com a página já fora do ar.)
   Página que não existe (404, 410 ou "não encontrada" no título) sai na hora. Site que não responde sai se falhar
   em dois dias seguidos. Site que recusa robô (401, 403, 429) fica: não dá para saber daqui.
   Quem diz na própria página que encerrou também sai. Grava radar/links-mortos.json, que o gerar.js lê.
   O que volta a abrir volta para a lista. Uso: node links-editais.js [--seco] */
const fs = require('fs'), path = require('path'), R = __dirname, HOJE = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10), SAI = path.join(R, 'radar/links-mortos.json');
const UA = { 'user-agent': 'vernissages-sp/1.0 (+https://vernissagessp.com.br/robo.html)' }, FIM = Date.now() + 100000;
const ler = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
global.window = {}; const x = require('./dados.js'), DATA = global.window.DATA || x.DATA || x, L = new Map();
(DATA.editais || []).filter(e => !e.prazo || e.prazo >= HOJE).forEach(e => e.link && L.set(e.link, e.t));
for (const f of ['editais', 'editais-ig', 'editais-perfis', 'editais-sites', 'editais-mapas', 'editais-apoio', 'editais-resartis']) (ler(path.join(R, 'radar', f + '.json'), {}).itens || []).forEach(e => { if (e && e.link && (!e.prazo || e.prazo >= HOJE) && !/instagram\.com/.test(e.link)) L.set(e.link, e.t); });
const NAO = /\b404\b|(page|p[áa]gina|content|conte[úu]do) (was |is )?(not found|n[ãa]o (foi )?encontrad|no encontrad|inexistente)|p[áa]gina n[ãa]o existe/i;
const FECHOU = /(this (open )?call (is|has) (now )?(been )?closed|applications? (are|is|have|has) (now |been |now been )?closed|inscri[çc][õo]es (est[ãa]o )?(encerradas|fechadas)|convocatoria (est[áa] )?cerrada)/i;
async function ve(u) {
  for (let i = 0; i < 2; i++) try {
    const r = await fetch(u, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(15000) });
    if (r.status === 404 || r.status === 410) return ['morto', 'página não existe']; if (r.status >= 500) throw 0; if (!r.ok) return ['vivo'];
    if (!/html/.test(r.headers.get('content-type') || 'html')) return ['vivo'];
    const h = await r.text(), t = (/<title[^>]*>([^<]*)/i.exec(h) || [])[1] || '', txt = h.replace(/<(script|style|nav|footer|aside)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' '), f = FECHOU.exec(txt);
    if (NAO.test(t)) return ['morto', 'página não existe'];
    const de = new URL(u), para = new URL(r.url); if (de.pathname.length > 2 && para.pathname === '/' && !de.search) return ['morto', 'leva para a página inicial'];
    return f ? ['fechou', txt.slice(Math.max(0, f.index - 60), f.index + 90)] : ['vivo'];
  } catch (e) { /* tenta de novo */ }
  return ['mudo', 'não respondeu'];
}
(async () => {
  const antes = ler(SAI, {}), novo = {}, fila = [...L]; let n = 0;
  await Promise.all(Array.from({ length: 10 }, async () => { while (fila.length && Date.now() < FIM) { const [u, t] = fila.shift(), [s, por] = await ve(u); n++; if (s === 'vivo') continue;
    const a = antes[u]; novo[u] = { s, por, t: String(t).slice(0, 90), desde: a && a.s === s ? a.desde : HOJE }; } }));
  for (const [u] of fila) if (antes[u]) novo[u] = antes[u];
  for (const [u, m] of Object.entries(novo)) { m.fora = m.s === 'morto' || m.s === 'fechou' || (m.s === 'mudo' && m.desde < HOJE); console.log((m.fora ? 'FORA  ' : 'espera'), m.t, '|', m.por, '|', u); }
  console.log(`links de editais: ${n} abertos, ${Object.values(novo).filter(m => m.fora).length} fora da lista`);
  /* rede ruim aqui não pode esvaziar a página */
  if (Object.values(novo).filter(m => m.s === 'mudo').length > n / 4) return console.log('muita falha de conexão: nada gravado');
  if (!process.argv.includes('--seco')) fs.writeFileSync(SAI, JSON.stringify(novo, null, 1) + '\n'); process.exit();
})();
