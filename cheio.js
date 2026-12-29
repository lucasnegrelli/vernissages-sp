'use strict';
/* cheio.js: peças do feed com imagem de borda a borda e faixa preta embaixo (linha editorial de 29/12/2026).
   Nada escrito sobre a obra. Recorta só quando perde até 25% da obra; senão ela entra inteira, sobre a cor da própria borda. */
const path = require('path'), fs = require('fs'), os = require('os'), C = require('./casca.js');
const mod = n => require(path.join(process.env.RENDER_DIR || path.join(__dirname, '.render'), 'node_modules', n));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cheio-')); let n = 0;
/* quanto da obra some ao preencher W x H (0 a 1) */
const perda = (w, h, W, H) => { const a = w / h, b = W / H; return 1 - Math.min(a / b, b / a); };
async function encher(arq, W, H) {
  const sharp = mod('sharp'), f = path.join(TMP, `c${++n}.jpg`), m = await sharp(arq).metadata();
  if (perda(m.width, m.height, W, H) <= .25) await sharp(arq).resize(W, H, { fit: 'cover' }).jpeg({ quality: 94 }).toFile(f);
  else {
    /* cor da borda: mediana das quatro beiradas, para o fundo continuar a parede ou o papel */
    const k = 40, b = await sharp(arq).flatten({ background: '#fff' }).resize(k, k, { fit: 'fill' }).removeAlpha().raw().toBuffer(), c = [[], [], []];
    for (let i = 0; i < k * k; i++) { const x = i % k, y = (i / k) | 0; if (x && y && x < k - 1 && y < k - 1) continue; for (let j = 0; j < 3; j++) c[j].push(b[i * 3 + j]); }
    const [r, g, bl] = c.map(v => v.sort((p, q) => p - q)[v.length >> 1]);
    await sharp(arq).flatten({ background: '#fff' }).resize(W, H, { fit: 'contain', background: { r, g, b: bl } }).jpeg({ quality: 94 }).toFile(f);
  }
  return C.url(f);
}
const CSS = `.p.z{padding:0;display:flex;flex-direction:column;background:#0B0B0B;color:#fff}.z .im{flex:1;background-size:cover;background-position:center}
.z .fx{height:150px;padding:0 64px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:30px}.z .fx b{display:block;font-family:'Barlow Condensed';font-weight:700;font-size:50px;line-height:1.02;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.z .fx small{display:block;font-size:25px;font-weight:500;margin-top:7px;opacity:.78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.z .fx .r{text-align:right}
.z .cp{padding:34px 64px 46px}.z .cp h1{font-family:'Barlow Condensed';font-weight:700;font-size:124px;line-height:.9;letter-spacing:-.012em;margin:0}.z .cp p{font-size:31px;font-weight:500;margin:16px 0 0;opacity:.82}
.p.fi{background:#0B0B0B;color:#fff;padding:64px}.fi h2{font-family:'Barlow Condensed';font-weight:700;font-size:104px;line-height:.92;margin:0 0 30px}.fi .l{display:grid;grid-template-columns:128px minmax(0,1fr);gap:22px;border-top:1px solid #ffffff40;padding:14px 0;font-size:30px;line-height:1.2}.fi .l b{font-weight:600}.fi .l small{display:block;font-size:24px;opacity:.72;margin-top:3px}.fi .e{margin-top:auto;font-size:24px;opacity:.7;line-height:1.35}`;
const faixa = (t, c, h = '', g = '') => `<div class="fx"><div><b>${C.esc(t)}</b><small>${C.esc(c)}</small></div><div class="r"><b>${C.esc(h)}</b><small>${C.esc(g)}</small></div></div>`;
const peca = async (arq, t, c, h, g) => `<div class="p z"><div class="im" style="background-image:url('${await encher(arq, 1080, 1200)}')"></div>${faixa(t, c, h, g)}</div>`;
/* obra larga: atravessa dois slides, com a faixa correndo embaixo das duas metades */
const larga = (w, h) => w / h >= 1.35 && w >= 1400 && perda(w, h, 2160, 1200) <= .25;
async function dupla(arq, t, c, h, g) {
  const u = await encher(arq, 2160, 1200), m = x => `<div class="p z"><div class="im" style="background-image:url('${u}');background-size:2160px 1200px;background-position:-${x}px 0"></div>${x ? faixa(h, g) : faixa(t, c)}</div>`;
  return [m(0), m(1080)];
}
const capa = async (arq, titulo, sub) => `<div class="p z"><div class="im" style="background-image:url('${await encher(arq, 1080, 990)}')"></div><div class="cp" style="height:360px;box-sizing:border-box"><h1 data-max="124" data-linhas="2">${C.esc(titulo)}</h1><p>${C.esc(sub)}</p></div></div>`;
const lista = (titulo, L, pe) => `<div class="p fi"><h2>${C.esc(titulo)}</h2><div style="zoom:${L.length > 11 ? .72 : L.length > 9 ? .86 : 1}">${L.map(([a, b, c]) => `<div class="l"><b>${C.esc(a)}</b><span>${C.esc(b)}<small>${C.esc(c)}</small></span></div>`).join('')}</div><div class="e">${C.esc(pe)}</div></div>`;
module.exports = { perda, larga, dupla, encher, peca, capa, lista, faixa, CSS };
