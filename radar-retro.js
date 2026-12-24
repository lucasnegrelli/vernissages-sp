#!/usr/bin/env node
/* radar-retro.js — acha a foto das mostras do acervo que ficaram sem imagem, inclusive as que já encerraram (23/12/2026)

   Por quê: o caçador (cacar-imagens.js) só olha o dados.js. Mostra que saía de cartaz sem foto nunca mais era
   procurada: 162 das 312 do acervo estavam assim.

   Como: para cada casa junta os endereços do site (listas de mostras, inclusive as passadas, sitemap e a busca do
   WordPress) e a busca da imprensa de arte que aceita robô; escolhe a página que fala daquela mostra (título ou artista no título
   da página, e ano batendo); baixa as fotos dela e descarta logo, convite chapado e o que também está na capa do site.
   Respeita robots.txt, não insiste em site que bloqueia e não usa IA.

   A foto escolhida mora em fotos-acervo.json { id: { img, cred, fonte } }; o gerar.js usa quando a mostra não tem foto.

   Uso: node radar-retro.js [--so=texto] [--max=N]   procura e grava candidatas em PENDENTE/retro/
        node radar-retro.js --auto                   só o que está em cartaz ou por abrir; aplica as certas: nome do arquivo cita a mostra ou o artista
        node radar-retro.js --aplicar=escolhas.json  { "id": 2 } aplica as escolhidas a olho */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { permitido, pegar, semTags, decodifica, norm, meta, periodos } = require('./sites-mostras.js');
