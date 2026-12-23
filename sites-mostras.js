#!/usr/bin/env node
/* ============================================================
   sites-mostras.js — lê o site oficial das casas e escreve as mostras no
   dados.js, POR REGRA, sem IA (23/12/2026)

   Por quê: em 23/12/2026, 79 das 134 casas estavam sem mostra. O Instagram
   depende do Apify (o limite do mês acabou), o agregador passou a responder
   403 e a leitura de domingo dependia de crédito de IA. Os sites oficiais
   seguiam no ar com tudo publicado. O radar já abria esses sites, mas só
   dizia "tem sinal de exposição": não lia título nem data.

   O que faz, para cada casa com site:
     1. acha a página de lista (radar/fontes-mostras.json ou descoberta pelos
        links do menu) e, nela, os links de cada exposição;
     2. abre cada página e lê título, período e imagem;
     3. mostra nova só entra com período COMPLETO (abertura e encerramento),
        em cartaz ou abrindo em até 45 dias, com título limpo e em São Paulo;
     4. mostra que já existe só é completada (fim que faltava). Data diferente
        da nossa vira dúvida, nunca troca sozinha;
     5. imagem: baixa para img/ e passa pelo flyer.js. Convite, logo ou foto
        pequena não entra: a mostra fica sem imagem, para o caçador;
     6. o resto vai para a lista de dúvidas. Dúvida nunca vira entrada.

   A descrição é montada com os fatos lidos (artista, casa, período). O texto
   da galeria não é copiado.

   Respeita o robots.txt de cada site e não insiste em quem responde 403.

   Uso: node sites-mostras.js [--seco] [--so=trecho do nome] [--hoje=AAAA-MM-DD]
        [--relatorio=arquivo.md]
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const { ehFlyer } = require('./flyer.js');

const RAIZ = __dirname;
const DADOS = path.join(RAIZ, 'dados.js');
const FONTES = path.join(RAIZ, 'radar', 'fontes-mostras.json');
const UA = 'Mozilla/5.0 (compatible; vernissages-sp/1.0; +https://vernissagessp.com.br/robo.html)';
const argv = process.argv.slice(2);
const flag = (n, d) => { const a = argv.find(x => x.startsWith(`--${n}=`)); return a ? a.split('=').slice(1).join('=') : d; };
const SECO = argv.includes('--seco');
const HOJE = flag('hoje', new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));
const MAX_POR_CASA = 10;

const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const aspas = s => String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const dias = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const br = d => d.split('-').reverse().join('/');
const ENT = { amp: '&', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', ordm: 'º', ordf: 'ª', ccedil: 'ç', Ccedil: 'Ç', atilde: 'ã', Atilde: 'Ã', otilde: 'õ', Otilde: 'Õ', aacute: 'á', Aacute: 'Á', eacute: 'é', Eacute: 'É', iacute: 'í', Iacute: 'Í', oacute: 'ó', Oacute: 'Ó', uacute: 'ú', Uacute: 'Ú', agrave: 'à', Agrave: 'À', acirc: 'â', Acirc: 'Â', ecirc: 'ê', Ecirc: 'Ê', ocirc: 'ô', Ocirc: 'Ô', uuml: 'ü', ouml: 'ö', auml: 'ä', ntilde: 'ñ' };
const decodifica = s => String(s || '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&([a-z]+);/gi, (m, n) => ENT[n] || ' ');
const semTags = h => decodifica(String(h || '').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|svg|noscript|nav|footer)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/[\u200b\u00ad]/g, '').replace(/\s+/g, ' ').trim();

/* ---------- datas ---------- */
const MES = { jan: 1, feb: 2, fev: 2, mar: 3, apr: 4, abr: 4, may: 5, mai: 5, jun: 6, jul: 7, aug: 8, ago: 8, sep: 9, set: 9, oct: 10, out: 10, nov: 11, dec: 12, dez: 12 };
const NOMES = '(?:janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|january|february|march|april|may|june|july|august|september|october|november|december|jan|fev|feb|mar|abr|apr|mai|jun|jul|ago|aug|set|sep|out|oct|nov|dez|dec)';
const ANO = "(?:20\\d{2}|['’]?\\d{2}(?![\\dhH:]))";
const RE_DATA = new RegExp(
  `(?<![\\d.\\/])(\\d{1,2})(?:º|°|st|nd|rd|th)?\\s*(?:de\\s+|\\.\\s*)?(${NOMES})\\b\\.?(?:\\s*,?\\s*(?:de\\s+)?(${ANO}))?` +
  `|\\b(${NOMES})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)(?:\\s*,?\\s*(20\\d{2}))?` +
  `|(?<![\\d.\\/])(\\d{1,2})\\s*[.\\/]\\s*(\\d{1,2})(?:\\s*[.\\/]\\s*(20\\d{2}|\\d{2}))?(?![\\d\\/])`, 'gi');
