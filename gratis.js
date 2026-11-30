#!/usr/bin/env node
/* ============================================================
   gratis.js — "Museu de graça": o dia livre de cada museu pago, num carrossel para salvar e mandar (30/11/2026)

   Sem IA. Os dias vêm de REGRAS, cada uma conferida na página da casa na data de `conferido`. Regra com mais de
   45 dias aborta: confira de novo antes de publicar. A lista "sempre de graça" sai da base (ing.g) e só entra casa
   com mostra em cartaz na data.

   Uso: node gratis.js --date=AAAA-MM-DD [--out=pasta] [--fila --quando=12:00]
   ============================================================ */
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./casca.js'), base = require('./rima.js');
const { lint } = require('./copy.js');
const argv = process.argv.slice(2);
const flag = (n, d) => { const a = argv.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : d; };
const hoje = flag('date');
if (!hoje) { console.error('falta --date'); process.exit(1); }

const REGRAS = [
  { dia: 'Ter', casa: 'MASP', quando: 'das 10h às 20h, entrada até 19h', fonte: 'masp.org.br/visite', conferido: '2026-11-30' },
  { dia: 'Qua', casa: 'Museu Afro Brasil', quando: 'o dia todo', fonte: 'museuafrobrasil.org.br', conferido: '2026-11-30' },
  { dia: 'Sex', casa: 'MASP', quando: 'das 18h às 21h', fonte: 'masp.org.br/visite', conferido: '2026-11-30' },
  { dia: 'Sáb', casa: 'Museu Judaico', quando: 'das 10h às 18h, entrada até 17h30', fonte: 'museujudaicosp.org.br', conferido: '2026-11-30' },
  { dia: 'Sáb', casa: 'Casa-ateliê Tomie Ohtake', quando: 'só no terceiro sábado do mês, com ingresso na plataforma', fonte: 'institutotomieohtake.org.br', conferido: '2026-11-30' },
];