const { chapado, CORTE } = require('./flyer.js');
const RAIZ = __dirname, SAIDA = path.join(RAIZ, 'PENDENTE', 'retro'), ARQ = path.join(RAIZ, 'fotos-acervo.json');
const UA = 'Mozilla/5.0 (compatible; vernissages-sp/1.0; +https://vernissagessp.com.br/robo.html)';
const argv = process.argv.slice(2), flag = (n, d) => { const a = argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const AUTO = argv.includes('--auto'), SO = norm(flag('so', '')), MAX = +flag('max', 0);
const HOJE = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
const lerJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const sharp = () => { for (const p of [process.env.SHARP, path.join(process.env.RENDER_DIR || path.join(RAIZ, '.render'), 'node_modules', 'sharp'), 'sharp']) { try { if (p) return require(p); } catch (e) { /* próximo */ } } throw new Error('sharp não encontrado'); };

const VAZIAS = new Set('the and com dos das uma por para que exposicao mostra arte sao paulo galeria coletiva individual seu sua mais nos nas entre sobre ate'.split(' '));
const pal = s => [...new Set(norm(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !VAZIAS.has(w)))];
const titulo = e => e.t.split(' — ')[0];
const nomes = e => (e.a || (e.t.split(' — ')[1] || '')).split(/,| e /).map(x => x.trim()).filter(x => x && !/coletiva|individual/i.test(x));
/* quanto de um texto fala da mostra: 2 = título inteiro, 1,5 = artista inteiro (mostra de até 3 nomes), 0 = nada */
function fala(e, texto) {
  const jt = x => norm(x).replace(/[^a-z0-9]/g, ''), colado = jt(texto.trim().split(' ')[0] || ''), tj = jt(titulo(e));
  if (colado.length >= 14 && (tj.startsWith(colado) || colado.startsWith(tj) && tj.length >= 14)) return 2;   // endereço sem hífen: /coisasquebrilhamnoescuro
  const B = new Set(pal(texto)), T = pal(titulo(e)), tem = l => l.length && l.filter(w => B.has(w)).length / l.length;
  let s = 0;
  if (T.length >= 2 ? tem(T) >= 0.75 : T.length && T[0].length > 4 && tem(T) === 1) s = 1 + tem(T);
  const N = nomes(e); if (N.length && N.length <= 3 && N.some(n => { const p = pal(n); return p.length >= 2 && tem(p) === 1; })) s = s ? s + 1 : 1.5;
  return s;
}
const raiz = u => new URL(u).hostname.replace(/^www\./, '');
const LISTA = /exposi|exhibi|mostra|programac|agenda|passad|past|anterior|encerrad|arquivo|archive|viewing/i;
const NAO = /\.(?:pdf|jpe?g|png|zip)(?:$|\?)|mailto:|\/feed|wp-login|facebook|instagram|\?replytocom|carrinho|cart|\/artists?\/?$|\/en\//i;
function links(html, base) {
  const o = new Map();
  for (const m of html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    try { const u = new URL(decodifica(m[1]), base); u.hash = ''; if (/^https?:$/.test(u.protocol)) o.set(u.href, ((o.get(u.href) || '') + ' ' + semTags(m[2])).trim()); } catch (e) { /* link torto */ }
  }
  return o;
}
async function mapaDaCasa(site) {
  const urls = new Map(), capa = await pegar(site);
  if (capa.erro) return { erro: capa.erro, urls };
  const dom = raiz(capa.url), poe = (h, b) => { const l = []; for (const [u, t] of links(h, b)) if (raiz(u) === dom && !NAO.test(u)) { if (!urls.has(u) || t.length > urls.get(u).length) urls.set(u, t); l.push(u); } return l; };
  poe(capa.html, capa.url);
  const vistos = new Set(), fila = [...urls].filter(([u, t]) => new URL(u).pathname.split('/').filter(Boolean).length <= 3 && (LISTA.test(new URL(u).pathname) || LISTA.test(t) && t.length < 40)).map(x => x[0]).sort((a, b) => a.length - b.length);
  for (let i = 0; i < fila.length && vistos.size < 10; i++) {
    const u = fila[i]; if (vistos.has(u)) continue; vistos.add(u);
    const h = await pegar(u); if (h.erro) continue;
    poe(h.html, h.url).forEach(x => { if (/passad|past|anterior|encerrad|archive|arquivo|\/page\/[23]\/?$|[?&]page=[23]$|\/2026\/?$|year=2026/i.test(x) && !vistos.has(x)) fila.splice(i + 1, 0, x); });
  }
  const org = new URL(capa.url).origin; let mapas = [org + '/sitemap.xml', org + '/wp-sitemap.xml', org + '/sitemap_index.xml'], n = 0;
  for (let i = 0; i < mapas.length && n < 12; i++) {
    const h = await pegar(mapas[i]); if (h.erro || !/<(urlset|sitemapindex)/i.test(h.html)) continue; n++;
    const l = [...h.html.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/gi)].map(m => decodifica(m[1]));
    if (/<sitemapindex/i.test(h.html)) l.filter(x => !/image|video|author|tag|categor|taxonom|product|obra|artist/i.test(x) || /expos|exhib/i.test(x)).sort((a, b) => /expos|exhib|event|program/i.test(b) - /expos|exhib|event|program/i.test(a)).slice(0, 8).forEach(x => mapas.includes(x) || mapas.push(x));
    else l.forEach(x => { try { if (raiz(x) === dom && !NAO.test(x) && !urls.has(x)) urls.set(x, ''); } catch (e) { /* endereço torto */ } });
    if (i < 3 && l.length) mapas = mapas.filter((x, k) => k <= i || k > 2);
  }
  return { urls, org, wp: /wp-content|wp-json/i.test(capa.html), capa: new Set(fotos(capa.html, capa.url).map(nomeFoto)) };
}
const nomeFoto = u => { try { return norm(decodeURIComponent((/wixstatic\.com\/media\/([^/]+)/.exec(u) || [])[1] || new URL(u).pathname.split('/').pop())).replace(/-\d+x\d+(?=\.)/, ''); } catch (e) { return u; } };
const RUIM = /logo|icon|avatar|placeholder|sprite|selo|patroc|favicon|cropped-|\.svg|\.gif|barra-gov|loader|blank|convite|flyer|banner|cartaz/i;
function fotos(html, base) {
  html = html.replace(/\\\//g, '/');                                       // endereço dentro de JSON vem com a barra escapada
  const c = [], og = meta(html, 'og:image'); if (og) c.push(og);
  const corpo = html.replace(/<(header|nav|footer|aside)\b[\s\S]*?<\/\1>/gi, ' ');
  for (const m of corpo.matchAll(/\b(?:data-(?:src|lazy-src|original|large_image|full|image|bg)|src|href|content)\s*=\s*["']([^"']+?\.(?:jpe?g|png|webp)(?:\?[^"']*)?)["']/gi)) c.push(m[1]);
  for (const m of corpo.matchAll(/srcset\s*=\s*["']([^"']+)["']/gi)) { const l = m[1].split(/,\s+/).map(x => x.trim().split(/\s+/)).sort((a, b) => parseInt(b[1]) - parseInt(a[1])); if (l[0][0]) c.push(l[0][0]); }
  for (const m of corpo.matchAll(/url\((?:&quot;|["'])?([^)"'&]+\.(?:jpe?g|png|webp)[^)"'&]*)/gi)) c.push(m[1]);
  for (const m of corpo.matchAll(/<img\b[^>]*?(?:data-src|src)\s*=\s*["']([^"']+)["']/gi)) c.push(m[1]);
  for (const m of corpo.matchAll(/(?:https:\/\/static\.wixstatic\.com\/media\/|"uri":")([0-9a-f]{6}_[0-9a-f]{32}(?:~|%7E)mv2(?:_d_\d+_\d+_s_\d+_\d+)?\.(?:jpe?g|png|webp))/gi)) c.push('https://static.wixstatic.com/media/' + m[1].replace(/%7E/i, '~'));   // Wix: a original, sem o recorte
  const v = new Set();
  return c.map(x => { try { return new URL(decodifica(x), base).href; } catch (e) { return ''; } }).filter(u => { if (!/^https?:/.test(u) || RUIM.test(u.split('/').pop())) return false; const k = nomeFoto(u); if (v.has(k)) return false; v.add(k); return true; });
}
const maiores = u => [...new Set([u.replace(/-\d+x\d+(\.\w+)(\?|$)/, '$1$2'), /[/,]w_\d+/.test(u) ? u.replace(/w_\d+/, 'w_1600').replace(/h_\d+/, 'h_1600') : u, /[?&]format=\d+w/.test(u) ? u.replace(/format=\d+w/, 'format=1500w') : u, u])];

async function paginas(e, casa) {
  const c = [];
  for (const [u, t] of casa.urls) { const s = fala(e, decodeURIComponent((() => { try { return new URL(u).pathname; } catch (x) { return ''; } })().replace(/%(?![0-9a-f]{2})/gi, '')).replace(/[-_/]/g, ' ') + ' ' + t.slice(0, 200)); if (s) c.push({ u, s: s + (LISTA.test(u) ? 0.3 : 0) }); }
  if (casa.wp && casa.org) {
    for (const q of [titulo(e), nomes(e)[0]].filter(Boolean)) {
      const h = await devagar(`${casa.org}/wp-json/wp/v2/search?per_page=10&search=${encodeURIComponent(q)}`);
      let l = []; try { l = JSON.parse(h.html); } catch (x) { /* sem busca aberta */ }
      if (Array.isArray(l)) l.forEach(x => { const s = x.url && fala(e, x.title || ''); if (s && !NAO.test(x.url)) c.push({ u: x.url, s: s + 0.2 }); });
    }
  }
  const m = new Map(); c.sort((a, b) => b.s - a.s).forEach(x => m.has(x.u) || m.set(x.u, x)); return [...m.values()].slice(0, 5);
}
/* a página é mesmo desta mostra? Título dela fala da mostra e as datas não desmentem */
function confere(e, h, imprensa) {
  const cab = [meta(h.html, 'og:title'), semTags((h.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]), ...[...h.html.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)].slice(0, 6).map(m => semTags(m[1]))].join(' ');
  const s = fala(e, cab); if (!s) return 0;
  const txt = semTags(h.html).slice(0, 6000), ps = periodos(txt);
  const bate = ps.some(p => Math.abs(Date.parse(p.ini) - Date.parse(e.ini)) < 12 * 864e5 || (e.fim && p.fim === e.fim));
  if (ps.length && !bate && !imprensa) return 0;                  // matéria cita outras datas; a casa e o ano já foram conferidos
  return bate ? s + 1 : /2026/.test(txt + h.url + meta(h.html, 'article:published_time')) && s >= (imprensa ? 1.5 : 2) ? s : 0;
}
/* a agenda deles responde 403 ao robô: não insistimos. A busca do site atende, e é por ela que se acha a matéria */
/* a imprensa: um pedido por vez em cada veículo, com pausa; 429 ou 403 encerra aquele veículo na rodada */
const IMPRENSA = ['https://artequeacontece.com.br', 'https://dasartes.com.br', 'https://arteref.com', 'https://artebrasileiros.com.br', 'https://sopacultural.com', 'https://saopauloparacriancas.com.br', 'https://saopaulosecreto.com', 'https://ncnews.com.br', 'https://harpersbazaar.uol.com.br'];
const filas = new Map(), fechou = new Set();
const devagar = u => {
  const o = new URL(u).origin, imp = IMPRENSA.includes(o); if (!imp) return pegar(u);
  const r = (filas.get(o) || Promise.resolve()).then(async () => {
    if (fechou.has(o)) return { erro: 'parado' };
    const h = await pegar(u); if (/HTTP (429|403)/.test(h.erro || '')) { fechou.add(o); console.log(o + ': ' + h.erro + ', parei'); }
    await new Promise(k => setTimeout(k, o.includes('artequeacontece') ? 1500 : 350)); return h;
  });
  filas.set(o, r); return r;
};
const VEICULOS = IMPRENSA.map(org => ({ urls: new Map(), wp: true, org, capa: new Set(), imprensa: true }));

let vez = 0;
async function procurar(e, casa) {
  const k = vez++ % VEICULOS.length, veic = [...VEICULOS.slice(k), ...VEICULOS.slice(0, k)];   // cada mostra começa por um veículo: ninguém recebe tudo de uma vez
  const S = sharp(), r = { id: e.id, t: e.t, v: e.v, a: e.a, ini: e.ini, fim: e.fim, cands: [] }, md = new Set();
  for (const [fonte, onde] of [['casa', casa], ...veic.map(v => ['imprensa', v])]) {
    if (!onde || !(onde.urls.size || onde.wp)) continue;
    for (const p of (await paginas(e, onde)).slice(0, fonte === 'imprensa' ? 2 : 5)) {
      const h = await devagar(p.u); if (h.erro) continue;
      if (fonte === 'imprensa' && !pal(e.v).some(w => norm(semTags(h.html)).includes(w))) continue;
      const nota = confere(e, h, fonte === 'imprensa'); if (!nota) continue;
      r.pag = r.pag || h.url;
      for (const f of fotos(h.html, h.url).slice(0, 14)) {
        if (r.cands.length >= 6) break;
        if (onde.capa.has(nomeFoto(f)) && !fala(e, nomeFoto(f).replace(/[-_.]/g, ' '))) continue;
        for (const g of maiores(f)) {
          try {
            if (!(await permitido(g))) break;
            const q = await fetch(g, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) }); if (!q.ok) continue;
            const b = Buffer.from(await q.arrayBuffer()); if (b.length < 15000) continue;
            const m = await S(b).metadata(); if (m.width < 600 || m.height < 350 || m.width / m.height > 2.6) break;
            const k = crypto.createHash('md5').update(b).digest('hex'); if (md.has(k)) break; md.add(k);
            const ch = await chapado(b); if (ch >= CORTE) break;
            const arq = `${e.id.slice(0, 90)}__${r.cands.length + 1}.jpg`;
            await S(b).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 84 }).toFile(path.join(SAIDA, arq));
            const nf = nomeFoto(f).replace(/[-_.]/g, ' ');
            r.cands.push({ arq, url: g, pag: h.url, fonte, nota, w: m.width, h: m.height, chapa: +ch.toFixed(2), cita: !!fala(e, nf) || nomes(e).length <= 3 && nomes(e).some(n => { const l = pal(n).pop(); return l && l.length > 4 && nf.includes(l); }) });
            break;
          } catch (x) { if (/sharp/.test(x.message)) throw x; /* senão, próxima variante */ }
        }
      }
      if (r.cands.length) break;
    }
    if (r.cands.length >= 1) break;
  }
  return r;
}
/* mostra que ainda está na agenda: a home lê o dados.js, então a foto entra lá também */
function naAgenda(r, rel) {
  const f = path.join(RAIZ, 'dados.js'), L = fs.readFileSync(f, 'utf8').split('\n'), q = s => JSON.stringify(s);
  const i = L.findIndex(l => l.startsWith('{t:' + q(r.t) + ',') && l.includes(',v:' + q(r.v) + ',') && /,img:"",cred:""/.test(l));
  if (i < 0) return; L[i] = L[i].replace(/,img:"",cred:""/, () => `,img:${q(rel)},cred:${q('Cortesia ' + r.v)}`); fs.writeFileSync(f, L.join('\n'));
}
function aplicar(lista) {
  const F = lerJSON(ARQ, {});
  if (argv.includes('--so-novas')) lista = lista.filter(({ r }) => !F[r.id]);
  for (const { r, c } of lista) {
    let rel = 'img/' + r.id.replace(/--/, '-').slice(0, 80).replace(/-$/, '') + '.jpg';
    if (fs.existsSync(path.join(RAIZ, rel)) && (F[r.id] || {}).img !== rel) rel = rel.replace('.jpg', '-acervo.jpg');   // nunca por cima de foto que já existe: pode estar num post
    fs.copyFileSync(path.join(SAIDA, c.arq), path.join(RAIZ, rel));
    naAgenda(r, rel);
    F[r.id] = { img: rel, cred: `${c.fonte === 'imprensa' ? 'Divulgação' : 'Cortesia'} ${r.v}`, fonte: c.pag };
  }
  fs.writeFileSync(ARQ, JSON.stringify(Object.fromEntries(Object.entries(F).sort()), null, 1) + '\n');
  console.log(`aplicadas: ${lista.length} · fotos-acervo.json: ${Object.keys(F).length}`);
}
/* casas cuja imagem de divulgação é cartaz com foto embaixo do texto: o filtro de cor chapada não pega. Só a olho.
   Medido em 23/12/2026: sem elas, o automático acertou 43 de 43 contra o julgamento a olho. */
const SO_CARTAZ = /^(MAB FAAP|Museu Judaico|Museu Afro|Museu de Arte Sacra|Centro Cultural São Paulo)/;
async function main() {
  const esc = flag('aplicar', '');
  if (esc) { const E = lerJSON(esc, {}), R = lerJSON(path.join(SAIDA, 'candidatas.json'), []); return aplicar(Object.entries(E).map(([id, n]) => { const r = R.find(x => x.id === id); if (!r || !r.cands[n - 1]) throw new Error('escolha sem candidata: ' + id); return { r, c: r.cands[n - 1] }; })); }
  fs.mkdirSync(SAIDA, { recursive: true });
  const F = lerJSON(ARQ, {}), W = {}; new Function('window', fs.readFileSync(path.join(RAIZ, 'dados.js'), 'utf8'))(W);
  const sites = new Map(W.DATA.venues.map(v => [v.name, v.site]));
  let alvo = lerJSON(path.join(RAIZ, 'acervo.json'), { expos: [] }).expos.filter(e => !e.img && !F[e.id] && (!SO || norm(e.t + ' ' + e.v).includes(SO)));
  const hj = new Date().toISOString().slice(0, 10), aberta = e => !e.fim || e.fim >= hj;
  if (AUTO) alvo = alvo.filter(aberta);                                      // a rotina só procura o que está em cartaz: encerrada que não achou, não acha mais (pedido de 23/12/2026)
  if (MAX) alvo = alvo.slice(0, MAX);
  alvo.sort((a, b) => aberta(b) - aberta(a));                                 // em cartaz primeiro
  const ate = Date.now() + 15 * 60000;                                       // teto: o que sobrar fica para a próxima rodada
  const g = new Map(); alvo.forEach(e => g.has(e.v) ? g.get(e.v).push(e) : g.set(e.v, [e]));
  console.log(`sem foto: ${alvo.length} mostras em ${g.size} casas`);
  await chapado(await sharp()({ create: { width: 9, height: 9, channels: 3, background: '#fff' } }).png().toBuffer());   // sem a biblioteca de imagem, para aqui em vez de descartar tudo calado
  const R = [], fila = [...g], porSite = new Map();
  await Promise.all(Array.from({ length: 14 }, async () => {
    while (fila.length && Date.now() < ate) {
      const [v, l] = fila.shift(), site = sites.get(v) || l[0].site;
      if (site && !porSite.has(site)) porSite.set(site, mapaDaCasa(site).catch(x => ({ erro: x.message, urls: new Map(), capa: new Set() })));
      const casa = site ? await porSite.get(site) : null;
      for (const e of l) { const r = await procurar(e, casa).catch(x => ({ id: e.id, t: e.t, v, cands: [], erro: x.message })); if (casa && casa.erro) r.casaErro = casa.erro; r.urls = casa ? casa.urls.size : 0; R.push(r); }
      fs.writeFileSync(path.join(SAIDA, 'candidatas.json'), JSON.stringify(R, null, 1));
      console.log(`${R.length}/${alvo.length} · ${v} · ${l.length} mostras, ${R.filter(r => r.v === v && r.cands.length).length} com candidata${casa && casa.erro ? ' · ' + casa.erro : ''}`);
    }
  }));
  R.sort((a, b) => a.id < b.id ? -1 : 1);
  fs.writeFileSync(path.join(SAIDA, 'candidatas.json'), JSON.stringify(R, null, 1));
  console.log(`com candidata: ${R.filter(r => r.cands.length).length} · sem: ${R.filter(r => !r.cands.length).length}`);
  if (AUTO) {
    const certas = R.filter(r => !SO_CARTAZ.test(r.v)).map(r => ({ r, c: r.cands.find(c => c.cita && c.nota >= 2 && c.chapa < 0.6) })).filter(x => x.c);
    fs.writeFileSync(path.join(SAIDA, 'auto.json'), JSON.stringify(Object.fromEntries(certas.map(({ r, c }) => [r.id, r.cands.indexOf(c) + 1]))));   // o workflow reaplica por aqui se o site mudar no meio da rodada
    aplicar(certas);
  }
}
if (require.main === module) main().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
