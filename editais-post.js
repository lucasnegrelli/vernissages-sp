#!/usr/bin/env node
/* ============================================================
   editais-post.js — carrossel de editais para o Instagram (v3, 11/11/2026)

   v1 (09/11): lista com título cru em inglês. v2: carrossel com número gigante. v3 (hoje): o Lucas
   disse que não gosta de número em copy nem de "big number", e que o perfil é imagem e arte. Então:
     capa     uma obra em cartaz (da base, com crédito) + "CHAMADAS ABERTAS". Nenhum número.
     chamada  a imagem da PRÓPRIA página da chamada (og:image), título em português, para quem
              serve, a leitura em uma frase, a ficha (prazo, onde, idioma, custo).
     fim      quem cobra taxa fica à parte, e o link.

   CUIDADO COM O DADO. O radar lê prazo de texto solto e erra (caso real, 11/11: a Dasartes dizia
   "inscrições até 5 de novembro" e o radar marcava 16/11, que era o INÍCIO da residência). Por isso
   cada candidata é aberta na rede e só entra se a página confirma o prazo ao lado de uma palavra de
   prazo e não diz "encerrada" (edital-confere.js). Sem confirmada que sirva,
   o script NÃO gera nada (código 2) e o dia-auto cai no feed normal. Quem bloqueia o robô (ex.: Res
   Artis) fica de fora: o robô não se disfarça.

   A legenda passa pelo lint da voz (copy.js). Se violar, aborta.

   Uso: node editais-post.js [--date=AAAA-MM-DD] [--out=pasta] [--n=4] [--seco] [--previa]
     --seco    confere e imprime a legenda, sem renderizar
     --previa  aceita menos de 3 confirmadas e grava como editais-previa-NN.png (nunca vira post)
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('./copy.js');
const E = require('./edital-confere.js');

const RAIZ = __dirname;
const argv = process.argv.slice(2);
const flag = (n, d) => { const a = argv.find(x => x.startsWith(`--${n}=`)); return a ? a.split('=').slice(1).join('=') : d; };
const hoje = flag('date', new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));
const N = Math.max(3, Math.min(5, parseInt(flag('n', '4'), 10)));
const PREVIA = argv.includes('--previa');
const out = path.resolve(RAIZ, flag('out', path.join('SOCIAL', hoje.slice(5, 7), hoje.slice(8, 10))));
const REND = process.env.RENDER_DIR || path.join(RAIZ, '.render');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ler = f => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'radar', f), 'utf8')); } catch (e) { return null; } };
const lista = j => Array.isArray(j) ? j : (j && j.itens) || [];

/* ---------- 1. o pool: TODAS as fontes do radar, não só as 12 linhas do proximos.json ---------- */
const CAT = { residencia: 'Residência', premio: 'Prêmio', bolsa: 'Bolsa', fomento: 'Fomento', edital: 'Edital', chamada: 'Chamada' };
const ONDE = { sp: 'São Paulo', brasil: 'Brasil', exterior: 'Exterior' };
const pool = [], vistos = new Set();
for (const f of fs.existsSync(path.join(RAIZ, 'radar')) ? fs.readdirSync(path.join(RAIZ, 'radar')).filter(f => /^editais.*\.json$/.test(f)) : []) {
  for (const r of lista(ler(f))) {
    if (!r.link || !r.prazo || vistos.has(r.link)) continue; vistos.add(r.link);
    pool.push({ t: r.t, org: r.fonte || r.org || '', cat: CAT[r.cat] || 'Chamada', onde: ONDE[r.onde] || 'Brasil', prazo: r.prazo, link: r.link,
      custo: r.custo || '', taxaTxt: r.taxaTxt || '', cita: r.cita || [], d: r.resumo || '' });
  }
}
const _rs = ler('editais-resartis.json');
const foraTaxa = lista(_rs).filter(r => r.custo === 'taxa' && r.prazo && C.dias(hoje, r.prazo) >= 0).length;