(async () => {
  const velha = REGRAS.find(r => (Date.parse(hoje) - Date.parse(r.conferido)) / 864e5 > 45);
  if (velha) throw new Error('regra vencida, confira a página: ' + velha.casa + ' (' + velha.fonte + ')');
  const d = base.carregarDados(), V = {}; d.venues.forEach(v => V[v.name] = v);
  const viva = e => e.ini && e.ini <= hoje && (!e.fim || e.fim >= hoje);
  /* capa: uma obra inédita no feed, de museu da lista */
  const cand = d.expos.filter(e => /^(MASP|Museu Judaico|Museu Afro|Casa-ateliê)/.test(e.v) && viva(e)).map(e => { try { return { e, rel: base.exigirObra(e, { recusarVista: true }) }; } catch (x) { return null; } }).filter(Boolean);
  const pos = flag('obra') ? cand.find(x => x.e.t.includes(flag('obra'))) : cand[0];
  if (!pos) throw new Error('sem obra inédita para a capa');
  console.log('PICK ' + pos.e.t + '|' + pos.e.v);
  const o = await C.prepararObra(path.join(__dirname, pos.rel));
  const livres = d.venues.filter(v => v.ing && v.ing.g && v.tipo === 'institucional').map(v => ({ v, e: d.expos.find(e => e.v === v.name && viva(e) && !e.cartaz) })).filter(x => x.e).slice(0, 8);
  const li = (a, b, c) => `<div class="li"><b>${C.esc(a)}</b><span>${C.esc(b)}<small>${C.esc(c)}</small></span></div>`;
  const m = C.dadosMostra(pos.e, V[pos.e.v], base);
  const capa = C.abre(o) + C.rot('De graça', 'São Paulo', '1/3') +
    `<div class="area" data-r="${o.w / o.h}"><img src="${C.url(o.arq)}"><div class="lado"></div></div>` +
    '<div class="tit" data-max="112" data-linhas="3">Museu de graça, dia por dia</div>' +
    '<div class="qd"><div class="dt" style="font-size:52px">Salva para a semana</div><div class="sit">arraste</div></div>' +
    `<div class="cred">${C.esc((pos.e.cred || m.titulo + ', ' + m.casa).replace(/\. Acervo.*$/, '. Acervo ' + m.casa))}</div></div>`;
  const dias = C.abre(o, 'tinta') + C.rot('Dias livres', 'museus pagos', '2/3') + '<div style="flex:1"></div>' +
    '<div class="tit" data-max="100" data-linhas="2" style="margin-bottom:28px">Vá no dia certo</div>' + REGRAS.map(r => li(r.dia, r.casa, r.quando)).join('') +
    '<div class="cred" style="white-space:normal">Conferido na página de cada museu em 30 de novembro. Alguns pedem reserva online.</div></div>';
  const sempre = C.abre(o) + C.rot('Todo dia', 'sem ingresso', '3/3') + '<div style="flex:1"></div>' +
    '<div class="tit" data-max="100" data-linhas="2" style="margin-bottom:24px">Sempre de graça</div>' + livres.map(x => `<div style="border-top:2px solid;padding:13px 0"><div style="font-weight:700;font-size:31px;letter-spacing:-.02em;line-height:1.1">${C.esc(x.v.name.replace(/ [—–] /g, ', '))}</div><div style="font-weight:500;font-size:23px;color:#6f6a60;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${C.esc(base.tituloCurto(x.e))}</div></div>`).join('') +
    '<div class="cred">Galeria também não cobra entrada. Mapa em vernissagessp.com.br</div></div>';
  const bufs = await C.render([capa, dias, sempre]);

  const legenda = `MASP na terça, Museu Judaico no sábado: o dia de graça de quatro museus pagos de São Paulo.

${REGRAS.map(r => r.dia + ', ' + r.casa + ': ' + r.quando + '.').join('\n')}

Alguns pedem reserva online mesmo no dia livre, então confira antes de sair. O último slide tem as casas que não cobram nunca, com o que está em cartaz.

Imagem: ${m.titulo}${m.quem ? ', ' + m.quem : ''}, ${m.casa}. ${pos.e.cred || ''}

Manda para quem sempre diz que museu é caro.

#museudegraca #masp #museusp #arteemsp #saopaulo`;
  const ruim = lint(legenda, { tipo: 'legenda' }).filter(v => v.grave);
  if (ruim.length) throw new Error('legenda: ' + ruim.map(v => v.regra + ' ' + v.trecho).join('; '));
  if (argv.includes('--fila')) {
    const sharp = require(path.join(process.env.RENDER_DIR || path.join(__dirname, '.render'), 'node_modules', 'sharp'));
    const id = hoje + '_gratis', dir = path.join(__dirname, 'fila', 'vernissagessp', id);
    fs.mkdirSync(dir, { recursive: true });
    const imagens = [];
    for (const [i, b] of bufs.entries()) { imagens.push(`0${i + 1}.jpg`); await sharp(b).flatten().jpeg({ quality: 93 }).toFile(path.join(dir, `0${i + 1}.jpg`)); }
    fs.writeFileSync(path.join(dir, 'post.json'), JSON.stringify({ conta: 'vernissagessp', id, status: 'aprovado', tipo: 'carrossel', quando: `${hoje}T${flag('quando', '12:00')}:00-03:00`, imagens, legenda, collab: [], collabExtra: [] }, null, 2) + '\n');
    base.marcarFoto(pos.rel, hoje);
    console.log('na fila: ' + id);
  }
  const out = path.resolve(__dirname, flag('out', 'SOCIAL/_previa')); fs.mkdirSync(out, { recursive: true });
  bufs.forEach((b, i) => fs.writeFileSync(path.join(out, `gratis-0${i + 1}.png`), b));
  console.log(bufs.length + ' slides');
})().catch(e => { console.error('ABORTADO: ' + e.message); process.exit(1); });
