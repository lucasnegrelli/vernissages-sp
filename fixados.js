#!/usr/bin/env node
/* fixados.js: as três peças fixas do topo do perfil, na casca do site (30/11/2026).
   Uso: node fixados.js [--out=pasta]   Sai: fixado-1..3.png. Não publica nada. */
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./casca.js'), base = require('./rima.js');
const arg = process.argv.find(a => a.startsWith('--out='));
const out = path.resolve(__dirname, arg ? arg.slice(6) : 'SOCIAL/_previa');
(async () => {
  const d = base.carregarDados();
  const img = async t => { const e = d.expos.find(x => x.t.startsWith(t)); if (!e) throw new Error('sem mostra ' + t); return C.prepararObra(path.join(__dirname, e.img)); };
  const a = await img('Atrás da superf'), b = await img('Pull/Pulso'), c = await img('Brasil das M');
  const pe = (t, s) => `<div class="qd"><div class="dt" style="font-size:52px">${t}</div><div class="sit">${s}</div></div></div>`;
  /* mapa: cada casa da base é um ponto na posição real */
  const vs = d.venues.filter(v => v.lat && v.lng && v.lat > -23.64 && v.lat < -23.5 && v.lng > -46.74 && v.lng < -46.6);
  const la = vs.map(v => v.lat), lo = vs.map(v => v.lng), W = 984, H = 620, m = 14, cos = Math.cos(23.56 * Math.PI / 180);
  const [x0, x1, y0, y1] = [Math.min(...lo), Math.max(...lo), Math.min(...la), Math.max(...la)];
  const k = Math.min((W - 2 * m) / ((x1 - x0) * cos), (H - 2 * m) / (y1 - y0)), dx = (W - (x1 - x0) * cos * k) / 2, dy = (H - (y1 - y0) * k) / 2;
  const pts = vs.map(v => `<circle cx="${(dx + (v.lng - x0) * cos * k).toFixed(1)}" cy="${(dy + (y1 - v.lat) * k).toFixed(1)}" r="9"/>`).join('');
  const pecas = [
    C.abre(a) + C.rot('Comece por aqui', 'São Paulo') + `<div class="area" data-r="${a.w / a.h}"><img src="${C.url(a.arq)}"></div><div class="tit" data-max="124" data-linhas="2">O guia de arte de São Paulo</div>` + pe("Toda semana" + C.SETA + "o que abre", "siga").replace(/<.div>$/, `<div class="cred">Obra: Paulo Monteiro, Atrás da superfície. Cortesia Mendes Wood DM</div></div>`),
    C.abre(b, 'tinta').replace('--ac:', '--x:') + C.rot('Mapa', 'São Paulo') + `<div style="flex:1;display:flex;align-items:center"><svg style="width:100%;height:auto" viewBox="0 0 984 620" fill="#C96F4A">${pts}</svg></div><div class="tit" data-max="126" data-linhas="2">A cidade inteira no mapa</div>` + pe('Galerias e museus', 'link na bio'),
    C.abre(c) + C.rot('Editais', 'Para artistas') + `<div style="flex:1;display:flex;flex-direction:column;justify-content:center">${['Editais de fomento', 'Chamadas de galerias e museus', 'Prêmios e bolsas', 'Residências', 'Com taxa, sempre à parte'].map(t => `<div style="border-top:4px solid currentColor;padding:22px 0;font-weight:800;font-size:54px;letter-spacing:-.04em;line-height:1">${t}</div>`).join('')}</div><div class="tit" data-max="132" data-linhas="2">O que está aberto para artista</div>` + pe('Atualizado todo dia', 'link na bio'),
  ];
  fs.mkdirSync(out, { recursive: true });
  (await C.render(pecas)).forEach((x, i) => fs.writeFileSync(path.join(out, `fixado-${i + 1}.png`), x));
  console.log(vs.length + ' casas no mapa · ok em ' + out);
})().catch(e => { console.error(e.message); process.exit(1); });
