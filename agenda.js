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

/* ---------- desenho: imagem de borda a borda (cheio.js, 29/12/2026) ---------- */
/* coletiva com lista grande de nomes: a lista não cabe em peça nem em legenda */
const poucos = e => { const a = autoria(e) || ''; return a.split(/,| e /).filter(s => s.trim()).length > 3 ? 'coletiva' : a; };
/* título que não cabe na faixa perde o subtítulo depois dos dois pontos */
const cabe = (e, n) => { const t = tituloCurto(e); return t.length > n && t.includes(':') ? t.split(':')[0] : t; };
async function montar(sel, cfg, hoje) {
  const C = require('./casca.js'), Z = require('./cheio.js');
  const comObra = sel.itens.filter(x => x.rel).slice(0, cfg.max || 9);
  comObra.forEach(x => console.log('PICK ' + chave(x.e)));   // memoria: foto nunca repete
  for (const x of comObra) x.o = await C.prepararObra(path.resolve(RAIZ, x.rel));
  /* a capa é a obra que melhor enche o quadro; ela não volta em outro slide */
  const nota = x => Z.perda(x.o.w, x.o.h, 1080, 990) + (Math.min(x.o.w, x.o.h) < 1000 ? .3 : 0);
  const capa = [...comObra].sort((a, b) => nota(a) - nota(b))[0];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const d1 = Number(sel.de.slice(8, 10)), d2 = Number(sel.domingo.slice(8, 10)), m1 = MESES[+sel.de.slice(5, 7) - 1], m2 = MESES[+sel.domingo.slice(5, 7) - 1];
  const quando = m1 === m2 ? (d1 === d2 ? d1 : d1 + ' a ' + d2) + ' de ' + m2 : d1 + ' de ' + m1 + ' a ' + d2 + ' de ' + m2;
  const dia = x => (x.tipo === 'abre' ? 'Abre ' : 'Fecha ') + diaSemana(x.dia).toLowerCase() + ' ' + Number(x.dia.slice(8, 10));
  const nome = x => tituloCurto(x.e) + (poucos(x.e) && !tituloCurto(x.e).includes(poucos(x.e)) ? ', ' + poucos(x.e) : '');
  const casa = x => x.v.name.replace(/ [—–] /g, ', ');
  const c = C.dadosMostra(capa.e, capa.v, base);
  const pecas = [await Z.capa(capa.o.arq, quando, 'O que abre e o que fecha em São Paulo. Na foto: ' + c.titulo + ', ' + casa(capa) + '.')];
  for (const x of comObra) {
    if (x === capa || pecas.length > 8) continue;   // a API aceita 10 slides
    if (Z.larga(x.o.w, x.o.h) && pecas.length < 8) pecas.push(...await Z.dupla(x.o.arq, cabe(x.e, 42), poucos(x.e) || casa(x), dia(x), casa(x) + ', ' + x.v.b));
    else pecas.push(await Z.peca(x.o.arq, cabe(x.e, 32), casa(x) + ', ' + x.v.b, dia(x), x.hora || ''));
  }
  pecas.push(Z.lista('Salva esse', sel.itens.slice(0, 13).map(x => [diaSemana(x.dia).toLowerCase() + ' ' + Number(x.dia.slice(8, 10)), nome(x), (x.tipo === 'abre' ? 'Abre' : 'Último dia') + '. ' + casa(x) + ', ' + x.v.b]), 'Mapa e horários em vernissagessp.com.br'));
  return C.render(pecas, { css: Z.CSS });
}

function legenda(sel) {
  // Instagram recusa legenda acima de 2200 caracteres: compacta por níveis até caber em LIMITE
  const LIMITE = 2000;
  const abre = sel.itens.filter(x => x.tipo === 'abre'), fecha = sel.itens.filter(x => x.tipo === 'fecha');
  const niveis = [
    x => '• ' + diaSemana(x.dia) + ' ' + curto(x.dia) + ', ' + tituloCurto(x.e) + (poucos(x.e) ? ', ' + poucos(x.e) : '') +
         ' · ' + x.v.name + (x.v.ig ? ' @' + x.v.ig : '') + ', ' + x.v.b,
    x => '• ' + diaSemana(x.dia) + ' ' + curto(x.dia) + ', ' + tituloCurto(x.e) + (poucos(x.e) ? ', ' + poucos(x.e) : '') + ' · ' + x.v.name + (x.v.ig ? ' @' + x.v.ig : ''),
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