function iso(a, m, d) {
  if (!a || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const s = `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const t = new Date(s + 'T12:00:00Z');
  return isNaN(t) || t.toISOString().slice(0, 10) !== s ? null : s;     // barra 31/02
}
function datas(txt) {
  /* "11 de novembro, 2026" vira "11 de novembro 2026" (a vírgula sai, o tamanho fica) */
  txt = txt.replace(/([a-zç]{3,}),( \d{4}\b)/gi, '$1 $2');
  const out = [];
  for (const m of txt.matchAll(RE_DATA)) {
    const d = +(m[1] || m[5] || m[7]), mm = m[8] ? +m[8] : MES[norm(m[2] || m[4]).slice(0, 3)];
    let a = String(m[3] || m[6] || m[9] || '').replace(/\D/g, ''); a = a ? (a.length === 2 ? 2000 + +a : +a) : null;
    if (d >= 1 && d <= 31 && mm >= 1 && mm <= 12) out.push({ d, m: mm, a, i: m.index, f: m.index + m[0].length });
  }
  return out;
}
/* Períodos "A a B": duas datas vizinhas com ligação de intervalo entre elas. O ano da segunda é obrigatório. */
const LIGA = /^[\s,;|()]*(?:[aà]s?\s+\d{1,2}\s*h\d{0,2}\s*,?\s*)?(?:-+>?|–|—|→|\ba\b|\bà\b|\be\b|até|ate|\bto\b|\buntil\b|\bthrough\b|t[eé]rmino|encerramento)?[\s:|,–—-]*(?:o\s+dia\s+|dia\s+)?$/i;
function periodos(txt) {
  const ds = datas(txt), out = [];
  for (let k = 0; k + 1 < ds.length; k++) {
    const A = ds[k], B = ds[k + 1], meio = txt.slice(A.f, B.i);
    if (!B.a || meio.length > 45 || !LIGA.test(meio)) continue;
    const fim = iso(B.a, B.m, B.d);
    const a = A.a || (A.m > B.m || (A.m === B.m && A.d > B.d) ? B.a - 1 : B.a);
    const ini = iso(a, A.m, A.d);
    if (ini && fim && ini < fim) out.push({ ini, fim, i: A.i });
  }
  return out;
}

/* ---------- rede ---------- */
const _robots = new Map();
async function permitido(u) {
  const { origin, pathname } = new URL(u);
  if (!_robots.has(origin)) {
    let regras = [];
    try {
      const r = await fetch(origin + '/robots.txt', { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(10000) });
      if (r.ok && !/html/i.test(r.headers.get('content-type') || '')) {
        let vale = false, lendoAgentes = false;
        for (const l of (await r.text()).split(/\r?\n/)) {
          const m = l.replace(/#.*/, '').match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i); if (!m) continue;
          const k = m[1].toLowerCase();
          if (k === 'user-agent') { if (!lendoAgentes) vale = false; lendoAgentes = true; if (m[2] === '*' || /vernissages/i.test(m[2])) vale = true; }
          else { lendoAgentes = false; if (vale && (k === 'disallow' || k === 'allow') && m[2]) regras.push({ ok: k === 'allow', p: m[2] }); }
        }
      }
    } catch (e) { /* sem robots.txt: nada proibido */ }
    _robots.set(origin, regras);
  }
  let melhor = null;
  for (const g of _robots.get(origin)) {
    const re = new RegExp('^' + g.p.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$'));
    if (re.test(pathname) && (!melhor || g.p.length > melhor.p.length)) melhor = g;
  }
  return !melhor || melhor.ok;
}
const _paginas = new Map();
const pegar = u => { if (!_paginas.has(u)) _paginas.set(u, _pegar(u)); return _paginas.get(u); };
async function _pegar(u) {
  if (!(await permitido(u))) return { erro: 'robots.txt não permite' };
  try {
    const r = await fetch(u, { headers: { 'user-agent': UA, 'accept-language': 'pt-BR,pt;q=0.9' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) return { erro: 'HTTP ' + r.status };
    return { html: await r.text(), url: r.url };
  } catch (e) { return { erro: e.name === 'TimeoutError' ? 'demorou demais' : 'não abriu' }; }
}

/* ---------- página de lista -> links ---------- */
const PALAVRA = /exposi[cç][aãoõ]|exposic|exhibition|exibic|mostras?\b|viewing_room|em-?cartaz/i;
const ANTIGO = /passad|past|anterior|encerrad|arquivo|archive|categor|category|\/page\/|publicac|politica|tour|\.pdf|\.jpe?g|\.png|mailto:|wp-json|feed/i;
function links(html, base) {
  const out = new Map();
  for (const m of html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u; try { u = new URL(decodifica(m[1]), base); } catch (e) { continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    u.hash = ''; const t = semTags(m[2]);
    if (!out.has(u.href) || (!out.get(u.href) && t)) out.set(u.href, t);
  }
  return [...out].map(([u, t]) => ({ u, t }));
}
const raizDe = u => new URL(u).hostname.replace(/^www\./, '');
async function detalhes(f) {
  let indices = f.indice ? [].concat(f.indice) : null;
  if (!indices) {
    const h = await pegar(f.site); if (h.erro) return { erro: h.erro };
    indices = links(h.html, h.url).filter(l => raizDe(l.u) === raizDe(h.url) && !ANTIGO.test(l.u) && new URL(l.u).pathname.split('/').filter(Boolean).length <= 2 && /^(exposi[cç][oõ]es|exposi[cç][aã]o|exhibitions?|mostras?|em cartaz|on view|current|atuais?)$/i.test(l.t.trim())).map(l => l.u).slice(0, 2);
    if (!indices.length) return { erro: 'não achei a página de exposições' };
  }
  const achados = new Map(); let erro = null;
  for (const ix of indices) {
    const h = await pegar(ix); if (h.erro) { erro = h.erro; continue; }
    const filtro = f.link ? new RegExp(f.link, 'i') : null;
    for (const l of links(h.html, h.url)) {
      if (indices.includes(l.u) || raizDe(l.u) !== raizDe(h.url) || ANTIGO.test(l.u)) continue;
      const p = new URL(l.u).pathname.split('/').filter(Boolean);
      if (filtro ? !filtro.test(l.u) : !(p.length >= 2 && PALAVRA.test(p.slice(0, -1).join('/')))) continue;
      if (!achados.has(l.u)) achados.set(l.u, l.t);
    }
  }
  if (!achados.size) return { erro: erro || 'a lista não traz links de exposição (site montado por JavaScript?)' };
  return { links: [...achados].map(([u, t]) => ({ u, t })).slice(0, f.max || MAX_POR_CASA) };
}

/* ---------- página da mostra ---------- */
const FORA = /\b(Rio de Janeiro|Curitiba|Belo Horizonte|Bras[ií]lia|Salvador|Recife|Porto Alegre|Fortaleza|Ribeir[aã]o Preto|Lisboa|Lisbon|Paris|New York|Nova York|Brussels|Bruxelas|Londres|London|Miami|Basel|Bruges|Germantown|Comporta|Mallorca|Mil[aã]o|Beijing|Havana|Votorantim|S[aã]o Lu[ií]s|MAC[_ ]BAHIA|Bahia|Niter[oó]i|Alemanha|Germany|Lisbon|on-?line)\b/i;
const meta = (h, p) => { const m = h.match(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]*>`, 'i')); const c = m && m[0].match(/content=("([^"]*)"|'([^']*)')/i); return c ? decodifica(c[2] || c[3] || '').trim() : ''; };
const LIXO_TITULO = /^(home|exposi[cç][oõ]es|exposi[cç][aã]o|exhibitions?|em cartaz|p[aá]gina|not found|404|saiba mais|programa[cç][aã]o|menu)\b\s*$|p[aá]gina n[aã]o encontrada|page not found|oficina|workshop|visita mediada|palestra|semin[aá]rio|curso\b|edital|convocat/i;
/* tira do título o nome da casa e a data que o site cola nele */
function limpaTitulo(t, casa) {
  let s = t.replace(/\s+/g, ' ').trim();
  const nc = norm(casa).replace(/\b(galeria|gallery|sao paulo|sp|arte contemporanea)\b/g, '').trim();
  const partes = s.split(/\s+[|–—-]\s+|\s*\|\s*/).map(x => x.trim()).filter(Boolean).filter(p => {
    const n = norm(p);
    if (datas(p).length && p.replace(RE_DATA, '').replace(/[\s\d–—-]/g, '').length < 4) return false;
    return !(nc.length > 2 && n.includes(nc)) && !/^(exposi[cç](?:[aã]o|[oõ]es)|exhibitions?|em cartaz|obras?|sobre|overview|works|faap|mis|mam|masp|museu afro brasil|fortes d'aloia & gabriel|almeida & dale|international contemporary art gallery)$/i.test(p);
  });
  s = partes.join(' | ').replace(/^[\s–—-]+/, '');
  if (/^(exposi[cç](?:[aã]o|[oõ]es)|(?:current|location) .*|exhibitions? (?:list|pictures))$/i.test(s)) return '';
  return s.replace(/^(exposi[cç](?:[aã]o|[oõ]es)|mostra)\s*:?\s+(?=\S)/i, '').replace(/^["“”']+|["“”']+$/g, '').trim();
}
const ESCALA = /-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp))/i;
function imagens(html, base) {
  const c = [];
  const og = meta(html, 'og:image'); if (og) c.push(og.replace(ESCALA, ''), og);
  const corpo = html.replace(/<(header|nav|footer)\b[\s\S]*?<\/\1>/gi, ' ');
  for (const m of corpo.matchAll(/<img\b[^>]*?(?:data-src|src)\s*=\s*["']([^"']+)["']/gi)) c.push(m[1]);
  return [...new Set(c.map(x => { try { return new URL(decodifica(x), base).href; } catch (e) { return ''; } }))]
    .filter(x => /^https?:/.test(x) && !/logo|icon|avatar|placeholder|banner|sprite|selo|patroc|\.svg|\.gif|barra-gov/i.test(x)).slice(0, 8);
}
let _sharp; const sharp = () => { if (_sharp === undefined) { _sharp = null; for (const p of [path.join(process.env.RENDER_DIR || path.join(RAIZ, '.render'), 'node_modules', 'sharp'), 'sharp']) { try { _sharp = require(p); break; } catch (e) { /* tenta o próximo */ } } } return _sharp; };
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
async function baixaObra(lista, nome) {
  if (!sharp()) return '';
  for (const u of lista) {
    try {
      const r = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) continue;
      const b = Buffer.from(await r.arrayBuffer()); if (b.length < 15000) continue;
      const m = await sharp()(b).metadata(); if (!m.width || m.width < 600 || m.height < 350) continue;
      if (await ehFlyer(b) !== false) continue;                              // convite, ou não deu para medir: não entra
      const rel = 'img/' + slug(nome) + '.jpg';
      if (SECO) return u;
      await sharp()(b).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 84 }).toFile(path.join(RAIZ, rel));
      return rel;
    } catch (e) { /* tenta a próxima */ }
  }
  return '';
}
function lerPagina(html, url, f, textoDoLink) {
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => semTags(m[1])).filter(Boolean);
  const doJeito = f.titulo ? [semTags((html.match(new RegExp(f.titulo, 'i')) || [])[1])] : [];
  const cands = [...doJeito, meta(html, 'og:title'), ...h1, semTags((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1])].map(t => limpaTitulo(t || '', f.v)).filter(t => t.length >= 2 && t.length <= 110 && !LIXO_TITULO.test(t));
  const titulo = cands[0];
  if (!titulo) return { duvida: 'sem título reconhecível' };
  const txt = semTags(html);
  const ps = periodos(txt);
  if (!ps.length) return { duvida: 'sem período completo na página', titulo };
  /* a página costuma listar outras mostras embaixo: vale o primeiro período depois do título; se antes dele só
     houver um, vale o primeiro da página */
  /* a mesma mostra repetida na página, uma vez com o ano da abertura e outra sem: mesmo fim, vale a de abertura mais antiga */
  if (new Set(ps.map(x => x.fim)).size === 1) { const q = ps.slice().sort((a, b) => a.ini < b.ini ? -1 : 1)[0]; ps.length = 0; ps.push(q); }
  const it = norm(txt).indexOf(norm(titulo).slice(0, 24));
  let p = (it >= 0 && ps.find(x => x.i >= it && x.i - it < 900)) || (ps[0].i < 900 || ps.length === 1 ? ps[0] : null);
  /* título só depois da data (Tomie Ohtake): vale o período colado em alguma menção ao título, se for um só */
  if (!p) {
    const alvo = norm(titulo).slice(0, 24), t = norm(txt), junto = new Set();
    for (let i = t.indexOf(alvo); i >= 0; i = t.indexOf(alvo, i + 1)) ps.filter(x => Math.abs(x.i - i) < 420).forEach(x => junto.add(x));
    if (junto.size && new Set([...junto].map(x => x.ini + x.fim)).size === 1) p = [...junto][0];
  }
  if (!p) return { duvida: 'mais de um período na página, não dá para saber qual é o dela', titulo };
  const perto = txt.slice(Math.max(0, p.i - 160), p.i + 160);
  return { titulo, ini: p.ini, fim: p.fim, perto, imgs: imagens(html, url), url };
}

