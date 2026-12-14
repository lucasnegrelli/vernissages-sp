/* ============================================================
   casca.js — a casca única das peças de social (30/11/2026)

   POR QUE EXISTE
   Cada gerador tinha o próprio cabeçalho, a própria fonte e o próprio jeito de
   pôr a data. O feed não parecia o site. Aqui mora a tradução do topo do site
   para post: logo na largura inteira com a textura da obra, filete, casa e
   bairro, obra inteira, título pesado, filete, data com seta.

   REGRAS
   - Uma família só: Switzer. Sem serifa, sem itálico.
   - Nada por cima da obra. A obra aparece inteira, sem borda de parede branca.
   - A cor e a textura do logo vêm da obra da peça.
   - O texto se ajusta à caixa (AJUSTE); nunca corta na borda.

   Sem IA: tudo regra.
   ============================================================ */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const D = require('./direcao.js');

const RAIZ = __dirname;
const REND = process.env.RENDER_DIR || path.join(RAIZ, '.render');
const mod = n => require(path.join(REND, 'node_modules', n));
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = f => 'file:///' + path.resolve(f).replace(/\\/g, '/').split('/').map((p, i) => i === 0 ? p : encodeURIComponent(p)).join('/');
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const difDias = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vsp-casca-'));
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* sistema limpa */ } });
let seq = 0;

/* ---------- datas na língua do site: 22 OUT → 31 OUT ---------- */
function dataCurta(iso, ref) {
  const longe = ref && Math.abs(difDias(ref, iso)) > 200;
  return `${Number(iso.slice(8, 10))} ${MES[Number(iso.slice(5, 7)) - 1]}${longe ? ' ' + iso.slice(0, 4) : ''}`;
}
const SETA = '<i class="seta">→</i>';
function periodo(e, hoje) {
  if (e.ini && e.ini > hoje) return 'abre ' + dataCurta(e.ini, hoje);
  if (!e.fim) return e.ini ? 'desde ' + dataCurta(e.ini, hoje) : 'em cartaz';
  return e.ini && difDias(e.ini, hoje) <= 120 ? dataCurta(e.ini, hoje) + SETA + dataCurta(e.fim, hoje) : 'até ' + dataCurta(e.fim, hoje);
}
function situacao(e, hoje) {
  const n = e.ini && e.ini > hoje ? difDias(hoje, e.ini) : null;
  if (n != null) return n === 1 ? 'abre amanhã' : 'abre em ' + n + ' dias';
  if (e.ini === hoje) return 'abre hoje';
  if (!e.fim) return 'em cartaz';
  const f = difDias(hoje, e.fim);
  return f <= 0 ? 'último dia' : f === 1 ? 'fecha amanhã' : f <= 30 ? 'fecha em ' + f + ' dias' : 'em cartaz';
}

/* ---------- a obra: tira parede branca em volta, acha a cor, faz a textura do logo ---------- */
async function prepararObra(arquivo, op = {}) {
  const sharp = mod('sharp');
  const buf0 = await sharp(arquivo).rotate().toBuffer();
  const m0 = await sharp(buf0).metadata();
  let buf = buf0;
  /* apara linha a linha só o que é parede clara e lisa; para no primeiro pixel de obra de cada lado */
  const L = 300, px = await sharp(buf0).flatten({ background: '#fff' }).resize(L, L, { fit: 'fill' }).removeAlpha().raw().toBuffer();
  const claro = (x, y) => { const o = (y * L + x) * 3, a = px[o], b = px[o + 1], c = px[o + 2]; return (a + b + c) / 3 > 205 && Math.max(a, b, c) - Math.min(a, b, c) < 22; };
  const lin = y => { let k = 0; for (let x = 0; x < L; x++) if (claro(x, y)) k++; return k / L > .985; };
  const col = (x, y0, y1) => { let k = 0; for (let y = y0; y <= y1; y++) if (claro(x, y)) k++; return k / (y1 - y0 + 1) > .985; };
  let y0 = 0, y1 = L - 1, x0 = 0, x1 = L - 1;
  while (y0 < L - 1 && lin(y0)) y0++;
  while (y1 > y0 && lin(y1)) y1--;
  while (x0 < L - 1 && col(x0, y0, y1)) x0++;
  while (x1 > x0 && col(x1, y0, y1)) x1--;
  const cw = (x1 - x0 + 1) / L, ch = (y1 - y0 + 1) / L;
  if (!op.inteira && cw * ch < .985 && cw > .3 && ch > .3) buf = await sharp(buf0).extract({ left: Math.round(x0 / L * m0.width), top: Math.round(y0 / L * m0.height), width: Math.floor(cw * m0.width), height: Math.floor(ch * m0.height) }).toBuffer();
  const obra = path.join(TMP, `o${++seq}.jpg`);
  await sharp(buf).flatten({ background: '#fff' }).resize({ width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 93 }).toFile(obra);
  const m = await sharp(obra).metadata();
  const rgb = await D.corDaObra(sharp, obra);
  let pal = D.paletaDaCor(rgb);
  /* obra pouco saturada: em vez do terracota de sempre (a grade de cor ficava toda igual), a dominante
     da obra já aparada; se ela for cinza, campo quase preto com letra de papel */
  if (!rgb) {
    const d = (await sharp(obra).stats()).dominant, c = [d.r, d.g, d.b];
    pal = (Math.max(...c) - Math.min(...c)) / 255 >= .15 ? { ...D.paletaDaCor(c), cor: false } : { ...pal, campo: '#1C1B19', sobre: D.PAPEL };
  }
  return { arq: obra, w: m.width, h: m.height, pal, tex: await textura(obra, pal) };
}

