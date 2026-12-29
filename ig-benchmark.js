'use strict';
/* ig-benchmark.js: o que funciona nas contas de arte que a gente admira. Sem IA, só leitura, pela API oficial do Instagram.
   Cada post é comparado com a mediana da própria conta (3x = três vezes o normal dali), então conta grande e pequena valem igual.
   Grava benchmark.json (números) e bench/<conta>-<n>.jpg (capa dos 3 melhores e dos 2 piores), para olhar numa sessão.
   Contas em ig-benchmark.txt. */
const fs = require('fs'), path = require('path');
const A = 'https://graph.facebook.com/v23.0', T = process.env.IG_LEITURA_TOKEN, I = process.env.IG_LEITURA_ID;
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
/* só post com 2 dias ou mais: antes disso a curtida ainda está chegando */
function mede(d, agora = Date.now()) {
  const M = (((d || {}).media || {}).data || []).filter(m => m.like_count != null && agora - Date.parse(m.timestamp) > 1728e5);
  if (M.length < 8) return null;
  const nota = m => m.like_count + 3 * (m.comments_count || 0), base = Math.max(1, med(M.map(nota)));
  return { conta: d.username, seg: d.followers_count, base, posts: M.map(m => ({ x: +(nota(m) / base).toFixed(2), l: m.like_count, c: m.comments_count || 0, tipo: m.media_product_type === 'REELS' || m.media_type === 'VIDEO' ? 'reel' : m.media_type === 'CAROUSEL_ALBUM' ? 'carrossel' : 'foto', n: ((m.children || {}).data || []).length || 1, quando: m.timestamp, u: m.permalink, leg: (m.caption || '').slice(0, 220), tam: (m.caption || '').length, img: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_type === 'CAROUSEL_ALBUM' ? ((((m.children || {}).data || [])[0] || {}).media_url || m.media_url) : m.media_url })).sort((a, b) => b.x - a.x) };
}
module.exports = { mede, med };
if (require.main === module) (async () => {
  let sharp = null; try { sharp = require(path.join(__dirname, '.render/node_modules/sharp')); } catch (e) {}
  const out = [], sem = []; let para = ''; fs.mkdirSync('bench', { recursive: true });
  for (const l of fs.readFileSync('ig-benchmark.txt', 'utf8').split(/\r?\n/)) { const [g, ...h] = l.trim().split(/\s+/); for (const x of h) {
    if (para) break;
    const f = `business_discovery.username(${x}){username,followers_count,media.limit(40){caption,media_type,media_product_type,media_url,permalink,timestamp,like_count,comments_count,children{media_type,media_url}}}`;
    try {
      const r = await fetch(`${A}/${I}?fields=${encodeURIComponent(f)}`, { headers: { Authorization: 'Bearer ' + T }, signal: AbortSignal.timeout(30000) }), j = await r.json();
      if (j.error) { if ([190, 10, 200, 4, 17, 32, 613].includes(j.error.code)) para = String(j.error.code); sem.push(x + ' ' + j.error.code); continue; }
      const m = mede(j.business_discovery); if (!m) { sem.push(x + ' poucos'); continue; } m.g = g;
      const pick = [...m.posts.slice(0, 3), ...m.posts.slice(-2)];
      if (sharp) await Promise.all(pick.map(async (p, i) => { if (!p.img) return; try { const b = Buffer.from(await (await fetch(p.img, { signal: AbortSignal.timeout(20000) })).arrayBuffer()); const t = await sharp(b).metadata(); p.ar = +(t.width / t.height).toFixed(2); p.f = `${x}-${i}.jpg`; await sharp(b).resize(380).jpeg({ quality: 78 }).toFile('bench/' + p.f); } catch (e) {} }));
      m.posts.forEach(p => delete p.img); out.push(m);
    } catch (e) { sem.push(x + ' ' + e.message.slice(0, 30)); }
    await new Promise(k => setTimeout(k, 300));
  } }
  fs.writeFileSync('benchmark.json', JSON.stringify(out));
  const P = out.flatMap(o => o.posts); for (const t of ['foto', 'carrossel', 'reel']) { const q = P.filter(p => p.tipo === t); console.log(t, q.length, 'mediana', med(q.map(p => p.x)), 'acima de 2x', Math.round(100 * q.filter(p => p.x >= 2).length / (q.length || 1)) + '%'); }
  console.log(out.length, 'contas; sem leitura:', sem.join(', '), para && 'parou no limite ' + para);
})();
