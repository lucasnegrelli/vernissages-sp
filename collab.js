/* ============================================================
   collab.js — quem pode ser convidado como Collab (07/12/2026)

   POR QUE EXISTE
   Os 2 posts de maior alcance (272 e 230, contra ~20 do resto) foram Collabs
   aceitos por casas pequenas (@vazio_criativo_, @choquecultural). Na semana de
   01 a 06/12 convidamos Mendes Wood, Tomie Ohtake, Galleria Continua e MASP:
   ninguém aceitou e o alcance ficou entre 6 e 18. Casa grande não aceita Collab
   de perfil com 133 seguidores. Decisão do Lucas (07/12): todo post de feed
   nasce de Collab com casa pequena ou artista, com direct antes.

   REGRA
   - Convidar só quem NÃO está em GRANDES.
   - Casa "institucional" da base conta como grande, salvo as da lista PEQUENAS.
   - Artista (perfil pessoal) sempre pode.
   ============================================================ */
'use strict';

const GRANDES = new Set([
  // museus e institutos
  'masp', 'pinasp', 'institutotomieohtake', 'itaucultural', 'ccbbsp', 'imoreirasalles',
  'mamsaopaulo', 'museuafrobrasil', 'mis_sp', 'farolsantander', 'sescsp', 'museujudaicosp',
  'macusp', 'japanhousesp', 'bienalsaopaulo', 'fiesp', 'centroculturalfiesp', 'ims',
  'museudacasabrasileira', 'museulasarsegall', 'caixaculturalsp', 'ccsp', 'centroculturalsp',
  // galerias grandes
  'mendeswooddm', 'galleriacontinua', 'fortesdaloiagabriel', 'galerialuisastrina',
  'galerianararoesler', 'almeidaedale', 'galeriavermelho', 'agentilcarioca',
  'galeriaraquelarnaud', 'lucianabritogaleria', 'galatea.art_', 'galeriamillan',
  'bergamingomide', 'dangaleria', 'galeriafilomenasoares', 'simoesdeassis',
  'zippergaleria', 'luis_maluf',   // 123 mil e 77 mil seguidores, verificadas (conferido 07/12)
]);

// institucionais que são pequenas o bastante para aceitar
const PEQUENAS = new Set(['casadeculturadoparque', 'galpaodalapa', 'vazio_criativo_', 'choquecultural']);

const limpar = h => String(h || '').trim().replace(/^@/, '').toLowerCase();

function ehGrande(handle) {
  const h = limpar(handle);
  if (!h) return true;
  if (PEQUENAS.has(h)) return false;
  if (GRANDES.has(h)) return true;
  try {
    const d = require('./rima.js').carregarDados();
    const v = d.venues.find(x => limpar(x.ig) === h);
    if (v && v.tipo === 'institucional') return true;
  } catch (e) { /* sem base: decide só pela lista */ }
  return false;
}

/* devolve só quem pode ser convidado, sem @ */
const pequenos = lista => [...new Set((lista || []).map(limpar).filter(h => h && !ehGrande(h)))];

module.exports = { GRANDES, PEQUENAS, ehGrande, pequenos };

if (require.main === module) {
  const hs = process.argv.slice(2);
  for (const h of hs) console.log(`@${limpar(h)}: ${ehGrande(h) ? 'grande (não convidar)' : 'pode'}`);
}
