#!/usr/bin/env node
/* cinco.js — "Cinco para ver" no feed: a mesma seleção do site (escolhas.js), na casca do social.
   Capa de cor, um slide por mostra com a frase, e a lista para salvar. Sem IA: a frase já está escrita.
   Foto que já saiu no feed não volta (exigirObra): a mostra entra com cartão de cor.
   Uso: node cinco.js --date=AAAA-MM-DD --out=SOCIAL/MM/DD */
'use strict';
const fs = require('fs'), path = require('path');
const base = require('./rima.js'), C = require('./casca.js');
const { escolhasDe } = require('./escolhas.js'), { horarioTxt } = require('./horarios.js');
const flag = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.split('=').slice(1).join('=') : d; };
const NUM = { 4: 'Quatro', 5: 'Cinco' };
const CSS = `
.p.cp{padding:64px 64px 50px}
.cp .area{margin:0 0 34px;justify-content:flex-start;align-items:flex-end}
.cp .area img{align-self:flex-end}
.cp .por{flex:none;font-weight:600;font-size:50px;line-height:1.1;letter-spacing:-.025em;text-wrap:pretty}
.cp .por.so{font-family:'Barlow Condensed';font-weight:800;font-size:122px;line-height:.94;letter-spacing:0;text-transform:uppercase}
.cp .base{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:30px;border-top:4px solid;margin-top:28px;padding-top:18px}
.cp .base .tit{font-size:54px}.cp .base .quem{font-size:26px;margin-top:8px}.cp .base .dt{font-size:62px;text-align:right}
.lst .li{padding:20px 0 18px}.lst .li span{font-size:42px}.lst .li small{font-size:27px;line-height:1.25;margin-top:7px}
.lst .pe{margin-top:auto;padding-top:18px;font-weight:700;font-size:27px;line-height:1.2}
.p.tinta{--ac:#FF3B14 !important}`;
(async () => {
  const dia = flag('date', new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10)), out = path.resolve(__dirname, flag('out', `SOCIAL/${dia.slice(5, 7)}/${dia.slice(8)}`));
  const D = base.carregarDados(), V = {}; D.venues.forEach(v => V[v.name] = v);
  const sel = escolhasDe(dia, D.expos).map(x => ({ ...x, e: D.expos[x.k], v: V[x.v] })).filter(x => x.e.img);
  if (sel.length < 4) { console.error('ABORTADO — menos de 4 mostras na seleção'); process.exit(1); }
  for (const x of sel) {
    let rel = null; try { rel = base.exigirObra(x.e, { recusarVista: false }); } catch (e) { console.log('sem foto nova: ' + x.t); }
    x.o = await C.prepararObra(path.resolve(__dirname, rel || x.e.img)); x.foto = !!rel;
    if (rel) console.log('PICK ' + base.chave(x.e));
  }
  if (sel.filter(x => x.foto).length < 3) { console.error('ABORTADO — menos de 3 fotos novas'); process.exit(1); }
  sel.sort((a, b) => b.foto - a.foto);
  const total = sel.length + 2, capa = C.pecaCor(sel.find(x => x.o.pal.cor !== false).o || sel[0].o, { casa: 'Seleção da semana', dt: 'Arte em SP', titulo: (NUM[sel.length] || sel.length) + ' para ver' });
  const pecas = sel.map((x, i) => {
    const m = C.dadosMostra(x.e, x.v, base), dt = x.e.fim ? 'até ' + C.dataCurta(x.e.fim, dia) : '';
    return `<div class="p cp" style="${C.cores(x.o)}">${x.foto ? `<div class="area" data-r="${x.o.w / x.o.h}" data-fixo><img src="${C.url(x.o.arq)}"></div>` : '<div style="flex:1"></div>'}
      <div class="por${x.foto ? '' : ' so'}">${C.esc(x.por)}</div>
      <div class="base"><div><div class="tit">${C.esc(m.titulo)}</div><div class="quem">${m.quem && m.quem.length < 60 ? C.esc(m.quem) + '<br>' : ''}${C.esc(m.casa)} · ${C.esc(m.bairro)}</div></div><div class="dt">${C.esc(dt)}</div></div>
      <div class="cred">${C.esc(x.foto ? m.cred || '' : '')}</div></div>`;
  });
  const lista = C.abre(sel[0].o, 'tinta lst') + C.rot('Salva esse', '', total + '/' + total) + '<div style="margin-top:26px">' + sel.map(x => {
    const h = horarioTxt(x.v.name).replace(/(\w+)a feira/g, '$1');
    return `<div class="li" style="grid-template-columns:1fr"><span>${C.esc(base.tituloCurto(x.e))}<small>${C.esc(x.v.name.replace(/ [—–] /g, ', '))} · ${C.esc(String(x.v.addr).replace(' ~', ''))}, ${C.esc(x.v.b)}</small>${h ? `<small>${C.esc(h)}</small>` : ''}</span></div>`; }).join('') +
    '</div><div class="pe">Em feriado, confirme antes de sair. Mapa e agenda completa em vernissagessp.com.br</div></div>';
  const png = await C.render([capa, ...pecas, lista], { css: CSS });
  fs.mkdirSync(out, { recursive: true });
  png.forEach((b, i) => fs.writeFileSync(path.join(out, `cinco-${String(i + 1).padStart(2, '0')}.png`), b));
  const leg = `${NUM[sel.length] || sel.length} mostras para ver em São Paulo esta semana.\n\n` + sel.map(x => { const a = base.autoria(x.e); return `${base.tituloCurto(x.e)}${a && a.length < 60 && !base.tituloCurto(x.e).includes(a) ? ', ' + a : ''} · ${x.v.name.replace(/ [—–] /g, ', ')}${x.v.ig ? ' @' + x.v.ig : ''}\n${x.por}${x.e.fim ? ' Até ' + C.dataCurta(x.e.fim, dia) + '.' : ''}`; }).join('\n\n') +
    '\n\nQual você já viu? Salva e manda pra quem vai com você. Endereços e horários no link da bio.\n';
  if (leg.length > 2000) throw new Error('legenda com ' + leg.length + ' caracteres');
  fs.writeFileSync(path.join(out, 'cinco-LEGENDA.md'), leg);
  console.log(`cinco: ${png.length} slides, legenda com ${leg.length} caracteres`);
})().catch(e => { console.error(e.message); process.exit(1); });
