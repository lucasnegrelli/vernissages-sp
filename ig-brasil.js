'use strict';
/* ig-brasil.js: acha e lê casas de arte de todo o Brasil pela API oficial do Instagram (só leitura, perfis profissionais).
   1ª volta: os @ de ig-brasil.txt. 2ª volta: os @ que essas casas mais marcam nas legendas e que se descrevem como espaço de arte.
   Não publica nada: grava ig-brasil-saida.json para conferência. Para quando a Meta avisa que o limite está perto. */
const fs = require('fs');
const A = 'https://graph.facebook.com/v23.0', T = process.env.IG_LEITURA_TOKEN, I = process.env.IG_LEITURA_ID;
const TETO = 88, MAX2 = +process.env.SEGUNDA || 0;
const cid = {}, fila = [];
for (const l of fs.readFileSync(process.env.LISTA || 'ig-brasil.txt', 'utf8').split(/\r?\n/)) { const [c, ...h] = l.trim().split(/\s+/); for (const x of h) if (!cid[x]) { cid[x] = c; fila.push(x); } }
const out = {}, marc = {}; let uso = 0, parar = '';
const ARTE = /galeria|gallery|museu|museum|arte contempor|artes visuais|exposi|centro cultural|espaço (de arte|cultural|independente)|instituto|pinacoteca|ateli/i;
async function ler(h) {
  const f = `business_discovery.username(${h}){username,name,website,biography,followers_count,media_count,media.limit(${+process.env.POSTS || 14}){caption,media_type,media_url,permalink,timestamp,children{media_type,media_url}}}`;
  const r = await fetch(`${A}/${I}?fields=${encodeURIComponent(f)}`, { headers: { Authorization: 'Bearer ' + T }, signal: AbortSignal.timeout(30000) });
  for (const k of ['x-app-usage', 'x-business-use-case-usage']) { const v = r.headers.get(k); if (v) for (const n of v.matchAll(/"(?:call_count|total_cputime|total_time)":(\d+)/g)) uso = Math.max(k === 'x-app-usage' ? 0 : uso, +n[1]); }
  const j = await r.json().catch(() => ({}));
  if (j.error) { if ([190, 10, 200, 4, 17, 32, 613].includes(j.error.code)) parar = j.error.code + ' ' + j.error.message; return null; }
  return j.business_discovery;
}
async function volta(l, v) {
  for (const h of l) {
    if (parar || uso >= TETO) { console.log('parei em', h, parar || 'uso ' + uso + '%'); parar = parar || 'uso'; return; }
    let d = null; try { d = await ler(h); } catch (_) {}
    if (d && (v === 1 || ARTE.test((d.name || '') + ' ' + (d.biography || '')))) {
      const M = ((d.media || {}).data || []).map(m => ({ d: (m.timestamp || '').slice(0, 10), u: m.permalink, t: m.media_type, c: (m.caption || '').slice(0, 1100), i: [m.media_type === 'VIDEO' ? null : m.media_url, ...(((m.children || {}).data) || []).filter(x => x.media_type !== 'VIDEO').map(x => x.media_url)].filter(Boolean).slice(0, 8) }));
      out[h] = { v, c: cid[h] || '', n: d.name, w: d.website, b: d.biography, s: d.followers_count, m: M };
      const vi = new Set(); M.forEach(m => (m.c.match(/@[A-Za-z0-9._]{3,30}/g) || []).forEach(x => vi.add(x.slice(1).replace(/\.+$/, '').toLowerCase())));
      vi.forEach(x => (marc[x] = marc[x] || new Set()).add(h));
    }
    await new Promise(k => setTimeout(k, 350));
  }
}
(async () => {
  await volta(fila, 1);
  console.log('1ª volta:', Object.keys(out).length, 'de', fila.length, '| uso', uso + '%');
  const vistos = new Set(fila.map(x => x.toLowerCase())), sinal = /galeria|gallery|museu|arte|centro|espaco|cultura|instituto|casa|ateli|pinacoteca/;
  const seg = Object.keys(marc).filter(x => !vistos.has(x)).sort((a, b) => (sinal.test(b) - sinal.test(a)) || marc[b].size - marc[a].size).slice(0, MAX2);
  await volta(seg, 2);
  for (const h in out) out[h].marcadoPor = [...(marc[h.toLowerCase()] || [])].slice(0, 8);
  console.log('total:', Object.keys(out).length, '| uso', uso + '%', parar);
  console.log('não abriram:', fila.filter(x => !out[x]).join(' '));
  fs.writeFileSync('ig-brasil-saida.json', JSON.stringify(out));
})();
