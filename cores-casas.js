/* cores-casas.js: cada mostra com foto ganha um par de cores (fundo e letra) tirado dos pixels da
   própria obra, e nenhuma repete a cor de outra. Grava cores-casas.json, que o gerar.js lê nas páginas
   das casas. Só regras e contas, sem IA. Cor já dada não muda enquanto a mostra estiver em cartaz.
   Uso: node cores-casas.js [--zerar] */
const fs = require('fs'), path = require('path');
let sharp; try { sharp = require('sharp'); } catch (e) { sharp = require(process.env.SHARP || './.render/node_modules/sharp'); }
global.window = {}; require('./dados.js'); const DATA = window.DATA;
const HOJE = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10), ARQ = path.join(__dirname, 'cores-casas.json');

/* ---------- conta de cor (OKLab) ---------- */
function lin(x) { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }
function lab(r, g, b) { r = lin(r); g = lin(g); b = lin(b); var l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; }
function cru(L, a, b) { var l = Math.pow(L + .3963377774 * a + .2158037573 * b, 3), m = Math.pow(L - .1055613458 * a - .0638541728 * b, 3), s = Math.pow(L - .0894841775 * a - 1.291485548 * b, 3); return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; }
function rgb(L, C, h) { var c, a = h * Math.PI / 180; for (; ;) { c = cru(L, C * Math.cos(a), C * Math.sin(a)); if (C < .002 || Math.min.apply(null, c) > -.002 && Math.max.apply(null, c) < 1.002) break; C -= .004; } return c.map(function (x) { x = Math.max(0, Math.min(1, x)); return Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - .055)); }); }
function lum(c) { return .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]); }
function ctr(a, b) { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }
function dh(a, b) { a = Math.abs(a - b) % 360; return a > 180 ? 360 - a : a; }
function grupos(d, passo) {
  var P = [], i, k, n = 14; for (i = 0; i < d.length; i += passo) P.push(lab(d[i], d[i + 1], d[i + 2]));
  var c = [P[Math.floor(P.length / 2)]];                /* sementes espalhadas: cor pequena e viva também entra */
  while (c.length < n) { var md = -1, mi = 0; for (i = 0; i < P.length; i += 3) { var q = 9; for (k = 0; k < c.length; k++) q = Math.min(q, dist(P[i], c[k])); if (q > md) { md = q; mi = i; } } c.push(P[mi]); }
  for (var v = 0; v < 7; v++) { var s = c.map(function () { return [0, 0, 0, 0]; }); P.forEach(function (p) { var b = 9, j = 0; for (k = 0; k < c.length; k++) { var q = dist(p, c[k]); if (q < b) { b = q; j = k; } } s[j][0] += p[0]; s[j][1] += p[1]; s[j][2] += p[2]; s[j][3]++; }); c = s.map(function (x, j) { return x[3] ? [x[0] / x[3], x[1] / x[3], x[2] / x[3], x[3] / P.length] : c[j].slice(0, 3).concat(0); }); }
  return c.map(function (x) { return { L: x[0], C: Math.hypot(x[1], x[2]), h: (Math.atan2(x[2], x[1]) * 180 / Math.PI + 360) % 360, a: x[3] }; });
}
function dist(a, b) { var x = a[0] - b[0], y = 1.8 * (a[1] - b[1]), z = 1.8 * (a[2] - b[2]); return x * x + y * y + z * z; }

const hex = c => '#' + c.map(x => x.toString(16).padStart(2, '0')).join('');
const deHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* todos os fundos possíveis para a obra, do mais ao menos característico, com um pouco de folga na luz */
function candidatos(G) {
  const F = [];
  G.filter(k => k.a > .003).forEach(k => {
    const cor = k.C >= .028, C = cor ? Math.min(.25, k.C < .09 ? k.C * 1.35 : k.C * 1.06) : k.C > .005 ? Math.min(.05, Math.max(.022, k.C * 2.4)) : 0;
    const p = Math.pow(k.a, .42) * (cor ? Math.min(k.C, .2) : .012) * (cor && k.C < .1 && k.h > 25 && k.h < 112 && k.L > .28 && k.L < .72 ? .4 : 1);   // marrom apagado só se a obra não tiver nada melhor
    [0, .04, -.04, .08, -.08, .13, -.13].forEach(d => { const L = Math.max(.13, Math.min(.985, k.L + d)); const c = rgb(L, C, k.h); F.push({ c, l: lab(...c), h: k.h, C, L, p: p * (1 - Math.abs(d) * 3) * (L < .27 ? .35 : 1) }); });
  });
  return F.sort((a, b) => b.p - a.p);
}
/* letra: a cor da obra que melhor conversa com o fundo e lê bem; senão, preto ou branco */
function letra(G, f) {
  let best = null;
  G.forEach(k => {
    if (k.C < .04 || k.a < .004 || f.C > .02 && dh(k.h, f.h) < 28 && Math.abs(k.L - f.L) < .3) return;
    [1, -1].forEach(s => {
      let L = k.L, c = rgb(L, k.C, k.h), n = 0;
      while (ctr(c, f.c) < 5 && L > .08 && L < .97) { L += s * .01; n++; c = rgb(L, k.C, k.h); }
      if (ctr(c, f.c) < 5 || n > 48) return;
      const l = lab(...c), cr = Math.hypot(l[1], l[2]); if (cr < .075) return;   // bege e cinza de letra não: aí é preto ou branco
      const p = cr * Math.pow(k.a, .2) * (1 - n / 75) * (.5 + Math.min(1, dh(k.h, f.h) / 120)); if (!best || p > best.p) best = { p, c };
    });
  });
  if (best) return best.c;
  const b = [255, 255, 255], p = [10, 10, 10]; return ctr(b, f.c) >= 4.6 ? b : ctr(p, f.c) >= 4.5 ? p : [0, 0, 0];
}