/* ---------- Sesc ----------
   Uma lista só para todas as unidades, montada por JavaScript: precisa do Chrome (o mesmo do radar.yml). Cada
   cartão traz título, "Exposições", período com ano e unidade. Sem Chrome, o Sesc vai para "não consegui ler". */
const SESC = 'https://www.sescsp.org.br/tipos-linguagens/exposicoes/';
async function listaSesc() {
  let pptr; for (const p of [path.join(RAIZ, '.render', 'node_modules', 'puppeteer-core'), 'puppeteer-core']) { try { pptr = require(p); break; } catch (e) { /* próximo */ } }
  const exe = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find(c => c && fs.existsSync(c));
  if (!pptr || !exe) throw new Error('sem Chrome para abrir a lista do Sesc');
  if (!(await permitido(SESC))) throw new Error('robots.txt não permite');
  const b = await pptr.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox'] });
  try {
    const pg = await b.newPage();
    await pg.setUserAgent(UA);                       // identifica o robô; o padrão do Chrome sem janela leva 403
    const resp = await pg.goto(SESC, { waitUntil: 'networkidle2', timeout: 45000 });
    if (resp && resp.status() >= 400) throw new Error('a lista respondeu HTTP ' + resp.status());
    let antes = -1;
    for (let k = 0; k < 15; k++) {
      const n = await pg.evaluate(() => {
        const q = new Set([...document.querySelectorAll('a[href*="/programacao/"]')].map(a => a.href)).size;
        const v = [...document.querySelectorAll('button')].find(x => /^ver mais/i.test(x.innerText.trim()) && x.offsetParent);
        if (v) v.click();
        return v ? q : -2;
      });
      if (n === -2 || n === antes) break;
      antes = n; await new Promise(r => setTimeout(r, 1800));
    }
    return await pg.evaluate(() => {
      const out = {};
      for (const a of document.querySelectorAll('a[href*="/programacao/"]')) {
        const u = a.href; if (!/\/programacao\/[^/?]+\/?$/.test(u)) continue;
        let c = a; while (c && !/\d{2}\/\d{2}\/\d{4}/.test(c.innerText || '')) c = c.parentElement;
        if (!c || (c.innerText.match(/\d{2}\/\d{2}\/\d{4}\s+a\s+/g) || []).length > 1) continue;   // subiu demais: pegou vários cartões
        out[u] = c.innerText.split('\n').map(x => x.trim()).filter(Boolean);
      }
      return Object.entries(out).map(([u, l]) => ({ u, l }));
    });
  } finally { await b.close().catch(() => {}); }
}
function lerCartaoSesc(c) {
  const k = c.l.findIndex(x => /\d{2}\/\d{2}\/\d{4}\s+a\s+\d{2}\/\d{2}\/\d{4}/.test(x)); if (k < 1) return null;
  const p = periodos(c.l[k])[0]; if (!p || !c.l.some(x => /^exposi[cç][oõ]es$/i.test(x))) return null;
  const resto = c.l.slice(k + 1).filter(x => !/^ver mais/i.test(x));
  const antes = c.l.slice(0, k).filter(x => !/^exposi[cç][oõ]es$/i.test(x));
  return { u: c.u, titulo: antes[0], sub: antes.slice(1).join(' '), ini: p.ini, fim: p.fim, unidade: resto[0] || '' };
}

