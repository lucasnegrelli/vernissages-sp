#!/usr/bin/env node
/* cartoes.js — a imagem que aparece quando o link é mandado no WhatsApp, uma por página. Sem IA.
   gerar.js diz o que vai em cada cartão (cartao()) e grava a lista em .render/cartoes.json;
   este arquivo desenha só o que falta ou mudou, em img/og/, e anota em img/og/feito.json.
   JPEG 1200x630 com menos de 280 KB. Sem data nem frase nas mostras: serve às três línguas e não vence.
   Uso: node cartoes.js [--so trecho] */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = __dirname, LISTA = path.join(R, '.render', 'cartoes.json'), FEITO = path.join(R, 'img', 'og', 'feito.json');
const VERSAO = 2;                                        /* mude para redesenhar tudo */
const lista = {}; let feito = {}; try { feito = JSON.parse(fs.readFileSync(FEITO, 'utf8')); } catch (e) { /* primeira vez */ }
/* spec: { nome, caixa: 'alta', obra: enche as letras, sub: [linhas], logo, fotos: ['img/x.jpg'], preto } */
function cartao(id, spec) { lista[id] = spec; return feito[id] ? `img/og/${id}.jpg?v=${feito[id]}` : ''; }
function gravar() { fs.mkdirSync(path.dirname(LISTA), { recursive: true }); fs.writeFileSync(LISTA, JSON.stringify(lista)); }
module.exports = { cartao, gravar, cartaoDe: id => lista[id], feito };
if (require.main !== module) return;

const mod = n => { for (const p of [path.join(process.env.RENDER_DIR || path.join(R, '.render'), 'node_modules', n), n]) try { return require(p); } catch (e) { /* próximo */ } throw new Error(n + ' não instalado'); };
const sharp = mod('sharp'), pp = mod('puppeteer-core'); sharp.concurrency(2);
const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
const logoJs = fs.readFileSync([path.join(R, 'logo.js'), path.join(R, 'molde', 'logo.js')].find(fs.existsSync), 'utf8').replace(/\r/g, '');
const pinta = logoJs.slice(logoJs.indexOf('  function trecho(im)'), logoJs.indexOf('  function veste('));   /* a mesma regra do logo vivo do site */
const CSS = `@font-face{font-family:S;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(R, 'fontes', 'Switzer-Variable.woff2')).toString('base64')});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#fff;color:#0a0a0a;font-family:S;position:relative}body.p{background:#0a0a0a;color:#fff}
#n{position:absolute;left:44px;font-weight:800;line-height:.9;letter-spacing:-.062em;white-space:nowrap}#n.a{text-transform:uppercase}#n.l{white-space:normal;text-wrap:balance}
#n.o{background-size:100% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;padding:.04em .07em .04em 0}
#g{position:absolute;left:44px;top:40px;font-weight:800;font-size:30px;letter-spacing:-.05em;text-transform:uppercase;line-height:1}
#s{position:absolute;left:44px;bottom:42px;font-weight:500;font-size:32px;line-height:1.2;letter-spacing:-.03em}#s b{display:block;font-weight:700}
img{position:absolute;display:block}`;

/* roda na página: monta um cartão e devolve quando está pronto */
async function monta(c, pinta) {
  const B = document.body; B.innerHTML = ''; B.className = c.preto ? 'p' : ''; const M = 44, LU = 1200 - 2 * M;
  const el = (t, id, txt) => { const e = document.createElement(t); if (id) e.id = id; if (txt) e.textContent = txt; B.appendChild(e); return e; };
  const ims = (await Promise.all(c.img.map(u => new Promise(k => { const i = new Image(); i.onload = () => k(i); i.onerror = () => k(null); i.src = u; })))).filter(Boolean);
  const r = i => i.naturalWidth / i.naturalHeight, poe = (i, x, y, w, h) => { Object.assign(i.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); B.appendChild(i); };
  const n = el('div', 'n', c.nome.replace(/ ([—|–]) /g, '\u00a0$1 ')); if (c.caixa) n.classList.add('a');
  const larg = fs => { n.style.fontSize = fs + 'px'; return n.scrollWidth; };
  /* maior corpo que cabe numa linha, de margem a margem */
  larg(100); const cem = n.getBoundingClientRect().width, corpo = Math.min(210, 100 * LU / cem);
  /* fila: mesma altura, obra inteira, ocupando a largura toda */
  if (ims.length > 1 && corpo >= 70) {
    const topo = 40 + corpo * .9 + 34, alt = 630 - topo - M; let soma = 0, k = 0, h = 1e9; const G = 18;
    while (k < ims.length && h > alt) { soma += r(ims[k++]); h = (LU - G * (k - 1)) / soma; }
    if (h <= alt * 1.001 && h > alt * .5 && k > 1) {
      n.style.fontSize = corpo + 'px'; n.style.top = '36px'; let x = M; ims.slice(0, k).forEach(i => { const w = h * r(i); poe(i, x, 630 - M - h, w, h); x += w + G; });
      if (c.obra) { n.classList.add('o'); const e = { clientWidth: n.offsetWidth, clientHeight: n.offsetHeight }, f = new Function('el', pinta + ';return textura'); for (const i of ims) { const t = f(e)(i); if (t) { n.style.backgroundImage = `url(${t})`; break; } } if (!n.style.backgroundImage) n.classList.remove('o'); }
      await document.fonts.ready; return 'fila';
    }
  }
  /* lado: obra inteira encostada à direita, nome embaixo à esquerda */
  n.classList.add('l'); let L = LU; if (c.logo) el('div', 'g', c.logo);
  const i = ims[0]; if (i) { let h = 630, w = h * r(i); if (w > 700) { w = 700; h = w / r(i); } poe(i, 1200 - w, 0, w, h); L = 1200 - w - M * 2 - 6; }
  let base = M; if (c.sub && c.sub.length) { const s = el('div', 's'); s.style.width = L + 'px'; c.sub.forEach((t, j) => { const e = document.createElement(j || c.sub.length < 2 ? 'span' : 'b'); e.textContent = t; s.appendChild(e); }); if (s.offsetHeight > 130) s.style.fontSize = '26px'; base += s.offsetHeight + 34; }
  n.style.width = L + 'px'; const teto = 630 - base - 96; let f = i ? 128 : c.nome.length < 16 ? 330 : 170;
  for (; f > 30; f -= 2) { n.style.fontSize = f + 'px'; if (n.scrollWidth <= L + 1 && n.offsetHeight <= teto) break; }
  n.style.bottom = base + 'px'; await document.fonts.ready; return i ? 'lado' : 'letra';
}