(async () => {
  const acervo = JSON.parse(fs.readFileSync(path.join(__dirname, 'acervo.json'), 'utf8')).expos;
  const antes = process.argv.includes('--zerar') || !fs.existsSync(ARQ) ? {} : JSON.parse(fs.readFileSync(ARQ, 'utf8'));
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const arquivo = e => { const q = String(e.img || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\/?(img\/)?/, ''); return q && [`img/p/${q}.webp`, `img/${q}`].map(x => path.join(__dirname, x)).find(x => fs.existsSync(x)); };
  const vivos = new Set(DATA.expos.map(e => e.t + '|' + e.ini)), vale = e => (!e.fim || e.fim >= HOJE) && vivos.has(e.t + '|' + e.ini);
  const comFoto = acervo.filter(arquivo), T = [];
  const dist2 = (a, b) => Math.hypot(a.lat - b.lat, (a.lng - b.lng) * .917);
  DATA.venues.forEach(v => {
    const on = comFoto.filter(e => e.v === v.name && vale(e));
    if (on.length) return on.forEach((e, i) => T.push({ id: e.id, casa: v.name, f: arquivo(e), abre: !i }));
    /* sem mostra com foto: a última obra que passou por lá; sem nenhuma, a da vizinha mais perto */
    const foi = comFoto.filter(e => e.v === v.name).sort((a, b) => (b.fim || '').localeCompare(a.fim || ''))[0];
    const viz = !foi && v.lat && DATA.venues.filter(o => o.lat && o.name !== v.name).sort((a, b) => dist2(a, v) - dist2(b, v)).map(o => comFoto.find(e => e.v === o.name && vale(e))).find(Boolean);
    if (foi || viz) T.push({ id: 'casa:' + slug(v.name), casa: v.name, f: arquivo(foi || viz), abre: true });
  });
  /* mostras de fora de São Paulo, para a página do artista */
  require('./brasil.js').mostras().filter(e => e.img && !(e.fim && e.fim < HOJE)).forEach(e => T.push({ id: e.id, casa: e.v, f: path.join(__dirname, e.img), abre: false }));
  const lidas = {};
  for (const t of T) { if (!lidas[t.f]) { const d = await sharp(t.f).resize(72, 72, { fit: 'fill' }).removeAlpha().raw().toBuffer(); lidas[t.f] = grupos(d, 3); } t.G = lidas[t.f]; t.F = candidatos(t.G); }
  const dadas = [], sai = {};
  const usa = (t, f, tx) => { dadas.push({ l: lab(...deHex(f)), casa: t.casa }); sai[t.id] = { f, t: tx }; };
  T.filter(t => antes[t.id]).forEach(t => usa(t, antes[t.id].f, antes[t.id].t));
  /* quem tem menos cor escolhe primeiro: obra colorida se vira com o que sobrar */
  const riqueza = t => t.F.filter(x => x.C > .05).length;
  T.filter(t => !antes[t.id]).sort((a, b) => b.abre - a.abre || riqueza(a) - riqueza(b)).forEach(t => {
    let m = null;
    t.F.forEach(x => {
      let s = x.p; let perto = 9, aqui = 9;
      dadas.forEach(o => { const q = Math.sqrt(dist(o.l, x.l)); perto = Math.min(perto, q); if (o.casa === t.casa) aqui = Math.min(aqui, q); });
      s *= Math.pow(Math.min(1, perto / .1), 2.2) * Math.min(1, aqui / .3); if (!m || s > m.s) m = { s, x };
    });
    usa(t, hex(m.x.c), hex(letra(t.G, m.x)));
  });
  let min = 9, par = ''; const ids = Object.keys(sai), L = ids.map(i => lab(...deHex(sai[i].f)));
  for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const q = Math.sqrt(dist(L[i], L[j])); if (q < min) { min = q; par = ids[i] + ' / ' + ids[j]; } }
  fs.writeFileSync(ARQ, JSON.stringify(sai, null, 1) + '\n');
  console.log(`cores: ${ids.length} pares, ${new Set(ids.map(i => sai[i].f)).size} fundos diferentes, menor contraste ${Math.min(...ids.map(i => ctr(deHex(sai[i].f), deHex(sai[i].t)))).toFixed(1)}, mais parecidas ${min.toFixed(3)} (${par})`);
})();
