/* ============================================================
   A OBRA / ENCERRA / ESTREIA — formatos de imagem do Vernissages SP
   ============================================================

   O que é.

   Uma obra em cartaz, inteira, na casca do site (casca.js): logo com a textura
   da obra, casa e bairro, a obra, título, datas. Nada por cima da imagem.

   Três modos, mesmo desenho (`cfg.modo`):
   - `obra`    — a imagem mais forte em cartaz. Ordena por qualidade de imagem.
   - `encerra` — última semana. Filtra por `fechaEm` e ordena pela mais urgente.
                 O slide 2 lidera com "última semana · fecha DD.MM" e, quando
                 falta pouco, a contagem em dias por baixo.
   - `estreia` — o que abre nos próximos dias. Ordena pela abertura mais próxima.
                 O slide 2 lidera com "estreia · abre DD.MM".

   Por que existe.

   Os formatos de lista (salão, rolê, deriva) fazem a obra de miniatura e o
   texto de protagonista, e o feed vira cinza sobre preto. O Contemporary Art
   Daily provou o contrário há quinze anos: uma reprodução, tela cheia, três
   linhas. Selecionar já é opinar. Este formato é isso, e monta sozinho.

   As travas:

   1. NÃO SAI SEM A OBRA. Sem imagem em disco, sem crédito, ou marcada
      `vista: true` (parede, não trabalho) — aborta. Mesma régua da rima.
   2. IMAGEM CURTA NÃO ENTRA. Abaixo de 1400 px de largura a tela cheia
      revela o pixel. O piso da régua do OPERACAO.md é 1600; aqui 1400 é o
      mínimo absoluto, e o score prefere as grandes.
   3. FLYER NÃO É OBRA. `cartaz: true` no dados.js exclui na hora.
   4. PROPORÇÃO LONGE DEMAIS DO ALVO NÃO ENTRA. O slide cheio usa
      object-fit:cover centrado — numa imagem muito mais larga (ou mais alta)
      que o quadro 4:5, isso corta mais da metade do lado maior, sempre pelo
      meio, sem saber onde está o motivo. 09/10/2026: "O homem nu" (Efrain
      Almeida, 2360×1328) cortou a ave bem na cabeça. Acima de 1.6× de
      desvio da proporção do quadro, fora.

   Uso:
     node obra.js --config=SOCIAL/09/03/obra.json --out=SOCIAL/09/03 --date=2026-09-03
     node obra.js --seco                (mostra a escolha, não renderiza)
   ============================================================ */

'use strict';

const fs = require('fs');
const path = require('path');
const base = require('./rima.js');
const { carregarDados, exigirObra, medir, RAIZ, tituloCurto, autoria, PALETAS,
        passaFiltro, descreverFiltro } = base;

const W = 1080, H = 1350;
const MIN_LARGURA = 1400;
/* Foto de Instagram vem com 1080 px de largura. Num quadro de 1080x1350 isso e
   resolucao nativa quando a foto ja cobre o quadro (>= 1080 x 1350, o 4:5 da
   rede): nada e ampliado, entao o argumento do piso de 1400 nao se aplica. */
const COBRE_QUADRO = d => d.w >= 1080 && d.h >= 1350;
const ALVO_PROP = W / H;
/* Acima disso, o object-fit:cover do slide cheio corta mais da metade do
   lado maior pra encaixar no quadro 4:5 — e o corte e sempre centrado, entao
   qualquer motivo fora do meio (uma ave no canto esquerdo de uma foto bem
   larga, por exemplo) sai cortado ao meio ou desaparece. 09/10/2026: "O
   homem nu" (Efrain Almeida, 2360x1328) cortou a ave exatamente na cabeca —
   a proporcao da imagem (1.78) contra o alvo (0.8) so deixava 45% da largura
   visivel. Mesma logica do MIN_LARGURA: melhor nao usar a imagem do que usar
   ela mutilada. */