/* textura do logo: a faixa mais viva da obra, escurecida até a letra ler no papel */
async function textura(obra, pal) {
  const sharp = mod('sharp');
  const faixa = await sharp(obra).resize(1400, 210, { fit: 'cover', position: sharp.strategy.entropy }).removeAlpha().toBuffer();
  const { data, info } = await sharp(faixa).raw().toBuffer({ resolveWithObject: true });
  const c = D.hex2rgb(pal.texto), TETO = 132;
  for (let i = 0; i < data.length; i += info.channels) {
    const l = .299 * data[i] + .587 * data[i + 1] + .114 * data[i + 2];
    if (l <= TETO) continue;
    /* pixel claro some no papel: puxa para a cor da obra, guardando um pouco do desenho */
    const k = Math.min(1, (l - TETO) / 60), esc2 = TETO / l;
    for (let j = 0; j < 3; j++) data[i + j] = Math.round(data[i + j] * esc2 * (1 - k * .75) + c[j] * k * .75);
  }
  const f = path.join(TMP, `t${++seq}.png`);
  await sharp(data, { raw: info }).png().toFile(f);
  return f;
}

/* ---------- estilo ---------- */
const NOITE = '#0B0B0B', SINAL = '#FF3B14';
const CSS = () => `
@font-face{font-family:'Switzer';src:url('${url(path.join(RAIZ, 'fontes/Switzer-Variable.woff2'))}') format('woff2-variations');font-weight:100 900;font-display:block}
@font-face{font-family:'Barlow Condensed';src:url('${url(path.join(RAIZ, 'fontes/BarlowCondensed-Bold.ttf'))}');font-weight:700;font-display:block}
@font-face{font-family:'Barlow Condensed';src:url('${url(path.join(RAIZ, 'fontes/BarlowCondensed-ExtraBold.ttf'))}');font-weight:800 900;font-display:block}
*{margin:0;padding:0;box-sizing:border-box}
body{background:#888}
.p{--ac:${D.TERRA};position:relative;width:1080px;height:1350px;overflow:hidden;background:var(--campo,${NOITE});color:var(--sobre,#fff);font-family:'Switzer',sans-serif;padding:50px 64px 40px;display:flex;flex-direction:column}
.p.st{height:1920px;padding:250px 60px 250px}
.p.tinta{background:${NOITE};color:#fff;--ac:var(--vivo,${SINAL})!important}
.p.branco{background:#fff;color:${NOITE};--ac:${SINAL}!important}
.marca{flex:none;font-weight:800;font-size:22px;line-height:1;letter-spacing:.16em;text-transform:uppercase;white-space:nowrap}
.fio{flex:none;border-top:4px solid currentColor;margin:18px 0 16px}
/* cor cheia (14/12/2026): o fundo de toda peça vem da obra, sem creme; título condensado gigante */
.p.cor{padding:56px 64px 52px}
.mega{flex:none;width:100%;font-family:'Barlow Condensed';font-weight:800;text-transform:uppercase;line-height:.9;letter-spacing:-.005em;text-wrap:balance}
.cor .quem{font-size:48px;margin-top:26px;font-weight:700}
.cor .pe{flex:none;margin-top:34px;display:flex;justify-content:space-between;gap:24px;font-size:24px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
.cor .rot{font-size:30px}
.p.et{padding:70px 80px 46px}
.et .area{margin:0 0 42px;justify-content:center;align-items:center}
.et .area img{align-self:center;box-shadow:0 30px 60px rgba(0,0,0,.32)}
.et .eq{flex:none;display:grid;grid-template-columns:1fr auto;column-gap:36px;align-items:end}
.et .quem{font-size:30px;font-weight:700;margin-top:10px}
.et .dt{font-size:104px;text-align:right}
.et .sit{font-size:22px;text-align:right;margin-bottom:6px}
.et .pe{flex:none;display:flex;justify-content:space-between;align-items:baseline;gap:30px;margin-top:30px}
.et .pe .marca{font-size:18px}
.et .cred{margin:0;min-width:0}
.rot{flex:none;display:flex;justify-content:space-between;gap:30px;font-size:23px;line-height:1.2;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.rot b{font-weight:800;color:var(--ac)}
.rot span:last-child{white-space:nowrap}
.rot em{font-style:normal;font-weight:500}
.area{flex:1;min-height:0;display:flex;gap:32px;margin:22px 0 24px;align-items:stretch;position:relative}
.area img{display:block;flex:none;align-self:flex-start;object-fit:contain}
.lado{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end}
.tit{flex:none;font-family:'Barlow Condensed';font-weight:800;text-transform:uppercase;letter-spacing:0;line-height:.92;text-wrap:balance}
.quem{flex:none;font-weight:500;font-size:34px;letter-spacing:-.015em;line-height:1.1;margin-top:14px}
.qd{flex:none;border-top:4px solid currentColor;margin-top:20px;padding-top:16px;display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.lado .qd{flex-direction:column;align-items:flex-start;gap:14px;margin-top:0}
.dt{font-family:'Barlow Condensed';font-weight:800;font-size:68px;line-height:.9;letter-spacing:0;text-transform:uppercase;white-space:nowrap}
.lado .dt{font-size:60px}.lado .seta{margin:0}
.seta{font-style:normal;font-weight:500;color:var(--ac);margin:0 .12em}
.sit{font-size:22px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--ac);white-space:nowrap}
.lado .sit{font-size:19px;letter-spacing:.06em}
.cred{flex:none;font-size:15px;font-weight:500;opacity:.7;margin-top:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st .gancho{flex:none;font-family:'Barlow Condensed';font-weight:800;text-transform:uppercase;letter-spacing:0;line-height:.86;color:var(--ac)}
.st .quem{font-size:40px}.st .rot{font-size:26px}.st .dt{font-size:76px}
.tx{font-weight:500;letter-spacing:-.02em;line-height:1.18}
.li{display:grid;grid-template-columns:190px 1fr;gap:24px;border-top:2px solid currentColor;padding:15px 0 14px;align-items:baseline}
.li b{font-family:'Barlow Condensed';font-weight:800;font-size:50px;letter-spacing:0;text-transform:uppercase;line-height:1;white-space:nowrap}
.li span{font-weight:700;font-size:31px;line-height:1.08;letter-spacing:-.02em}
.li small{display:block;font-weight:500;font-size:23px;letter-spacing:-.005em;opacity:.75;margin-top:4px}
`;

