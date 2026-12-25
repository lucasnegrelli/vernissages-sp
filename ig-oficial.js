'use strict';
/* ig-oficial.js: lê o perfil público das casas pela API oficial da Meta, de graça (25/12/2026).

   Por quê: o Apify cobra por post e para quando o crédito do mês acaba. A API oficial tem o
   "business discovery": uma conta profissional consulta os posts de outra conta profissional.

   Precisa de dois segredos no GitHub:
     IG_LEITURA_TOKEN  token do Facebook com instagram_basic, instagram_manage_insights e pages_read_engagement
     IG_LEITURA_ID     número da nossa conta do Instagram (não é o @)
   O IG_TOKEN_VERNISSAGESSP, que publica os posts, NÃO serve: é de outro tipo de login.

   Limites: não lê conta pessoal, conta com restrição de idade nem stories. Perfil que não abre
   volta como { username, error }, igual ao Apify, e aparece no resumo da rodada.

   Devolve os posts no mesmo formato do Apify, para instagram.js e radar-ig.js não mudarem. */
const API = 'https://graph.facebook.com/v23.0';
const ligado = () => !!(process.env.IG_LEITURA_TOKEN && process.env.IG_LEITURA_ID);
const TIPO = { CAROUSEL_ALBUM: 'Sidecar', IMAGE: 'Image', VIDEO: 'Video' };
const BASE = 'id,caption,media_type,media_url,permalink,timestamp';

const codigo = link => (String(link || '').match(/\/(?:p|reel|tv)\/([^/?#]+)/) || [])[1] || '';

function paraPost(m, handle) {
  const filhos = ((m.children || {}).data || []).filter(c => c.media_type !== 'VIDEO').map(c => c.media_url).filter(Boolean);
  const capa = m.media_type === 'VIDEO' ? null : m.media_url || null;
  return {
    shortCode: codigo(m.permalink) || m.id, ownerUsername: handle, url: m.permalink, type: TIPO[m.media_type] || 'Image',
    caption: m.caption || '', timestamp: m.timestamp, displayUrl: capa, images: filhos.length ? filhos : capa ? [capa] : []
  };
}

async function pedir(handle, limite, campos) {
  const u = `${API}/${encodeURIComponent(process.env.IG_LEITURA_ID)}?fields=` +
    encodeURIComponent(`business_discovery.username(${handle}){media.limit(${limite}){${campos}}}`);
  const r = await fetch(u, { headers: { Authorization: 'Bearer ' + process.env.IG_LEITURA_TOKEN }, signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) { const e = new Error(String((j.error || {}).message || 'HTTP ' + r.status).slice(0, 160)); e.codigo = (j.error || {}).code; throw e; }
  return ((j.business_discovery || {}).media || {}).data || [];
}

/* token inválido (190), sem permissão (10, 200) ou limite de uso (4, 17, 32, 613): insistir nos outros perfis não adianta */
const PARA = new Set([190, 10, 200, 4, 17, 32, 613]);

async function buscar(handles, opc) {
  const { dias = 10, limite = 8, espera = 1200 } = opc || {};
  const corte = Date.now() - dias * 864e5, saida = [];
  let filhos = true, seguidos = 0;
  for (const h of handles) {
    if (!/^[A-Za-z0-9._]+$/.test(h)) { saida.push({ username: h, error: 'nome de perfil inválido' }); continue; }
    try {
      let lista;
      try { lista = await pedir(h, limite, BASE + (filhos ? ',children{media_type,media_url}' : '')); }
      catch (e) {
        /* a documentação não garante "children" aqui dentro: se a API recusar o campo, segue só com a capa */
        if (!filhos || !/children|nonexisting field/i.test(e.message)) throw e;
        filhos = false; lista = await pedir(h, limite, BASE);
        console.log('  a API não devolve o carrossel de outra conta: seguindo só com a capa');
      }
      seguidos = 0;
      for (const m of lista) if (Date.parse(m.timestamp) >= corte) saida.push(paraPost(m, h));
    } catch (e) {
      saida.push({ username: h, error: e.message });
      if (PARA.has(e.codigo)) {
        console.error(`Instagram oficial parou em @${h} (código ${e.codigo}): ${e.message}`);
        if (!saida.some(p => p.shortCode)) process.exit(3);
        break;
      }
      if (++seguidos >= 15) { console.error('15 perfis seguidos sem abrir: parei'); break; }
    }
    if (espera) await new Promise(ok => setTimeout(ok, espera));
  }
  return saida;
}

module.exports = { ligado, buscar, paraPost, codigo };