/* página de uma atividade: "Home | Pompeia | Exposições | …" e "Datas e horários 12/11 a 07/03", sem ano. O ano sai
   do encerramento: o primeiro 07/03 de hoje em diante; a abertura é o último 12/11 antes dele. */
function lerAtividadeSesc(h, u) {
  if (h.erro) return null;
  const t = semTags(h.html), m = t.match(/Home \| ([^|]{3,40}) \| Exposi[cç][oõ]es \|/), d = t.match(/Datas e hor[aá]rios\s+(\d{2})\/(\d{2})\s+a\s+(\d{2})\/(\d{2})\b/);
  if (!m || !d) return null;
  const a = +HOJE.slice(0, 4); let fim = iso(a, +d[4], +d[3]); if (fim && fim < HOJE) fim = iso(a + 1, +d[4], +d[3]);
  if (!fim) return null;
  let ini = iso(+fim.slice(0, 4), +d[2], +d[1]); if (ini && ini >= fim) ini = iso(+fim.slice(0, 4) - 1, +d[2], +d[1]);
  const titulo = limpaTitulo((meta(h.html, 'og:title') || '').replace(/\s*[-–|]\s*Sesc S[aã]o Paulo.*$/i, ''), 'x');
  return ini && titulo ? { u, titulo, sub: '', ini, fim, unidade: m[1].trim() } : null;
}