/* quanto a obra tem de cor (0 a 1): serve para abrir o cartão da home com obra forte, não com vista de sala */
const viva = {}; async function cor(f) { if (f in viva) return viva[f]; try { const { data: d, info } = await sharp(path.join(R, f)).resize(40, 40, { fit: 'fill' }).flatten({ background: '#fff' }).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true }); let s = 0; const n = info.channels; for (let i = 0; i < d.length; i += n) s += (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255; return viva[f] = s / (d.length / n); } catch (e) { return viva[f] = 0; } }

(async () => {
  const L = JSON.parse(fs.readFileSync(LISTA, 'utf8')), i = process.argv.indexOf('--so'), so = i > 0 && process.argv[i + 1];
  const marca = s => crypto.createHash('md5').update(VERSAO + JSON.stringify(s) + (s.fotos || []).map(f => { try { return fs.statSync(path.join(R, f)).size; } catch (e) { return 0; } })).digest('hex').slice(0, 8);
  const fila = Object.entries(L).filter(([id, s]) => so ? so.split(',').some(x => id.startsWith(x)) : feito[id] !== marca(s) || !fs.existsSync(path.join(R, 'img', 'og', id + '.jpg')));
  /* cartão de página que não existe mais sai junto */
  if (!so) for (const id of Object.keys(feito)) if (!L[id]) { delete feito[id]; fs.rmSync(path.join(R, 'img', 'og', id + '.jpg'), { force: true }); }
  const conta = {}; let falha = 0, maior = 0, bytes = 0;
  if (fila.length) {
    const b = await pp.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox'] });
    try { await Promise.all([0, 1].map(async () => {
      const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: 1200, height: 630 }); await p.setContent(`<style>${CSS}</style><body>.</body>`); await p.evaluate(() => document.fonts.load('800 40px S').then(() => document.fonts.ready));
      while (fila.length) { const [id, s] = fila.shift(); try {
        let usa = s.fotos || []; if (s.vez != null) { const o = []; for (const f of usa) o.push([await cor(f), f]); o.sort((a, b) => b[0] - a[0]); usa = o.map(x => x[1]).filter((x, i) => i % 4 === s.vez).concat(o.map(x => x[1])).filter((x, i, a) => a.indexOf(x) === i); } usa = usa.slice(0, 6);
        const img = []; for (const f of usa) try { img.push('data:image/jpeg;base64,' + (await sharp(path.join(R, f)).rotate().resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 88 }).toBuffer()).toString('base64')); } catch (e) { /* foto ruim: segue sem ela */ }
        const modo = await p.evaluate(`(${monta})(${JSON.stringify({ ...s, img })},${JSON.stringify(pinta)})`), png = await p.screenshot({ type: 'png' });
        let q = 84, o; do { o = await sharp(png).jpeg({ quality: q, mozjpeg: true }).toBuffer(); q -= 8; } while (o.length > 280000 && q > 40);
        const d = path.join(R, 'img', 'og', id + '.jpg'); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, o); feito[id] = marca(s); conta[modo] = (conta[modo] || 0) + 1; maior = Math.max(maior, o.length); bytes += o.length;
      } catch (e) { falha++; console.log('  !', id, e.message.slice(0, 120)); } }
    })); } finally { await b.close(); }
  }
  fs.mkdirSync(path.dirname(FEITO), { recursive: true }); fs.writeFileSync(FEITO, JSON.stringify(Object.fromEntries(Object.entries(feito).sort()), null, 0).replace(/,"/g, ',\n"'));
  console.log(`cartões: ${JSON.stringify(conta)} · ${(bytes / 1048576).toFixed(1)} MB · maior ${Math.round(maior / 1024)} KB · ${falha} falha(s)`);
})();