/* roda na página: ajusta logo, título (data-max, data-linhas) e encaixa a obra */
const AJUSTE = () => {
  document.querySelectorAll('.p').forEach(p => {
    const cs = getComputedStyle(p), larg = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    p.querySelectorAll('[data-max]').forEach(el => {
      const linhas = Number(el.dataset.linhas || 3);
      let t = Number(el.dataset.max);
      for (; t > 24; t -= 2) {
        el.style.fontSize = t + 'px';
        const lh = parseFloat(getComputedStyle(el).lineHeight);
        if (el.scrollWidth <= el.clientWidth + 1 && Math.round(el.scrollHeight / lh) <= linhas) break;
      }
    });
    p.querySelectorAll('.mega').forEach(el => {
      const linhas = Number(el.dataset.linhas || 3), alt = Number(el.dataset.alt || 820);
      let t = Number(el.dataset.max || 440);
      for (; t > 60; t -= 4) {
        el.style.fontSize = t + 'px';
        if (el.scrollWidth <= el.clientWidth + 1 && el.offsetHeight <= alt && Math.round(el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight)) <= linhas) break;
      }
    });
    /* obra: se sobra uma coluna, a data vai para o lado; senão, a obra ocupa a largura e a data fica embaixo */
    /* data em linha só (capa de cor): diminui até caber na largura */
    p.querySelectorAll('.dtg').forEach(el => { for (let t = parseFloat(getComputedStyle(el).fontSize); t > 40 && el.scrollWidth > larg; t -= 4) el.style.fontSize = t + 'px'; });
    /* etiqueta: a obra cabe inteira na área que sobrou, centrada; nada cresce */
    const fixa = p.querySelector('.area[data-fixo]');
    if (fixa) {
      const r = Number(fixa.dataset.r), img = fixa.querySelector('img');
      let h = fixa.clientHeight, w = h * r;
      if (w > larg) { w = larg; h = w / r; }
      img.style.width = Math.round(w) + 'px'; img.style.height = Math.round(h) + 'px';
      return;
    }
    const area = p.querySelector('.area[data-r]');
    if (area) {
      const r = Number(area.dataset.r), img = area.querySelector('img'), lado = area.querySelector('.lado'), baixo = p.querySelector('.qd.baixo');
      if (baixo) baixo.style.display = 'none';
      let h = area.clientHeight, w = h * r;
      const teto = larg - 32 - 236, cabeLado = lado && r <= 1.3;
      if (cabeLado && w > teto) { w = teto; h = w / r; }
      if (!cabeLado) {
        if (lado) lado.remove();
        if (baixo) baixo.style.display = '';
        h = area.clientHeight; w = h * r;
        if (w > larg) { w = larg; h = w / r; }
        if (w < larg) img.style.marginLeft = '0';
        const dtb = baixo && baixo.querySelector('.dt');
        for (let t = parseFloat(dtb ? getComputedStyle(dtb).fontSize : 0); dtb && t > 30 && baixo.scrollWidth > baixo.clientWidth; t -= 2) dtb.style.fontSize = t + 'px';
      } else if (baixo) baixo.remove();
      /* sobrou altura: o título cresce até ocupar, e só então a folga vira respiro entre obra e título */
      const tit = p.querySelector('.tit[data-max]');
      if (tit && area.clientHeight - h > 30) {
        const alvo = 190, lim = Number(tit.dataset.linhas || 3) + 1;
        for (let t = parseFloat(tit.style.fontSize); t < alvo; t += 2) {
          tit.style.fontSize = (t + 2) + 'px';
          const lh = parseFloat(getComputedStyle(tit).lineHeight);
          if (tit.scrollWidth > tit.clientWidth + 1 || Math.round(tit.scrollHeight / lh) > lim || area.clientHeight < h + 2) { tit.style.fontSize = t + 'px'; break; }
        }
      }
      if (area.clientHeight - h > 8) { area.style.flex = 'none'; area.style.height = Math.round(h) + 'px'; if (tit) tit.style.marginTop = 'auto'; }
      img.style.width = Math.round(w) + 'px'; img.style.height = Math.round(h) + 'px';
      if (cabeLado) {
        const dt = lado.querySelector('.dt');
        for (let t = 92; dt && t > 30; t -= 2) { dt.style.fontSize = t + 'px'; if (dt.getBoundingClientRect().width <= lado.clientWidth) break; }
      }
    }
  });
  /* devolve o que vazou da peça: quem chama aborta em vez de publicar cortado */
  return [...document.querySelectorAll('.p')].map((p, i) => {
    const r = p.getBoundingClientRect();
    const ruim = [...p.querySelectorAll('.mega,.tit,.gancho,.dt,.dtg,.quem,.li,.tx,.rot,.sit,.pe')].find(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > r.right - 20 || b.bottom > r.bottom - 14); });
    return ruim ? `peça ${i + 1}: ${ruim.className} vazou` : null;
  }).filter(Boolean);
};