/* ---------- 2. o fluxo, na casca do site (casca.js, 30/11/2026). Capa tipográfica: nenhuma foto do feed se repete. ---------- */
const K = require('./casca.js');
const CSS_ED = '.ed .area2{flex:none;height:430px;margin:22px 0 26px;overflow:hidden}.ed .area2 img{width:100%;height:100%;object-fit:cover;display:block}.ed .fr{display:grid;grid-template-columns:190px 1fr;gap:24px;border-top:2px solid currentColor;padding:13px 0;align-items:baseline}.ed .fr span{font-weight:800;font-size:20px;letter-spacing:.1em;text-transform:uppercase;color:var(--ac)}.ed .fr b{font-weight:700;font-size:29px;letter-spacing:-.02em;line-height:1.1}.ed .lei{flex:none;font-weight:500;font-size:34px;line-height:1.16;letter-spacing:-.015em;margin:18px 0 22px}';
const lugarDe = c => c.online ? 'Online' : c.cidade || c.pais || (c.onde === 'sp' ? 'São Paulo' : c.onde === 'brasil' ? 'Brasil' : 'Exterior');
async function montar(pick, imgs) {
  const total = pick.length + 2, um = pick.length === 1;
  const tex = Object.values(imgs)[0] ? await K.prepararObra(Object.values(imgs)[0].arquivo) : null;
  const capa = K.abre(tex, 'ed branco') + K.rot('Editais', C.porExtenso(hoje), '1/' + total) +
    '<div style="flex:1"></div><div class="mega" data-max="300" data-linhas="3" data-alt="640">' + (um ? 'Edital da semana' : 'Aberto para artista') + '</div><div style="margin-top:30px">' +
    pick.map(c => '<div class="li"><b>' + K.dataCurta(c.prazo) + '</b><span>' + esc(C.titulo(c)) + '<small>' + esc(lugarDe(c)) + '</small></span></div>').join('') +
    '</div><div class="qd"><div class="dt" style="font-size:44px">Prazo conferido na página</div><div class="sit">arraste</div></div></div>';
  /* capa com obra de borda a borda, de capas-editais.txt (já olhadas). Sem nenhuma livre, fica a capa de letra. */
  let capaObra = null;
  try {
    const R = require('./rima.js'), Z = require('./cheio.js'), D = R.carregarDados();
    for (const t of fs.readFileSync(path.join(RAIZ, 'capas-editais.txt'), 'utf8').split(/\r?\n/).filter(l => l && l[0] !== '#')) {
      const e = D.expos.find(x => x.t.startsWith(t) && x.ini <= hoje && (!x.fim || x.fim >= hoje)); if (!e) continue;
      let rel; try { rel = R.exigirObra(e, { recusarVista: true }); } catch (x) { continue; }
      const o = await K.prepararObra(path.join(RAIZ, rel));
      capaObra = await Z.capa(o.arq, um ? 'Edital da semana' : 'Aberto para artista', 'Prazo conferido em cada página. Obra: ' + R.tituloCurto(e) + ', ' + e.v.replace(/ [—–] /g, ', '));
      if (!PREVIA) R.marcarFoto(rel, hoje);
      console.log('  capa: ' + e.t); break;
    }
  } catch (x) { console.log('  capa com obra falhou: ' + x.message); }
  const itens = [];
  for (const [i, c] of pick.entries()) {
    const img = imgs[c.link], o = img ? await K.prepararObra(img.arquivo) : tex, tit = C.titulo(c);
    itens.push(K.abre(o, 'ed') + K.rot(C.prazoTxt(c), C.ROTULO_PERSONA[c.para], (i + 2) + '/' + total) +
      (img ? '<div class="area2"><img src="' + K.url(img.arquivo) + '"></div>' : '<div style="flex:1"></div>') +
      '<div class="tit" data-max="' + (img ? 84 : 150) + '" data-linhas="' + (img ? 3 : 4) + '">' + esc(tit) + '</div><div class="lei">' + esc(C.leitura(c, i)) + '</div>' +
      '<div style="margin-top:auto">' + C.ficha(c).map(([k, v]) => '<div class="fr"><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>').join('') + '</div>' +
      '<div class="cred">Fonte: ' + esc(c.fonte) + (img ? '. Imagem: página da chamada' : '') + '</div></div>');
  }
  const fim = K.abre(tex, 'ed tinta') + K.rot('A lista completa', '', total + '/' + total) + '<div style="flex:1"></div><div class="tit" data-max="230" data-linhas="4">' + (foraTaxa ? 'Quem cobra fica à parte' : 'Tem mais no site') + '</div>' +
    '<div class="quem">' + (foraTaxa ? 'Residência em que o artista paga a inscrição tem seção própria no site, com o valor lido da página.' : 'Prêmios, bolsas e residências, com o que fecha primeiro no topo.') + '</div>' +
    '<div class="qd"><div class="dt" style="font-size:44px;text-transform:none">vernissagessp.com.br/editais</div></div><div class="cred">Prorrogação é comum: confirme no regulamento.</div></div>';
  return K.render([capaObra || capa, ...itens, fim], { css: CSS_ED + require('./cheio.js').CSS });
}