const LIMITE_PROP = 1.6;
/* 13/10/2026: imagem em paisagem passa da régua SE o dados.js trouxer `foco` (0 a 100,
   posição horizontal do recorte 4:5: 0 = borda esquerda, 50 = centro, 100 = direita),
   escolhido por quem olhou a obra. Sem `foco`, a trava de 09/10 continua valendo.
   Teto de 2.6× pra não virar tira. */
const LIMITE_COM_FOCO = 2.6;

const _dias = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 864e5);

/* ---------- escolha ---------- */

async function escolher(DATA, hoje, cfg) {
  const V = {}; DATA.venues.forEach(v => V[v.name] = v);
  const fora = new Set([].concat(cfg.fora || [], cfg.evitar || []));
  const modo = cfg.modo || 'obra';

  let filtro = Object.assign({ vista: false }, cfg.filtro);
  if (modo === 'encerra' && filtro.fechaEm == null) filtro.fechaEm = 14;
  if (cfg.filtro || modo !== 'obra') console.log('  modo ' + modo +
    (Object.keys(filtro).length > 1 ? ' · recorte ' + descreverFiltro(filtro) : ''));

  /* Uma casa não sai mais de duas vezes na mesma semana, mesmo que tenha as
     melhores imagens — senão o feed vira a agenda de uma galeria só. */
  const casaCheia = new Set();
  for (const k of (cfg.evitarCasa || [])) {
    if ((cfg.evitarCasa || []).filter(c => c === k).length >= 2) casaCheia.add(k);
  }

  const vivas = (DATA.expos || []).filter(e => {
    if (!V[e.v] || e.cartaz || fora.has(e.t + '|' + e.v) || casaCheia.has(e.v)) return false;
    if (modo === 'estreia') {
      if (!e.ini || e.ini <= hoje) return false;
      if (_dias(hoje, e.ini) > (cfg.abreEm || 10)) return false;
      return passaFiltro(e, V[e.v], hoje, filtro);
    }
    if (!e.ini || e.ini > hoje || (e.fim && e.fim < hoje)) return false;
    return passaFiltro(e, V[e.v], hoje, filtro);
  });

  const cand = [];
  for (const e of vivas) {
    let rel;
    try { rel = exigirObra(e, { recusarVista: true }); }
    catch { continue; }
    let dim;
    try { dim = await medir(rel); } catch { continue; }
    if (!dim.w || (dim.w < MIN_LARGURA && !COBRE_QUADRO(dim))) continue;
    const prop = dim.w / dim.h;
    const desvio = Math.max(prop / ALVO_PROP, ALVO_PROP / prop);
    const temFoco = typeof e.foco === 'number' && e.foco >= 0 && e.foco <= 100;
    if (desvio > (temFoco ? LIMITE_COM_FOCO : LIMITE_PROP)) continue;

    const v = V[e.v];
    const kb = fs.statSync(path.resolve(RAIZ, rel)).size / 1024;
    let nota = 0;
    nota += Math.min(6, dim.w / 500);
    nota += Math.min(4, kb / 250);
    if (v.tipo === 'galeria') nota += 3;
    if ((e.a || '').split(',').length === 1 && e.a) nota += 3;
    if (e.d && e.d.length > 30) nota += 2;
    if (e.ini && _dias(e.ini, hoje) <= 30) nota += 2;
    /* casa que já saiu esta semana perde pontos, e mais a cada repetição —
       não some, mas cede a vez enquanto houver outra opção decente. */
    nota -= 6 * (cfg.evitarCasa || []).filter(c => c === v.name).length;

    cand.push({ e, v, rel, dim, nota, kb, modo });
  }

  if (modo === 'encerra')       cand.sort((a, b) => a.e.fim.localeCompare(b.e.fim) || b.nota - a.nota);
  else if (modo === 'estreia')  cand.sort((a, b) => a.e.ini.localeCompare(b.e.ini) || b.nota - a.nota);
  else                          cand.sort((a, b) => b.nota - a.nota);
  return cand;
}

