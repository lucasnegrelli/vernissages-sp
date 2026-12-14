/* ============================================================
   AGENDA — "o fim de semana": o que abre e o que fecha, num carrossel
   ============================================================

   O que é.

   O post fixo de utilidade da semana. Capa com a conta ("4 aberturas, 11
   últimas chances"), um slide por mostra (obra em cima, dia e serviço grandes
   embaixo) e um slide final de lista que funciona como print: tudo num lugar
   só, pra salvar e mandar no grupo.

   Por que existe.

   Em 25/09/2026 o feed tinha só formatos de leitura lenta (obra, rima,
   número) e alcance perto de zero. No Instagram de 2026, o que leva o post
   para quem não segue é o envio por DM, que vale de 3 a 5 vezes uma curtida
   (Mosseri). E o post que se manda para o amigo é o plano: "bora nesse
   sábado?". A referência é o @thirstygallerina (NY, 136 mil seguidores), que
   cresceu com uma lista semanal de aberturas toda quarta. O "rolê", que fazia
   esse papel aqui, tinha saído em 01/09.

   Por que abre E fecha.

   A base de 25/09 tinha 4 aberturas nas duas semanas seguintes e 15 mostras
   fechando. Uma agenda só de aberturas sairia magra quase toda semana; a
   última chance é o que cria urgência de verdade.

   A regra da obra continua: nada escrito por cima da imagem. O texto mora na
   faixa de baixo.

   Uso:
     node agenda.js --config=SOCIAL/10/01/agenda.json --out=SOCIAL/10/01 --date=2026-10-01
     node agenda.js --seco --date=2026-10-01
   Config (tudo opcional): { nome, paleta, max, fechaAte (dias depois do domingo) }
   ============================================================ */

'use strict';
const { semTravessao } = require('./copy.js');

const fs = require('fs');
const path = require('path');
const base = require('./rima.js');
const { chave, carregarDados, exigirObra, medir, RAIZ, esc, tituloCurto, autoria } = base;

const W = 1080, H = 1350;
/* Em mês com temporada, acento, fonte e selo vêm do temporadas/AAAA-MM.json;
   fora dela, o terracota da foto de perfil e a Switzer. */
const TEMP = require('./temporada.js').atual();
const ACENTO = TEMP ? TEMP.cores.acento : '#C96F4A';
const DIAS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const dt = iso => new Date(iso + 'T12:00:00');
const somaDias = (iso, n) => { const d = dt(iso); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const curto = iso => iso.slice(8, 10) + '.' + iso.slice(5, 7);
const diaSemana = iso => DIAS[dt(iso).getDay()];

/* A janela é o fim de semana que vem depois da data de publicação (ou o que
   está correndo, se a data já é sexta ou sábado). */
function janela(hoje) {
  const d = dt(hoje).getDay();
  const ateDomingo = (7 - d) % 7;
  return { de: hoje, domingo: somaDias(hoje, ateDomingo) };
}

/* Horário da abertura, quando o campo d diz ("Abertura em 25 de setembro, das
   16h às 22h"). Não há campo estruturado na base; se não achar, não inventa. */
function horaAbertura(e) {
  const m = String(e.d || '').match(/abertura[^.;]*?(\d{1,2}h(?:\d{2})?(?:\s*(?:às|a|–|-)\s*\d{1,2}h(?:\d{2})?)?)/i);
  return m ? m[1].replace(/\s*(às|a|–|-)\s*/, '–') : '';
}

async function escolher(DATA, hoje, cfg) {
  const V = {}; DATA.venues.forEach(v => V[v.name] = v);
  const { de, domingo } = janela(hoje);
  const fechaAte = somaDias(domingo, cfg.fechaAte == null ? 2 : cfg.fechaAte);
  const itens = [];
  for (const e of DATA.expos || []) {
    const v = V[e.v];
    if (!v || !e.ini) continue;
    let tipo = null;
    if (e.ini >= de && e.ini <= domingo) tipo = 'abre';
    else if (e.fim && e.fim >= de && e.fim <= fechaAte && e.ini < de) tipo = 'fecha';
    if (!tipo) continue;
    let rel = null, dim = null;
    /* Achado 28/09/2026: o carrossel aceitava vista de sala (recusarVista:
       false) — o resto do sistema (obra/rima/aproximação) sempre recusou.
       "Nunca foto de galeria, só foto de obra" vale aqui também; sem
       reprodução melhor, a mostra entra sem imagem, não com a errada. */
    try { rel = exigirObra(e, { recusarVista: true }); dim = await medir(rel); } catch { rel = null; }
    if (dim && (!dim.w || dim.w < 700)) rel = null;
    itens.push({ e, v, tipo, rel, dim, dia: tipo === 'abre' ? e.ini : e.fim, hora: tipo === 'abre' ? horaAbertura(e) : '' });
  }
  /* Abertura primeiro (é notícia), depois o que fecha mais cedo. Dentro de
     cada grupo, quem tem imagem vem antes: o slide de obra é o que para o dedo. */
  itens.sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'abre' ? -1 : 1) ||
                       a.dia.localeCompare(b.dia) || (b.rel ? 1 : 0) - (a.rel ? 1 : 0));
  return { itens, de, domingo, fechaAte };
}