/* ---------- blocos ---------- */
/* 09/12/2026: o logo gigante com textura saiu de todas as peças (na grade virava parede de "VERNISSAGES SP").
   Fica a marca pequena, como assinatura. */
const clara = c => (c === D.PAPEL ? '#FFFFFF' : c);
const cores = o => (o ? `--ac:${clara(o.pal.sobre)};--vivo:${o.pal.campo};--campo:${o.pal.campo};--sobre:${clara(o.pal.sobre)}` : '');
const abre = (o, classe = '') => `<div class="p ${classe}" style="${o ? cores(o) + `;--tex:url('${url(o.tex)}')` : ''}"><div class="marca">Vernissages SP</div><div class="fio"></div>`;

/* ---------- a grade em xadrez (direção C, 09/12/2026) ----------
   As capas do feed alternam: obra (etiqueta de parede) e cor (campo chapado da obra, tipografia gigante).
   A vez sai da ordem dos posts de feed na fila: par = obra, ímpar = cor. Com grade de 3 colunas, a
   alternância vira xadrez. VSP_CAPA=obra|cor força. */
const FORA_DA_GRADE = /story|reel/i;
function capaDaVez(dia, conta = 'vernissagessp') {
  if (/^(obra|cor)$/.test(process.env.VSP_CAPA || '')) return process.env.VSP_CAPA;
  const raiz = path.join(RAIZ, 'fila', conta);
  if (!dia || !fs.existsSync(raiz)) return 'obra';
  let n = 0, ultimo = '';
  for (const id of fs.readdirSync(raiz)) {
    if (!/^\d{4}-\d\d-\d\d/.test(id) || id.slice(0, 10) >= dia || FORA_DA_GRADE.test(id)) continue;
    let p = {}; try { p = JSON.parse(fs.readFileSync(path.join(raiz, id, 'post.json'), 'utf8')); } catch (e) { continue; }
    if (p.status === 'postado' || p.status === 'aprovado') { n++; if (id.slice(0, 10) > ultimo) ultimo = id.slice(0, 10); }
  }
  /* peça feita com antecedência: os dias de hoje em diante ainda vazios antes do dia contam um post cada (regra de um feed por dia) */
  const ontem = new Date(Date.now() - 27 * 3600e3).toISOString().slice(0, 10), desde = ultimo > ontem ? ultimo : ontem;
  n += Math.max(0, Math.round((Date.parse(dia) - Date.parse(desde)) / 864e5) - 1);
  return n % 2 ? 'cor' : 'obra';
}
const rot = (a, b, c) => `<div class="rot"><span><b>${esc(a)}</b>${b ? ` <em>· ${esc(b)}</em>` : ''}</span>${c ? `<span>${esc(c)}</span>` : ''}</div>`;