(async () => {
  console.log(`EDITAIS ${hoje}${PREVIA ? ' (PRÉVIA)' : ''}: ${pool.length} no radar`);
  const cands = C.candidatos(pool, hoje);
  console.log(`  ${cands.length} dentro da janela de prazo, sem taxa conhecida e que parecem chamada`);

  /* etapa 2: conferir na rede. 40 candidatas (eram 14 e faltava confirmada), 4 por vez. */
  const topo = cands.slice(0, 40), conf = [];
  for (let i = 0; i < topo.length; i += 4) {
    const lote = await Promise.all(topo.slice(i, i + 4).map(async c => ({ c, r: await E.confirmar(c) })));
    lote.forEach(({ c, r }) => { console.log(`  ${r.ok ? 'confirmou' : 'FORA     '} ${c.prazo} ${c.t.slice(0, 48).padEnd(48)} ${r.motivo}${r.achou ? ' ["' + r.achou + '"]' : ''}`); if (r.ok) conf.push({ ...c, imagem: r.imagem, ...(r.idioma ? { idioma: r.idioma, tituloPT: c.idioma !== r.idioma } : {}) }); });
  }
  /* segunda sem falta (30/11/2026): com uma só confirmada sai "edital da semana". Sem nenhuma, não sai: prazo errado é pior que falha. */
  const fraca = conf.length === 1 && (conf[0].onde === 'exterior' || conf[0].dias < 3);   /* uma só, lá fora ou fechando já: não serve a ninguém */
  if (conf.length < 1 || (fraca && !PREVIA)) {
    console.log(`\nSem carrossel de editais: ${conf.length} com prazo confirmado na página.`);
    process.exit(2);
  }
  const pick = C.selecionar(conf, N);

  const sharp = require(path.join(REND, 'node_modules', 'sharp'));
  const tmpDir = path.join(RAIZ, '.editais-tmp'); fs.mkdirSync(tmpDir, { recursive: true });
  const imgs = {};
  for (const [i, c] of pick.entries()) if (c.imagem) { const r = await E.baixarImagem(c.imagem, path.join(tmpDir, `c${i + 1}.jpg`), sharp); if (r) imgs[c.link] = r; }
  console.log(`  imagens de chamada: ${Object.keys(imgs).length}/${pick.length}`);

  let legenda = C.legendaEditais({ pick, foraTaxa, capa: null });
  if (pick.length === 1) legenda = legenda.replace('As chamadas abaixo têm o prazo conferido na página de cada uma hoje.', 'O prazo foi conferido hoje na página da chamada.');
  const pecas = [C.gancho().sub, ...pick.flatMap((c, i) => [C.titulo(c), C.leitura(c, i)])].join('\n');
  const falhas = [...C.lint(legenda, { tipo: 'legenda' }).map(v => ({ ...v, onde: 'legenda' })), ...C.lint(pecas, { tipo: 'peca' }).map(v => ({ ...v, onde: 'peça' }))];
  falhas.forEach(v => console.log(`  ${v.grave ? 'ERRO ' : 'aviso'} ${v.onde} · ${v.regra}: "${v.trecho}" (${v.dica})`));
  if (falhas.some(v => v.grave)) { console.error('\nABORTADO: o texto viola a voz (ESTILO.md / docs/COPY.md).'); fs.rmSync(tmpDir, { recursive: true, force: true }); process.exit(1); }
  if (argv.includes('--seco')) { console.log('\n' + legenda); fs.rmSync(tmpDir, { recursive: true, force: true }); return; }

  fs.mkdirSync(out, { recursive: true });
  const pre = PREVIA ? 'editais-previa' : 'editais';
  (await montar(pick, imgs)).forEach((b, i) => { const f = path.join(out, `${pre}-${String(i + 1).padStart(2, '0')}.png`); fs.writeFileSync(f, b); console.log('OK ' + f); });
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.writeFileSync(path.join(out, `${pre}-LEGENDA.md`), legenda + '\n');
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
