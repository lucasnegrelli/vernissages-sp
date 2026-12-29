/* portfolio.js — monta o portfólio em PDF de um artista: capa, texto, obras com ficha e trajetória. Sem IA.
   node portfolio.js vik-muniz [pasta de saída]     precisa do Chrome, do sharp e do puppeteer-core (.render/)
   Lê os mesmos dados da página: artistas-info.json, portfolios.json e modelos.json. Obra sempre inteira, nada em cima dela. */
const fs = require('fs'), path = require('path'), R = __dirname, RD = process.env.RENDER_DIR || path.join(R, '.render');
const sharp = require(path.join(RD, 'node_modules/sharp')), pp = require(path.join(RD, 'node_modules/puppeteer-core')); sharp.concurrency(2);
const J = f => { try { return JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')); } catch (e) { return {}; } };
const e = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const L = 297, A = 210, G = 14, ALT = 138; /* folha A4 deitada, margem e altura da obra, em mm */
async function dados(k, nome) {
  const p = { ...(J('artistas-info.json')[k] || {}), ...(J('portfolios.json')[k] || {}) }, d = J('modelos.json')[k] || {}, arq = i => path.join(R, i.includes('/') ? i.replace(/\.webp$/, '') + '.webp' : 'img/a/' + i + '.webp');
  let obras = [];
  if (d.obras && d.obras[0].v) obras = d.obras.map(o => ({ t: o.t, l: [o.q, o.o].filter(Boolean), x: o.x, fotos: o.v.map(v => ({ f: arq(v[1]), leg: v[0], c: v[2] })) }));
  else if (d.obras) obras = d.obras.map(o => ({ t: o.t, a: o.a, l: [o.a, o.te, o.m ? `${o.m[0]} × ${o.m[1]} cm`.replace(/\./g, ',') : o.md].filter(Boolean), fotos: [{ f: arq(o.i), c: d.cred }] })).sort((a, b) => b.a - a.a);
  else if ((p.obras || []).length) obras = p.obras.map(o => ({ t: o.t, s: o.serie, l: [o.ano, o.tec, o.dim].filter(Boolean), fotos: [{ f: arq(o.img), c: o.cred }] }));
  else obras = (p.cenas || []).map(o => ({ t: o.t, l: [o.ano].filter(Boolean), x: o.x, fotos: [{ f: arq(o.img), c: o.cred }] }));
  for (const o of obras) for (const f of o.fotos) { const b = await sharp(f.f).resize({ width: 1500, height: 1350, fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 80, mozjpeg: true }).toBuffer({ resolveWithObject: true }); f.src = 'data:image/jpeg;base64,' + b.data.toString('base64'); f.ar = b.info.width / b.info.height; }
  return { k, nome: p.nome || nome, p, obras };
}
/* páginas de obra: enche a folha com uma, duas ou três na mesma altura */
function folhas(obras) {
  const util = L - 2 * G, F = []; let at = [], soma = 0;
  const fecha = () => { if (at.length) F.push(at); at = []; soma = 0; };
  for (const o of obras) { if (o.fotos.length > 1 || o.x) { fecha(); F.push([o]); continue; } const w = o.fotos[0].ar * ALT; if (at.length && (soma + w + 10 > util || at.length === 3)) fecha(); at.push(o); soma += w + 10; }
  fecha(); return F;
}
const obra = (o, h, max) => { const f = o.fotos[0], w = Math.min(max, f.ar * h); return `<figure style="width:${w.toFixed(1)}mm"><img src="${f.src}" style="height:${(w / f.ar).toFixed(1)}mm"><figcaption><b>${e(o.t)}</b>${o.l.map(x => `<span>${e(x)}</span>`).join('')}</figcaption></figure>`; };
function html(d) {
  const { p, obras } = d, util = L - 2 * G, h = new Date(), quando = `${MES[h.getMonth()]} de ${h.getFullYear()}`, end = 'vernissages.com.br/artistas/' + d.k, cp = obras.find(o => o.fotos[0].ar > 1.2) || obras[0], c = cp.fotos[0];
  let n = 1; const pe = () => `<footer><span>${e(d.nome)}</span><span>${++n}</span></footer>`;
  const onde = [p.nasc && ['Nasceu em', p.nasc], p.vive && ['Vive em', p.vive], (p.gal || []).length && ['Galeria', p.gal.join(', ')]].filter(Boolean);
  const cont = [p.email, p.zap, p.ig && '@' + String(p.ig).replace('@', ''), p.site && p.site.replace(/^https?:\/\/(www\.)?|\/$/g, '')].filter(Boolean);
  const pag = [`<section class="capa"><h1><span>${e(d.nome)}</span></h1><img src="${c.src}"><div class="cl"><b>Portfólio</b><br>${quando}<p>Na capa: ${e(cp.t)}${cp.l[0] ? ', ' + e(cp.l[0]) : ''}</p></div></section>`];
  if (p.texto) pag.push(`<section class="quem"><h2>${e(p.texto)}</h2><div><dl>${onde.map(([a, b]) => `<div><dt>${a}</dt><dd>${e(b)}</dd></div>`).join('')}</dl><div>${(p.sobre || []).map(x => `<p>${e(x)}</p>`).join('')}</div></div>${pe()}</section>`);
  for (const f of folhas(obras)) {
    if (f.length === 1) { const o = f[0], g = o.fotos[0], hx = 172, w = Math.min(196, g.ar * hx), tx = util - w - 12;
      pag.push(`<section class="uma"><img src="${g.src}" style="width:${w.toFixed(1)}mm;height:${(w / g.ar).toFixed(1)}mm"><div style="width:${Math.min(tx, 95).toFixed(1)}mm"><b>${e(o.t)}</b>${o.l.map(x => `<span>${e(x)}</span>`).join('')}${o.x ? `<p>${e(o.x)}</p>` : ''}${g.c ? `<small>${e(g.c)}</small>` : ''}</div>${pe()}</section>`);
      /* detalhes: três fotos ou mais vão em duas fileiras da mesma altura, para não ficarem miúdas */
      const r = o.fotos.slice(1), n1 = r.length > 2 ? Math.ceil(r.length / 2) : r.length, R2 = [r.slice(0, n1), r.slice(n1)].filter(x => x.length);
      if (r.length) { const hh = Math.min(R2.length > 1 ? 68 : 150, ...R2.map(l => (util - 10 * (l.length - 1)) / l.reduce((a, x) => a + x.ar, 0))); pag.push(`<section>${R2.map(l => `<div class="obs" style="margin-bottom:7mm">${l.map(x => `<figure style="width:${(x.ar * hh).toFixed(1)}mm"><img src="${x.src}" style="height:${hh.toFixed(1)}mm"><figcaption><b>${e(x.leg)}</b><span>${e(x.c)}</span></figcaption></figure>`).join('')}</div>`).join('')}${pe()}</section>`); }
      continue; }
    const s = f.reduce((a, o) => a + o.fotos[0].ar, 0), hh = Math.min(f.length > 1 ? 150 : 158, (util - 10 * (f.length - 1)) / s);
    pag.push(`<section class="obs">${f.map(o => obra(o, hh, util)).join('')}${pe()}</section>`);
  }
  const creds = [...new Set(obras.flatMap(o => o.fotos.map(f => f.c)).filter(Boolean))];
  pag.push(`<section class="fim">${(p.cv || []).length ? `<div class="cv"><h3>Exposições</h3><ol>${p.cv.slice(0, 16).map(([a, t, o]) => `<li><i>${e(a)}</i><b>${e(t)}</b><span>${e(o || '')}</span></li>`).join('')}</ol></div>` : ''}<div class="ul">${(p.colecoes || []).length ? `<div><h3>Coleções</h3>${p.colecoes.map(x => `<p>${e(x)}</p>`).join('')}</div>` : ''}<div><h3>Contato</h3>${cont.map(x => `<p>${e(x)}</p>`).join('')}<p><a href="https://${end}/">${end}</a></p></div>${creds.length ? `<div class="cr"><h3>Fotos</h3><p>${creds.map(e).join('. ')}.</p></div>` : ''}</div>${pe()}</section>`);
  const fonte = fs.readFileSync(path.join(R, 'fontes/Switzer-Variable.woff2')).toString('base64');
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${e(d.nome)}: portfólio</title><style>@font-face{font-family:S;src:url(data:font/woff2;base64,${fonte});font-weight:100 900}@page{size:${L}mm ${A}mm;margin:0}html{background:#fff;color-scheme:only light}*{box-sizing:border-box;margin:0;padding:0}body{font:400 11pt/1.45 S;color:#0a0a0a;letter-spacing:-.005em}section{position:relative;width:${L}mm;height:${A}mm;padding:${G}mm;overflow:hidden;break-after:page}section:last-child{break-after:auto}img{display:block}footer{position:absolute;left:${G}mm;right:${G}mm;bottom:${G - 5}mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#6b6b6b}
.capa{padding-top:9mm}.capa h1{font-weight:800;letter-spacing:-.05em;line-height:1;white-space:nowrap;font-size:40mm}.capa h1 span{display:inline-block}.capa img{position:absolute;right:${G}mm;bottom:${G}mm}.cl{position:absolute;left:${G}mm;bottom:${G}mm;width:62mm;font-size:13pt;line-height:1.35}.cl b{font-weight:500}.cl p{margin-top:5mm;font-size:8.5pt;color:#6b6b6b}
.quem h2{font-weight:500;font-size:38pt;line-height:1.08;letter-spacing:-.035em;max-width:250mm;text-wrap:balance}.quem>div{position:absolute;left:${G}mm;right:${G}mm;bottom:${G + 10}mm;display:grid;grid-template-columns:1fr 1fr;gap:12mm;align-items:end}.quem dl>div+div{margin-top:4mm}.quem dt{color:#6b6b6b;font-size:9pt}.quem p{text-wrap:pretty;font-size:13pt}.quem dd{font-size:13pt}.quem p+p{margin-top:3.5mm}
.obs{display:flex;gap:10mm;align-items:flex-start}.obs figure{flex:none}.obs figure img{width:100%}figcaption{margin-top:3.5mm;font-size:9.5pt;line-height:1.4}figcaption b,figcaption span,.uma b,.uma span,.uma small{display:block}figcaption b,.uma b{font-weight:600}figcaption span,.uma span{color:#555}
.uma{display:flex;gap:12mm;align-items:flex-end;padding-bottom:${G + 9}mm}.uma b{font-size:17pt;line-height:1.12;letter-spacing:-.025em;margin-bottom:2mm;font-weight:500;text-wrap:balance}.uma p{margin-top:5mm;text-wrap:pretty}.uma small{margin-top:5mm;font-size:8.5pt;color:#6b6b6b}
.fim{display:grid;grid-template-columns:1.55fr 1fr;gap:16mm;align-content:start}h3{font-weight:500;font-size:17pt;letter-spacing:-.025em;line-height:1.1;margin-bottom:6mm}.cv ol{list-style:none}.cv li{display:grid;grid-template-columns:13mm 1fr 1fr;gap:4mm;font-size:10pt;line-height:1.35}.cv li+li{margin-top:2.6mm}.cv i{font-style:normal;color:#6b6b6b}.cv b{font-weight:500}.ul>div+div{margin-top:11mm}.ul h3{margin-bottom:3mm}.fim a{color:inherit;text-decoration:none}.cr p{font-size:8.5pt;color:#6b6b6b}</style></head><body>${pag.join('\n')}<script>document.fonts.load('800 40px S').then(function(){var h=document.querySelector('.capa h1'),s=h.firstChild,w=h.clientWidth,f=parseFloat(getComputedStyle(h).fontSize);h.style.fontSize=Math.min(f*w/s.getBoundingClientRect().width,f*1.5)+'px';var g=document.querySelector('.capa img'),m=f/40,r=g.naturalWidth/g.naturalHeight,H=(${A - G - 9})*m-h.getBoundingClientRect().height,W=${L - 2 * G - 68}*m,a=Math.min(H,W/r);g.style.height=a+'px';g.style.width=a*r+'px';document.title+=' ';document.body.dataset.ok=1})</script></body></html>`;
}
(async () => {
  const k = process.argv[2], out = process.argv[3] || path.join(R, 'portfolio'); if (!k) throw 'diga o artista';
  const acervo = J('br/nomes.json').a || [], nome = (acervo.find(x => x[1].includes(`/${k}/`) || x[1].includes(`/${k}.html`)) || [])[0], d = await dados(k, nome); if (!d.nome || !d.obras.length) throw 'sem nome ou sem obra: ' + k;
  const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(f => f && fs.existsSync(f));
  const b = await pp.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  try { const g = await b.newPage(); await g.setContent(html(d), { waitUntil: 'load' }); await g.waitForSelector('[data-ok]', { timeout: 20000 }); fs.mkdirSync(out, { recursive: true }); const f = path.join(out, k + '.pdf'); await g.pdf({ path: f, preferCSSPageSize: true, printBackground: true });
    if (process.env.FOLHAS) { await g.setViewport({ width: 1123, height: 794 }); const S = await g.$$('section'), X = []; for (const s of S) X.push(await sharp(await s.screenshot()).resize(460).toBuffer()); const c = 4, H = 326; await sharp({ create: { width: c * 466, height: Math.ceil(X.length / c) * (H + 6), channels: 3, background: '#c0c' } }).composite(X.map((x, i) => ({ input: x, left: i % c * 466, top: Math.floor(i / c) * (H + 6) }))).jpeg({ quality: 86 }).toFile(process.env.FOLHAS); }
    console.log(k, (fs.statSync(f).size / 1e6).toFixed(1) + ' MB', (await g.$$('section')).length + ' páginas'); } finally { await b.close(); }
})().catch(e => { console.error('portfolio:', e); process.exit(1); });