/* ---------- desenho (casca.js) ---------- */
const CSS_AGENDA = `
.p.cartaz{background:#FF3B14;color:#0B0B0B;--ac:#0B0B0B}
.cartaz .ln{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:30px;border-top:5px solid;padding:14px 0 10px;font-family:'Barlow Condensed';font-weight:800;font-size:62px;line-height:1;text-transform:uppercase}
.cartaz .ln span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lst .sec{font-weight:800;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:var(--ac);margin:22px 0 10px}
.p.tinta{--ac:#FF3B14 !important}
.lst .pe{margin-top:auto;padding-top:18px;font-weight:700;font-size:27px;letter-spacing:-.01em;line-height:1.2}
`;
async function montar(sel, cfg, hoje) {
  const C = require('./casca.js');
  const comObra = sel.itens.filter(x => x.rel).slice(0, cfg.max || 8);
  comObra.forEach(x => console.log('PICK ' + chave(x.e)));   // memoria: foto nunca repete
  for (const x of comObra) x.o = await C.prepararObra(path.resolve(RAIZ, x.rel));
  const total = comObra.length + 2, p0 = comObra[0] && comObra[0].o;
  const abre = sel.itens.filter(x => x.tipo === 'abre'), fecha = sel.itens.filter(x => x.tipo === 'fecha');
  const conta = [abre.length ? abre.length + (abre.length > 1 ? ' abrem' : ' abre') : '', fecha.length ? fecha.length + (fecha.length > 1 ? ' fecham' : ' fecha') : ''].filter(Boolean).join(', ');
  /* capa cartaz (14/12/2026): vermelho, período gigante e os primeiros da lista. Sem obra. */
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const d1 = Number(sel.de.slice(8, 10)), d2 = Number(sel.domingo.slice(8, 10)), mesmo = sel.de.slice(5, 7) === sel.domingo.slice(5, 7);
  const periodoG = sel.de === sel.domingo ? String(d1) : mesmo ? d1 + ' — ' + d2 : curto(sel.de) + ' — ' + curto(sel.domingo);
  const mesG = mesmo ? MESES[Number(sel.de.slice(5, 7)) - 1] : 'fim de semana';
  const linhaC = x => '<div class="ln"><span>' + esc(tituloCurto(x.e)) + '</span><b>' + diaSemana(x.dia) + ' ' + Number(x.dia.slice(8, 10)) + '</b></div>';
  const capa = '<div class="p cartaz"><div class="rot"><span><b>Arte em SP</b></span><span>' + esc(conta) + '</span></div>' +
    '<div class="mega" style="margin-top:24px" data-max="520" data-linhas="1" data-alt="500">' + periodoG + '</div>' +
    '<div class="mega" data-max="300" data-linhas="1" data-alt="300">' + mesG + '</div><div style="flex:1"></div>' +
    sel.itens.slice(0, 4).map(linhaC).join('') + '<div class="rot" style="margin-top:22px"><span>Vernissages SP</span><span>arraste</span></div></div>';
  const pecas = comObra.map((x, i) => C.pecaMostra(x.o, C.dadosMostra(x.e, x.v, base), { hoje, pag: (i + 2) + '/' + total,
    sit: x.tipo === 'abre' ? 'abre ' + diaSemana(x.dia).toLowerCase() + (x.hora ? ', ' + x.hora : '') : 'último dia ' + diaSemana(x.dia).toLowerCase() }));
  const li = x => '<div class="li"><b>' + diaSemana(x.dia) + ' ' + Number(x.dia.slice(8, 10)) + '</b><span>' + esc(tituloCurto(x.e)) + '<small>' + esc(x.v.name.replace(/ [—–] /g, ', ')) + ' · ' + esc(x.v.b) + '</small></span></div>';
  const n = sel.itens.length, z = n > 9 ? .7 : n > 7 ? .82 : 1;
  const lista = C.abre(p0, 'tinta lst') + C.rot('Salva esse', '', total + '/' + total) +
    '<div style="zoom:' + z + '">' + (abre.length ? '<div class="sec">Abre</div>' + abre.map(li).join('') : '') +
    (fecha.length ? '<div class="sec">Últimos dias</div>' + fecha.map(li).join('') : '') + '</div>' +
    '<div class="pe">Manda para quem vai com você. Mapa e agenda completa em vernissagessp.com.br</div></div>';
  return C.render([capa, ...pecas, lista], { css: CSS_AGENDA });
}