/* ---------- execução ---------- */

async function principal() {
  const argv = process.argv.slice(2);
  const seco = argv.includes('--seco');
  const flag = (n, p) => { const a = argv.filter(x => x.startsWith('--' + n + '=')) [0]; return a ? a.split('=').slice(1).join('=') : p; };
  const hoje = flag('date', new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));

  let cfg;
  if (seco && !argv.some(x => x.startsWith('--config='))) {
    cfg = { paleta: 'escuro', textura: 0.05, nome: 'obra' };
  } else {
    cfg = JSON.parse(fs.readFileSync(path.resolve(flag('config')), 'utf8'));
  }
  const paletaNome = cfg.paleta;
  cfg.paleta = PALETAS[cfg.paleta] || PALETAS.temporada || PALETAS.escuro;

  const DATA = carregarDados();
  const cand = await escolher(DATA, hoje, cfg);

  console.log(cand.length + ' obra(s) elegível(is) em cartaz em ' + hoje +
    (cfg.filtro ? ' no recorte' : ''));
  if (!cand.length) throw new Error('Nenhuma obra passa a régua (imagem em disco, ≥' +
    MIN_LARGURA + ' px, proporção até ' + LIMITE_PROP + '× do quadro 4:5, crédito, não vista de sala, ' +
    'não cartaz). Amplie o filtro ou espelhe imagem.');

  const o = cand[0];
  console.log('PICK ' + o.e.t + '|' + o.e.v);
  console.log('\n  escolhida: ' + tituloCurto(o.e) + (autoria(o.e) ? ' — ' + autoria(o.e) : '') +
    '  ·  ' + o.v.name + '\n  ' + Math.round(o.dim.w) + '×' + Math.round(o.dim.h) + ' px · ' +
    Math.round(o.kb) + ' KB · nota ' + o.nota.toFixed(1));
  if (cand[1]) console.log('  vice: ' + tituloCurto(cand[1].e) + ' — ' + cand[1].v.name +
    ' (nota ' + cand[1].nota.toFixed(1) + ')');
  console.log('  paleta ' + paletaNome + ' · nota de etiqueta: ' +
    (cfg.nota ? 'do config' : (o.e.d ? 'campo d' : 'nenhuma')));

  if (seco) { console.log('\n--seco: nada foi renderizado.'); return; }

  /* casca única (30/11/2026): uma peça só, com a obra inteira e o topo do site. Antes eram dois slides com a
     mesma imagem, o que a regra do Lucas (14/11) já proibia em carrossel. */
  const saida = path.resolve(RAIZ, flag('out', '.'));
  fs.mkdirSync(saida, { recursive: true });
  const C = require('./casca.js');
  const img = await C.prepararObra(path.resolve(RAIZ, o.rel));
  /* grade em xadrez (09/12/2026): na vez da cor, a capa é o campo chapado e a obra vem no slide 2 */
  const dm = C.dadosMostra(o.e, o.v, base), vez = C.capaDaVez(flag('pub', hoje));
  const bufs = await C.render(vez === 'cor' ? [C.pecaCor(img, dm, { hoje }), C.pecaMostra(img, dm, { hoje })] : [C.pecaMostra(img, dm, { hoje })]);
  bufs.forEach((buf, i) => {
    const p = path.join(saida, (cfg.nome || 'obra') + '-' + String(i + 1).padStart(2, '0') + '.png');
    fs.writeFileSync(p, buf);
    console.log('OK ' + p);
  });
  console.log('\n' + bufs.length + ' peça · ' + tituloCurto(o.e) + ', ' + o.v.name);
}

if (require.main === module) {
  principal().catch(e => { console.error('\nABORTADO — ' + e.message + '\n'); process.exit(1); });
}