/* a peça de uma mostra. o = prepararObra(); m = {titulo, quem, casa, bairro, cred, e}; op = {hoje, story, gancho, extra} */
function pecaMostra(o, m, op) {
  if (!op.story) return pecaEtiqueta(o, m, op);
  const dt = periodo(m.e, op.hoje), st = op.sit || situacao(m.e, op.hoje);
  const [qIni, qFim] = dt.split(SETA), ano = t => t.replace(/ (20\d\d)$/, '<br>$1');
  const ladoDt = qFim ? ano(qIni) + '<br>' + SETA + '<br>' + ano(qFim) : ano(dt).replace(/^(abre|desde|até) /, '$1<br>');
  return `${abre(o, op.story ? 'st' : '')}
    ${rot(m.casa, m.bairro, op.pag)}
    ${op.gancho ? `<div class="gancho" style="margin-top:26px" data-max="210" data-linhas="${op.gancho.split(' ').length > 1 ? 2 : 1}">${esc(op.gancho)}</div>` : ''}
    <div class="area" data-r="${o.w / o.h}"><img src="${url(o.arq)}"><div class="lado"><div class="qd"><div class="dt">${ladoDt}</div><div class="sit">${esc(st)}</div></div></div></div>
    <div class="tit" data-max="${op.story ? 104 : 100}" data-linhas="${m.titulo.length > 34 ? 3 : 2}">${esc(m.titulo)}</div>
    ${m.quem ? `<div class="quem">${esc(m.quem)}</div>` : ''}
    <div class="qd baixo"><div class="dt">${dt}</div><div class="sit">${esc(st)}</div></div>
    ${m.cred ? `<div class="cred">${esc(m.cred)}</div>` : ''}
  </div>`;
}