function legenda(sel) {
  // Instagram recusa legenda acima de 2200 caracteres: compacta por níveis até caber em LIMITE
  const LIMITE = 2000;
  const abre = sel.itens.filter(x => x.tipo === 'abre'), fecha = sel.itens.filter(x => x.tipo === 'fecha');
  const niveis = [
    x => '• ' + diaSemana(x.dia) + ' ' + curto(x.dia) + ' — ' + tituloCurto(x.e) + (autoria(x.e) ? ', ' + autoria(x.e) : '') +
         ' · ' + x.v.name + (x.v.ig ? ' @' + x.v.ig : '') + ', ' + x.v.b,
    x => '• ' + diaSemana(x.dia) + ' ' + curto(x.dia) + ' — ' + tituloCurto(x.e) + (autoria(x.e) ? ', ' + autoria(x.e) : '') + ' · ' + x.v.name + (x.v.ig ? ' @' + x.v.ig : ''),
    x => '• ' + curto(x.dia) + ' ' + tituloCurto(x.e) + ' · ' + x.v.name + (x.v.ig ? ' @' + x.v.ig : '')
  ];
  let s;
  for (const l of niveis) {
    s = 'Arte em SP de ' + curto(sel.de) + ' a ' + curto(sel.domingo) + '.\n\n';
    if (abre.length) s += 'ABRE\n' + abre.map(l).join('\n') + '\n\n';
    if (fecha.length) s += 'ÚLTIMOS DIAS\n' + fecha.map(l).join('\n') + '\n\n';
    s += 'Salva e manda pra quem vai com você. Mapa, horários e o resto da agenda no link da bio.\n';
    if (s.length <= LIMITE) break;
  }
  const collab = [...new Set(sel.itens.filter(x => x.v.ig).map(x => '@' + x.v.ig))];
  return { texto: s, collab };
}

/* ---------- render (compartilhado com reel.js) ---------- */

