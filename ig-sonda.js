'use strict';
/* ig-sonda.js: testa o que a chave de leitura do Instagram alcança (hashtag e perfil). Só imprime contagens e códigos de erro. */
const A = 'https://graph.facebook.com/v23.0', T = process.env.IG_LEITURA_TOKEN, I = process.env.IG_LEITURA_ID;
const g = async u => { const r = await fetch(A + u, { headers: { Authorization: 'Bearer ' + T } }); const j = await r.json().catch(() => ({})); return { s: r.status, uso: r.headers.get('x-business-use-case-usage') || r.headers.get('x-app-usage') || '', j }; };
(async () => {
  for (const q of ['vernissage', 'galeriadearterio']) {
    const h = await g(`/ig_hashtag_search?user_id=${I}&q=${q}`);
    console.log('#' + q, h.s, h.j.error ? h.j.error.code + ' ' + h.j.error.message : JSON.stringify(h.j.data));
    if (h.j.data) { const m = await g(`/${h.j.data[0].id}/recent_media?user_id=${I}&fields=id,caption,permalink,timestamp&limit=10`); console.log('  posts', m.s, m.j.error ? m.j.error.code + ' ' + m.j.error.message : (m.j.data || []).length); }
  }
  const p = await g(`/${I}?fields=` + encodeURIComponent('business_discovery.username(agentilcarioca){name,website,followers_count,media_count,biography}'));
  console.log('perfil', p.s, p.j.error ? p.j.error.code + ' ' + p.j.error.message : Object.keys(p.j.business_discovery || {}), 'uso', p.uso);
})();
