/* Gera /en/ e /es/ a partir das páginas prontas em português. Roda depois do gerar.js, sem IA:
   regras em i18n/motor.js, frases em i18n/ui.txt, textos de mostras, casas e artistas em i18n/textos.json.
   Texto novo sem tradução fica em português até alguém escrever. `node traduzir.js --falta` lista o que falta. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const RAIZ = __dirname, SITE = 'https://vernissagessp.com.br', MOTOR = require('./i18n/motor.js'), CARTOES = require('./cartoes.js').feito;
const TEXTOS = JSON.parse(fs.readFileSync(path.join(RAIZ, 'i18n/textos.json'), 'utf8'));
const UI = fs.readFileSync(path.join(RAIZ, 'i18n/ui.txt'), 'utf8').split(/\r?\n/).filter(l => l && l[0] !== '#').map(l => l.split('||'));
UI.forEach(l => { if (l.length !== 3) throw new Error('i18n/ui.txt, linha fora do formato: ' + l.join('||').slice(0, 80)); });
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const hash = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
const dec = s => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, '\u00a0').replace(/&#9829;/g, '♥').replace(/&amp;/g, '&');
const cod = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const codA = s => cod(s).replace(/"/g, '&quot;');
const PAGS = ['arquivo.html', 'artistas.html', 'editais.html', 'para-artistas.html', 'para-galerias.html', 'robo.html', 'privacidade.html', 'acervo.html', 'exposicoes-em-cartaz.html'];
['m', 'a', 'casa'].forEach(d => fs.readdirSync(path.join(RAIZ, d)).filter(f => /\.html$/.test(f)).forEach(f => PAGS.push(d + '/' + f)));
const LOC = { en: 'en', es: 'es' }, falta = {};
const TEM = new Set(PAGS);

function dicUI(L) {
  const k = L === 'en' ? 1 : 2, d = { '#regras': [] };
  UI.forEach(l => l[0][0] === '~' ? d['#regras'].push([l[0].slice(1), l[k]]) : d[l[0]] = l[k]);
  return d;
}
/* endereço de página interna ganha o prefixo da língua; imagem, script e página só em português ficam como estão */
function troca(h, L) {
  const br = /^https:\/\/vernissages\.com\.br\/((?:editais|para-galerias|para-artistas|privacidade|acervo|artistas)\/.*|#cidades)$/.exec(h); if (br) return 'https://vernissages.com.br/' + L + '/' + br[1];
  const m = /^(?:https:\/\/vernissagessp\.com\.br)?\/?([^?#]*)([?#].*)?$/.exec(h);
  if (!m || (/^[a-z]+:/i.test(h) && h.indexOf(SITE) !== 0) || h[0] === '#') return h;
  if (m[1] === '' || TEM.has(decodeURI(m[1]))) return SITE + '/' + L + '/' + m[1] + (m[2] || '');
  return h;
}
function traduz(html, L, t, rel) {
  const marca = s => { const c = s.trim().replace(/\s+/g, ' '); const n = t(s); if (n === s && /[a-zà-ú]{3}/.test(c)) falta[c] = (falta[c] || 0) + 1; return n; };
  const fora = []; /* <style>, <script> e <svg> não passam pela tradução */
  html = html.replace(/<(style|script|svg)\b[\s\S]*?<\/\1>/g, m => { fora.push(m); return '\u0001' + (fora.length - 1) + '\u0002'; });
  html = html.replace(/<option>([^<]*)</g, (_, x) => `<option value="${codA(dec(x))}">${x}<`);
  html = html.replace(/<([a-z][a-z0-9]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*(\/?)>/gi, (tag, nome, at, f) => {
    let a = at.replace(/\b(aria-label|title|placeholder)="([^"]+)"/g, (_, n, v) => `${n}="${codA(marca(dec(v)))}"`);
    if (nome === 'a' && !/ hreflang=/.test(a)) a = a.replace(/\bhref="([^"]*)"/, (_, h) => `href="${codA(troca(dec(h), L))}"`);
    return '<' + nome + a + (f ? '/' : '') + '>';
  });
  html = html.replace(/>([^<\u0001\u0002]+)(?=<|\u0001)|\u0002([^<\u0001]+)(?=<|\u0001)/g, (m, x, y) => m[0] + cod(marca(dec(x || y))));
  return html.replace(/\u0001(\d+)\u0002/g, (_, i) => fora[+i]);
}
/* descrição para o buscador: refeita, porque a do português vem cortada no meio */
function descricao(d, html, t, rel, L) {
  const p = (/<p class="d">([^<]+)/.exec(html) || [])[1], q = (/<p class="q">([^<]+)/.exec(html) || [])[1];
  if (/^m\//.test(rel)) return corta(dec(/<title>([^<]*)/.exec(html)[1]).replace(/ \| Vernissages SP$/, '') + ', São Paulo. ' + (q ? t(dec(q).trim()) + '. ' : '') + (p ? t(dec(p)) : ''));
  /* página de artista: o texto do português pode vir cortado, então a frase das cidades é refeita */
  if (/^a\//.test(rel)) { const a = /^(?:([\s\S]+?[.!?]) )?([^:]+): obras, trajetória e exposições em ([\s\S]+?)(?:\.|…)$/.exec(d); return a ? corta((a[1] ? t(a[1]) + ' ' : '') + a[2] + (L === 'en' ? ': works, career and exhibitions in ' : ': obras, trayectoria y exposiciones en ') + a[3] + '.') : t(d); }
  const c = /^([\s\S]*?São Paulo\. )Em cartaz: ([\s\S]*)$/.exec(d);
  if (c) return corta(c[1] + t('Em cartaz') + ': ' + c[2]);
  return t(d);
}
const corta = s => { s = s.trim(); if (s.length <= 158) return s; s = s.slice(0, 157); return s.slice(0, s.lastIndexOf(' ')).replace(/[,;.]$/, '') + '…'; };

function ld(txt, L, t, rel) {
  let o; try { o = JSON.parse(txt); } catch (e) { return txt; }
  const anda = x => { if (Array.isArray(x)) return x.forEach(anda); if (!x || typeof x !== 'object') return; if (typeof x.description === 'string') x.description = t(x.description); if (typeof x.url === 'string') x.url = troca(x.url, L); if (x.inLanguage) x.inLanguage = L; Object.values(x).forEach(anda); };
  anda(o); return JSON.stringify(o);
}
const LINGUAS = [['pt', 'PT', 'Português'], ['en', 'EN', 'English'], ['es', 'ES', 'Español']];
/* mesmo seletor que o site.js põe no português, com a língua atual marcada */
function seletor(html, L) {
  return html.replace(/<span class="lg[\s\S]*?<\/span>/g, m => m.replace(/ aria-current="true"/g, '').replace(`lang="${L}"`, `lang="${L}" aria-current="true"`));
}

/* trecho de um texto já traduzido: sem as últimas frases, ou cortado com reticências */
const frases = s => s.split(/(?<=[a-zà-ú0-9)”"]\.) (?=[A-ZÀ-Ý0-9“"])/);
function parte(L) {
  const chaves = Object.keys(TEXTOS);
  return s => {
    if (s.length < 40) return '';
    const cort = /…$/.test(s), base = cort ? s.slice(0, -1) : s, k = chaves.find(x => x.length > base.length && x.startsWith(base)); if (!k) return '';
    const tr = TEXTOS[k][L];
    if (cort) { const n = Math.round(tr.length * base.length / k.length), x = tr.slice(0, n); return x.slice(0, x.lastIndexOf(' ')).replace(/[.,;:]$/, '') + '…'; }
    return frases(tr).slice(0, frases(base).length).join(' ');
  };
}
function main() {
  const DATA = (() => { global.window = {}; delete require.cache[require.resolve('./dados.js')]; const x = require('./dados.js'); return global.window.DATA || x.DATA || x; })();
  const modelo = ler(PAGS[0]), CSS = /<style>([\s\S]*?)<\/style>/.exec(modelo)[1];
  const JS = [...ler('robo.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1])[0];
  let total = 0;
  for (const L of ['en', 'es']) {
    const d = dicUI(L), todos = Object.assign({}, d); for (const k in TEXTOS) if (TEXTOS[k][L]) todos[k] = TEXTOS[k][L];
    Object.values(require('./casas-info.js')).forEach(c => ['fund', 'dir'].forEach(x => { if (/ e /.test(c[x] || '')) todos[c[x]] = c[x].replace(/ e /g, L === 'en' ? ' and ' : ' y '); }));
    todos['#parte'] = parte(L);
    const t = MOTOR(L, todos), dir = path.join(RAIZ, L);
    ['', 'm', 'a', 'casa'].forEach(x => { const p = path.join(dir, x); fs.mkdirSync(p, { recursive: true }); fs.readdirSync(p).filter(f => /\.html$/.test(f) && !TEM.has((x ? x + '/' : '') + f)).forEach(f => fs.unlinkSync(path.join(p, f))); });
    /* no navegador: frases da tela em toda página; textos das mostras só na home */
    const casas = new Set(DATA.expos.map(e => e.d).filter(Boolean)), hom = {}; casas.forEach(k => { if (TEXTOS[k]) hom[k] = TEXTOS[k][L]; });
    const js = ler('i18n/motor.js') + '\n' + ler('i18n/tela.js').replace('/*LINGUA*/', JSON.stringify(L)).replace('/*DIC*/', () => JSON.stringify(d)).replace('/*PAGINAS*/', '');
    fs.writeFileSync(path.join(dir, 'base.css'), CSS); fs.writeFileSync(path.join(dir, 'base.js'), JS); fs.writeFileSync(path.join(dir, 'tela.js'), js);
    fs.writeFileSync(path.join(dir, 'textos.js'), 'window.VSP_TEXTOS=' + JSON.stringify(hom) + ';');
    const tela = `<script src="/${L}/tela.js?${hash(js)}"></script>`;
    for (const rel of PAGS) {
      const orig = ler(rel); let h = orig; if (/<body data-mudou/.test(orig)) continue; /* já é atalho para o nacional */
      const titulo = dec(/<title>([^<]*)/.exec(h)[1]), des = dec((/<meta name="description" content="([^"]*)"/.exec(h) || [, ''])[1]);
      const nt = t(titulo), nd = descricao(des, h, t, rel, L); if (nt === titulo && / em | de /.test(titulo) && !/^(m|a)\//.test(rel)) falta['TÍTULO ' + titulo] = 1;
      if (nd === des) falta['DESC ' + rel + ' ' + des] = 1;
      h = h.replace('<html lang="pt-BR">', `<html lang="${LOC[L]}">`);
      const cab = h.indexOf('</head>'); let head = h.slice(0, cab), corpo = h.slice(cab);
      head = head.replace(/img\/og\/([a-z-]+)\.jpg\?v=\w+/g, (a, id) => CARTOES[L + '/' + id] ? `img/og/${L}/${id}.jpg?v=${CARTOES[L + '/' + id]}` : a);
      head = head.replace(/<title>[^<]*/, () => '<title>' + cod(nt)).replace(/(<meta (?:property="og:title") content=")[^"]*/, (_, a) => a + codA(nt)).replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, a) => a + codA(nd))
        .replace(`<link rel="canonical" href="${SITE}/`, `<link rel="canonical" href="${SITE}/${L}/`).replace(`<meta property="og:url" content="${SITE}/`, `<meta property="og:url" content="${SITE}/${L}/`).replace('content="pt_BR"', `content="${L === 'en' ? 'en_US' : 'es_ES'}"`)
        .replace(`<style>${CSS}</style>`, () => `<link rel="stylesheet" href="/${L}/base.css?${hash(CSS)}">\n${tela}`)
        .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (_, a, b, c) => a + ld(b, L, t, rel) + c);
      corpo = traduz(corpo.replace(`<script>${JS}</script>`, () => `<script src="/${L}/base.js?${hash(JS)}"></script>`), L, t, rel);
      fs.writeFileSync(path.join(dir, rel), seletor(head + corpo, L)); total++;
    }
    home(L, t, tela);
  }
  sitemap();
  console.log(`traduzir: ${total + 2} páginas em inglês e espanhol`);
  if (process.argv.includes('--falta')) Object.entries(falta).sort((a, b) => b[1] - a[1]).forEach(([k, n]) => console.log(n + '\t' + k));
}
function home(L, t, tela) {
  let h = ler('index.html'); const i = h.indexOf('</head>'); let head = h.slice(0, i), corpo = h.slice(i);
  head = head.replace('<html lang="pt-BR">', `<html lang="${L}">`).replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<base href="/">')
    .replace(/(<title>)([^<]*)/, (_, a, b) => a + cod(t(dec(b)))).replace(/(<meta (?:name="description"|property="og:(?:title|description)") content=")([^"]*)/g, (_, a, b) => a + codA(t(dec(b))))
    .replace(`<link rel="canonical" href="${SITE}/"`, `<link rel="canonical" href="${SITE}/${L}/"`).replace(`<meta property="og:url" content="${SITE}/"`, `<meta property="og:url" content="${SITE}/${L}/"`).replace('content="pt_BR"', `content="${L === 'en' ? 'en_US' : 'es_ES'}"`)
    .replace('<script src="dados.js"></script>', `<script src="/${L}/textos.js?${hash(ler(L + '/textos.js'))}"></script>\n${tela}\n<script src="dados.js"></script>`)
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (_, a, b, c) => { const x = ld(b, L, t).replace(/"description":"[^"]*"/, () => '"description":' + JSON.stringify(t('Mapa vivo da cena de arte de São Paulo: vernissages da semana, galerias e museus, roteiros e agenda atualizada diariamente.'))); return a + x + c; });
  corpo = traduz(corpo, L, t).replace(/href="#([^"]*)"/g, `href="/${L}/#$1"`);
  fs.writeFileSync(path.join(RAIZ, L, 'index.html'), seletor(head + corpo, L));
}
/* cada endereço do sitemap diz onde estão as outras línguas */
function sitemap() {
  const x = ler('sitemap.xml'); const urls = [...x.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)/g)].filter(m => !/\/(en|es)\//.test(m[1]));
  const alt = u => ['pt-BR', 'en', 'es'].map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${l === 'pt-BR' ? u : u.replace(SITE + '/', SITE + '/' + l + '/')}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${u}"/>`;
  fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    urls.map(([, u, d]) => ['', 'en/', 'es/'].map(p => `<url><loc>${u.replace(SITE + '/', SITE + '/' + p)}</loc><lastmod>${d}</lastmod>${alt(u)}</url>`).join('\n')).join('\n') + '\n</urlset>\n');
}
main();