async function renderizar(html, saida, nome, vw, vh) {
  const tmp = path.join(RAIZ, '.' + nome + '-tmp.html');
  fs.writeFileSync(tmp, html, 'utf8');
  const puppeteer = require(path.join(RAIZ, '.render', 'node_modules', 'puppeteer-core'));
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--allow-file-access-from-files', '--force-device-scale-factor=1'],
    defaultViewport: { width: vw || W, height: vh || H, deviceScaleFactor: 1 }
  });
  const arquivos = [];
  try {
    const page = await browser.newPage();
    page.on('pageerror', x => console.log('PAGEERROR: ' + x.message));
    await page.goto('file:///' + tmp.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 90000 });
    await page.evaluate(() => document.fonts.ready);
    // lista final: encolhe até caber acima do rodapé (marca/paginação ficam em bottom:60px)
    const sobra = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('.s.l').forEach(s => {
        const l = s.querySelector('.lista'); let z = 1;
        const limite = s.getBoundingClientRect().top + s.offsetHeight - 120;
        while (l.getBoundingClientRect().bottom > limite && z > 0.55) { z -= 0.02; [...l.children].forEach(c => { c.style.zoom = z; }); }
        out.push(Math.round(z * 100));
      });
      return out;
    });
    if (sobra.length) console.log('lista final: escala ' + sobra.join('%, ') + '%');
    await new Promise(r => setTimeout(r, 800));
    fs.mkdirSync(saida, { recursive: true });
    const els = await page.$$('.s');
    for (let i = 0; i < els.length; i++) {
      const p = path.join(saida, nome + '-' + String(i + 1).padStart(2, '0') + '.png');
      await els[i].screenshot({ path: p });
      arquivos.push(p);
    }
  } finally {
    await browser.close();
    fs.unlinkSync(tmp);
  }
  return arquivos;
}

async function principal() {
  const argv = process.argv.slice(2);
  const flag = (n, p) => { const a = argv.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : p; };
  const hoje = flag('date', new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));
  const cfg = argv.some(x => x.startsWith('--config=')) && fs.existsSync(path.resolve(flag('config')))
    ? JSON.parse(fs.readFileSync(path.resolve(flag('config')), 'utf8')) : {};
  cfg.nome = cfg.nome || 'agenda';

  const sel = await escolher(carregarDados(), hoje, cfg);
  const abre = sel.itens.filter(x => x.tipo === 'abre'), fecha = sel.itens.filter(x => x.tipo === 'fecha');
  console.log('janela ' + sel.de + ' → ' + sel.domingo + ' (fecha até ' + sel.fechaAte + '): ' +
              abre.length + ' abrem, ' + fecha.length + ' fecham, ' + sel.itens.filter(x => x.rel).length + ' com obra');
  sel.itens.forEach(x => console.log('  ' + x.tipo.padEnd(5) + ' ' + x.dia + '  ' + tituloCurto(x.e) + ' — ' + x.v.name + (x.rel ? '' : '  (sem imagem)')));
  if (!sel.itens.length) throw new Error('Nada abre nem fecha nessa janela.');
  if (argv.includes('--seco')) return;

  const saida = path.resolve(RAIZ, flag('out', '.'));
  /* com menos de 2 obras não é agenda, é post de uma mostra: o dia-auto cai no próximo formato */
  if (sel.itens.filter(x => x.rel).length < 2) throw new Error('agenda precisa de pelo menos 2 mostras com obra.');
  fs.mkdirSync(saida, { recursive: true });
  const arqs = (await montar(sel, cfg, hoje)).map((buf, i) => { const p = path.join(saida, cfg.nome + '-' + String(i + 1).padStart(2, '0') + '.png'); fs.writeFileSync(p, buf); return p; });
  arqs.forEach(a => console.log('OK ' + a));
  const leg = legenda(sel);
  fs.writeFileSync(path.join(saida, cfg.nome + '-LEGENDA.md'),
    semTravessao(leg.texto) + '\n---\nConvidar como Collab (o post aparece no perfil delas também):\n' + leg.collab.join(' ') + '\n');
  console.log('\n' + arqs.length + ' slides · legenda e lista de Collab em ' + cfg.nome + '-LEGENDA.md');
}

module.exports = { escolher, janela, horaAbertura, renderizar, ACENTO, diaSemana, curto };

if (require.main === module) {
  principal().catch(e => { console.error('\nABORTADO — ' + e.message + '\n'); process.exit(1); });
}