/* ---------- dados.js ---------- */
function carregar() {
  const txt = fs.readFileSync(DADOS, 'utf8'); const win = {};
  new Function('window', txt)(win);
  return { txt, D: win.DATA };
}
const VAZIAS = new Set(['the', 'and', 'com', 'dos', 'das', 'uma', 'por', 'para', 'que', 'exposicao', 'mostra', 'arte', 'sao', 'paulo', 'galeria']);
const pal = s => norm(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !VAZIAS.has(w));
const mesmoTitulo = (a, b) => { const A = pal(a), B = new Set(pal(b)); return !!A.length && !!B.size && A.filter(w => B.has(w)).length / Math.min(new Set(A).size, B.size) >= 0.6; };

async function main() {
  const { txt, D } = carregar();
  const cfg = JSON.parse(fs.readFileSync(FONTES, 'utf8'));
  const porCasa = new Map(cfg.fontes.map(x => [x.v, x]));
  for (const v of porCasa.keys()) if (!D.venues.some(x => x.name === v)) throw new Error('fontes-mostras.json cita casa que não existe: ' + v);
  const pula = new Set(Object.keys(cfg.pular || {}));
  const so = flag('so', null);
  const casas = D.venues.filter(v => v.site && v.tipo !== 'feira' && !pula.has(v.name) && !/^Sesc /.test(v.name) && (!so || norm(v.name).includes(norm(so)))).map(v => ({ v: v.name, site: v.site, ...(porCasa.get(v.name) || {}) }));
  const linhas = txt.split('\n');
  const ini0 = linhas.findIndex(l => /^const EXPOS = \[/.test(l));
  let fim0 = ini0; while (fim0 < linhas.length && !/^\];/.test(linhas[fim0])) fim0++;
  const novas = [], completas = [], duvidas = [], falhas = [], ok = [], fora = [];
  const decididas = new Set(Object.keys(cfg.decididas || {}).map(u => u.replace(/\/$/, '')));   // já olhei e não é para entrar: nunca mais vira dúvida
  const { PROIBIDOS } = require('./check.js');

  const sesc = async () => {
    let cs = [];
    try { cs = (await listaSesc()).map(lerCartaoSesc).filter(Boolean); if (!cs.length) throw new Error('a lista abriu vazia'); }
    catch (e) { falhas.push(`Sesc, lista geral: ${e.message}; segui só pelas páginas das unidades`); }
    let abriram = 0;
    /* a lista geral esquece mostra que está na página da unidade (Pompeia, Belenzinho e Ipiranga em 23/12/2026) */
    const vistos = new Set(cs.map(c => c.u.replace(/\/$/, '')));
    await Promise.all(D.venues.filter(v => /^Sesc /.test(v.name) && v.site).map(async v => {
      const h = await pegar(v.site); if (h.erro) { falhas.push(`${v.name}: ${h.erro}`); return; }
      abriram++;
      for (const l of links(h.html, h.url).filter(l => /\/programacao\/[^/?]+\/?$/.test(l.u) && !vistos.has(l.u.replace(/\/$/, '')))) {
        const c = lerAtividadeSesc(await pegar(l.u), l.u); if (c && cfg.sesc[c.unidade]) cs.push(c);
      }
    }));
    if (!cs.length && !abriram) return;
    ok.push('Sesc (' + cs.length + ' exposições no estado)');
    for (const c of cs) {
      const v = cfg.sesc[c.unidade];
      if (v === false || (v === undefined && cfg.sescFora.includes(c.unidade))) continue;
      const nota = p => duvidas.push({ v: v || 'Sesc ' + c.unidade, u: c.u, t: c.titulo, p: `${p} (${br(c.ini)} a ${br(c.fim)})` });
      if (c.fim < HOJE || (so && !norm(v || '').includes(norm(so)))) continue; if (decididas.has(c.u.replace(/\/$/, '')) || /^visita\b|media[cç][aã]o/i.test(c.titulo)) continue;
      if (!v) { nota('unidade que não está no diretório'); continue; }
      const jaTem = [...D.expos.filter(x => x.v === v), ...novas.filter(x => x.v === v)].find(x => mesmoTitulo(x.t, c.titulo));
      if (jaTem) { if (jaTem.fim !== c.fim) nota(`o site dá outra data; a base diz até ${jaTem.fim ? br(jaTem.fim) : 'sem fim'}`); continue; }
      if (dias(HOJE, c.ini) > 45 || dias(c.ini, c.fim) < 14 || dias(c.ini, c.fim) > 420) { nota('período fora do comum'); continue; }
      if (LIXO_TITULO.test(c.titulo)) continue;
      if (/[\[\]!?@#]/.test(c.titulo)) { nota('título duvidoso'); continue; }
      const h = await pegar(c.u); const img = '';   // o Sesc publica cartão gráfico no lugar da obra: a imagem é escolhida olhando
      if (h.erro) { nota('a página da mostra não abriu'); continue; }
      novas.push({ t: c.titulo, a: '', v, ini: c.ini, fim: c.fim, d: `Exposição na programação do ${v}, de ${br(c.ini)} a ${br(c.fim)}, conforme o site do Sesc. Entrada gratuita.`, img, cred: img ? 'Divulgação Sesc São Paulo' : '', _u: c.u });
    }
  };

  const tratar = async f => {
    const r = await detalhes(f);
    if (r.erro) { falhas.push(`${f.v}: ${r.erro}`); return; }
    let lidas = 0;
    for (const l of r.links) {
      if (decididas.has(l.u.replace(/\/$/, ''))) { lidas++; continue; }
      const h = await pegar(l.u); if (h.erro) continue;
      const e = lerPagina(h.html, h.url, f, l.t);
      if (e.duvida) { if (e.titulo) duvidas.push({ v: f.v, u: l.u, t: e.titulo, p: e.duvida, fraca: true }); continue; }
      lidas++;
      if (e.fim < HOJE) continue;
      /* `auto`: casa cuja página eu conferi e que só lista o que está nela. Nas outras a mostra nova fica como
         dúvida: galeria também publica mostra do artista dela em outro museu (23/12/2026: Bahia, Votorantim, Alemanha). */
      const daCasa = D.expos.filter(x => x.v === f.v);
      const existente = daCasa.find(x => mesmoTitulo(x.t, e.titulo));
      const nota = p => duvidas.push({ v: f.v, u: l.u, t: e.titulo, p: `${p} (${br(e.ini)} a ${br(e.fim)})` });
      if (f.exige && !new RegExp(f.exige, 'i').test(e.perto + ' ' + l.t)) continue;
      if (existente) {
        if (!existente.fim) {
          const i = linhas.findIndex((x, k) => k > ini0 && k < fim0 && x.includes(`t:"${aspas(existente.t)}"`) && x.includes(`v:"${aspas(existente.v)}"`) && /fim:null/.test(x));
          if (i >= 0) { linhas[i] = linhas[i].replace('fim:null', `fim:"${e.fim}"`).replace(/; encerramento não divulgado\./i, '.').replace(/ Encerramento não divulgado\./, ''); completas.push(`${f.v}: "${existente.t}" fecha em ${br(e.fim)}`); }
        } else if (existente.fim !== e.fim) nota(`o site dá outra data; a base diz até ${br(existente.fim)}`);
        continue;
      }
      if (D.expos.some(x => x.ini === e.ini && x.fim === e.fim && mesmoTitulo(x.t, e.titulo))) continue;   // já está em outra sede da mesma galeria
      /* em outra cidade não é dúvida: não entra em SP e fica guardada para o Vernissages de lá */
      const cidade = (e.titulo + ' ' + e.perto + ' ' + l.t).match(FORA);
      if (cidade && !f.exige) { if (!fora.some(x => x.link === l.u)) fora.push({ cidade: cidade[0], galeria: f.v, t: e.titulo, ini: e.ini, fim: e.fim, link: l.u }); continue; }
      if (dias(HOJE, e.ini) > 45) { nota('abre daqui a mais de 45 dias'); continue; }
      if (dias(e.ini, e.fim) > 420) { nota('período longo demais, pode ser erro de digitação do site'); continue; }
      if (dias(e.ini, e.fim) < 5) { nota('período curto demais, parece evento'); continue; }
      if (/[\[\]!?@#]|https?:/.test(e.titulo)) { nota('título duvidoso'); continue; }
      if (PROIBIDOS.some(p => norm(e.titulo).includes(p))) { nota('título fora da voz'); continue; }
      if (daCasa.some(x => x.ini === e.ini && x.fim === e.fim && !r.links.some(k => k.u !== l.u && mesmoTitulo(x.t, k.t || decodeURIComponent(k.u.split('/').filter(Boolean).pop()).replace(/-/g, ' '))))) { nota('mesmo período de outra mostra da casa, pode ser a mesma com outro nome'); continue; }
      if (!f.auto) { nota('NOVA, mas a casa não está liberada para entrar sozinha: conferir se é nela'); continue; }
      if (novas.some(n => n.v === f.v && mesmoTitulo(n.t, e.titulo))) continue;
      const t = e.titulo.replace(/\s*\|\s*/g, ' — ');
      /* `fotos`: site que publica foto de obra. Nos outros o flyer.js não basta (23/12/2026: 6 cartazes passaram). */
      const img = f.fotos ? await baixaObra(e.imgs, `${t} ${f.v}`) : '';
      novas.push({ t, a: '', v: f.v, ini: e.ini, fim: e.fim, d: `Exposição em cartaz na programação de ${f.v}, de ${br(e.ini)} a ${br(e.fim)}, conforme o site oficial da casa.`, img, cred: img ? 'Cortesia ' + f.v : '', _u: l.u });
    }
    if (lidas) ok.push(f.v); else falhas.push(`${f.v}: abri ${r.links.length} página(s) e nenhuma trouxe período completo`);
  };

  /* 16 casas por vez, uma página por vez em cada casa */
  const fila = casas.slice();
  const doSesc = !so || norm(so).startsWith('sesc') ? sesc().catch(e => falhas.push('Sesc, todas as unidades: ' + e.message)) : null;
  await Promise.all(Array.from({ length: 16 }, async () => { while (fila.length) { const f = fila.shift(); try { await tratar(f); } catch (e) { falhas.push(`${f.v}: ${e.message}`); } } }));

  await doSesc;

  novas.sort((a, b) => a.v.localeCompare(b.v) || a.t.localeCompare(b.t));
  const L = [`# Mostras lidas nos sites oficiais — ${HOJE}`, '', `${casas.length} casas · ${ok.length} lidas · ${novas.length} nova(s) · ${completas.length} completada(s) · ${duvidas.filter(d => !d.fraca).length} dúvida(s) · ${fora.length} em outra cidade · ${falhas.length} sem leitura`, '', '## Entraram'];
  novas.forEach(n => L.push(`- **${n.v}**: ${n.t} · ${br(n.ini)} a ${br(n.fim)}${n.img ? '' : ' · sem imagem'} · ${n._u}`));
  completas.forEach(c => L.push('- ' + c));
  L.push('', '## Dúvidas (não entraram)');
  duvidas.filter(d => !d.fraca).forEach(d => L.push(`- **${d.v}**: ${d.t}: ${d.p} · ${d.u}`));
  L.push('', '## Em outra cidade (guardadas, não entram em SP)');
  fora.forEach(x => L.push(`- ${x.cidade} · **${x.galeria}**: ${x.t} · ${x.link}`));
  L.push('', '## Casas que o robô não conseguiu ler');
  falhas.sort().forEach(x => L.push('- ' + x));
  const semNada = D.venues.filter(v => v.tipo !== 'feira' && ![...D.expos, ...novas].some(e => e.v === v.name && (!e.fim || e.fim >= HOJE)));
  L.push('', `## Casas sem nenhuma mostra na base (${semNada.length})`, '', semNada.map(v => v.name).join(' · '));
  console.log(L.join('\n'));
  if (flag('relatorio', null)) fs.writeFileSync(path.resolve(RAIZ, flag('relatorio')), L.join('\n') + '\n');
  if (!SECO && !so) fs.writeFileSync(path.join(RAIZ, 'radar/fora-sp.json'), JSON.stringify({ aviso: 'Mostras em outras cidades vistas nos sites das casas de SP. Semente dos outros Vernissages.', itens: fora.sort((a, b) => a.cidade.localeCompare(b.cidade) || a.link.localeCompare(b.link)) }, null, 1) + '\n');
  if (!SECO && (novas.length || completas.length)) {
    linhas.splice(fim0, 0, ...novas.map(e => `{t:"${aspas(e.t)}",a:"${aspas(e.a)}",v:"${aspas(e.v)}",ini:"${e.ini}",fim:"${e.fim}",d:"${aspas(e.d)}",img:"${aspas(e.img)}",cred:"${aspas(e.cred)}"},`));
    fs.writeFileSync(DADOS, linhas.join('\n'));
  }
  /* Menos de um quinto das casas lido é pane, não notícia: sai com 3 para o workflow avisar. */
  if (!so && ok.length < casas.length / 5) { console.error(`PANE: só ${ok.length} de ${casas.length} casas lidas`); process.exitCode = 3; }
}

if (require.main === module) main().catch(e => { console.error('ABORTADO: ' + e.message); process.exit(1); });
module.exports = { lerAtividadeSesc, lerCartaoSesc, listaSesc, semTags, periodos, limpaTitulo, lerPagina, mesmoTitulo, links };