/* a data que manda: abre (se ainda não abriu), até (se tem fim) ou em cartaz */
function dataGrande(e, hoje) {
  if (e.ini && e.ini > hoje) return { rotulo: 'abre', data: dataCurta(e.ini, hoje) };
  if (e.fim) return { rotulo: 'até', data: dataCurta(e.fim, hoje) };
  return { rotulo: '', data: 'em cartaz' };
}

/* obra: inteira sobre o campo na cor dela; título e data condensados embaixo */
function pecaEtiqueta(o, m, op) {
  const d = dataGrande(m.e, op.hoje);
  return `<div class="p et" style="${cores(o)}">
    <div class="area" data-r="${o.w / o.h}" data-fixo><img src="${url(o.arq)}"></div>
    <div class="eq"><div><div class="tit" data-max="104" data-linhas="2">${esc(m.titulo)}</div><div class="quem">${m.quem ? esc(m.quem) + '<br>' : ''}${[m.casa, m.bairro].filter(Boolean).map(esc).join(' · ')}</div></div>
      <div><div class="sit">${esc(op.sit || d.rotulo)}</div><div class="dt">${esc(d.data)}</div></div></div>
    <div class="pe"><div class="cred">${esc(m.cred || '')}</div><span class="marca">${op.pag ? esc(op.pag) + ' · ' : ''}Vernissages SP</span></div>
  </div>`;
}

/* capa de cor: campo na cor da obra e o título ocupando o quadro; a obra entra inteira no slide seguinte.
   m pode trazer titulo, quem, casa, bairro, e (para a data) ou dt pronto. */
function pecaCor(o, m, op = {}) {
  const d = m.dt ? null : dataGrande(m.e, op.hoje);
  const quando = m.dt || esc([d.rotulo, d.data].filter(Boolean).join(' '));
  return `<div class="p cor" style="${cores(o)}">
    <div class="rot"><span>${esc(m.casa)}</span><span>${quando}</span></div>
    <div style="flex:1"></div>
    <div class="mega" data-max="440" data-linhas="${String(m.titulo).length > 26 ? 5 : 3}" data-alt="860">${esc(m.titulo)}</div>
    ${m.quem ? `<div class="quem">${esc(m.quem)}</div>` : ''}
    <div class="pe"><span>${m.bairro ? esc(m.bairro) + ' · ' : ''}Vernissages SP</span><span>${esc(m.rodape || 'arraste')}</span></div>
  </div>`;
}

/* dados da mostra no formato da casca; artista que já está no título não se repete */
function dadosMostra(e, v, base) {
  const titulo = base.tituloCurto(e);
  let quem = (base.autoria(e) || '').replace(/ [—–] /g, ', ');
  const nomes = quem.split(/,| e /).map(s => s.trim()).filter(Boolean), tl = titulo.toLowerCase();
  if (nomes.length && nomes.every(n => tl.includes(n.toLowerCase()))) quem = '';
  return { titulo, quem, casa: v.name.replace(/ [—–] /g, ', '), bairro: v.b, cred: e.cred, e };
}

/* ---------- render ---------- */
async function render(pecas, op = {}) {
  const puppeteer = mod('puppeteer-core');
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new',
    args: ['--no-sandbox', '--allow-file-access-from-files', '--force-device-scale-factor=1'], defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 } });
  try {
    const f = path.join(TMP, `p${++seq}.html`);
    fs.writeFileSync(f, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${CSS()}${op.css || ''}</style><body>${pecas.join('')}</body></html>`);
    const p = await b.newPage();
    p.on('pageerror', x => console.log('PAGEERROR: ' + x.message));
    await p.goto(url(f), { waitUntil: 'networkidle0', timeout: 90000 });
    await p.evaluate(() => document.fonts.ready);
    const vazou = await p.evaluate(AJUSTE);
    if (vazou.length && process.env.VSP_VER) console.log(vazou.join('; '));
    else if (vazou.length) throw new Error('texto fora da peça: ' + vazou.join('; '));
    await new Promise(r => setTimeout(r, 300));
    const out = [];
    for (const el of await p.$$('.p')) out.push(await el.screenshot());
    return out;
  } finally { await b.close(); }
}

module.exports = { prepararObra, pecaMostra, pecaEtiqueta, pecaCor, capaDaVez, dadosMostra, render, abre, rot, periodo, situacao, dataCurta, cores, NOITE, SINAL, SETA, esc, url, CSS, AJUSTE };
