/* horarios.js — quando cada casa abre. Lido pelo site (window) e pelos robôs (require).
   h      dias e horas: "ter-sex 10-19; sab 11-17". "sab ?" = a casa não informa: o site diz "confirme", nunca chuta.
   fecha  recesso e dias fechados, com as duas pontas: "2026-12-23>2027-01-04" ou "2026-12-25"
   Só entra o que está escrito pela própria casa (site oficial, ou o guia impresso do Sesc). Conferido em 23/12/2026;
   Museu Lasar Segall e Memorial da Resistência vieram do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL). */
(function (raiz) {
const FIM = ['2026-12-24>2026-12-25', '2026-12-31>2027-01-01'];
const PINA = { h: 'qua-seg 10-18' };
const FDAG = { h: 'ter-sex 10-19; sab 10-18' }, AD = { h: 'seg-sex 10-19; sab 11-16' };
const HORARIOS = {
  'Galeria Luisa Strina': { h: 'seg-sex 10-19; sab 10-17', fecha: ['2026-12-23>2027-01-04'] },
  'Galatea': { h: 'ter-qui 10-19; sex 10-18; sab 11-17' },
  'Casa Triângulo': { h: 'ter-sex 10-19; sab 10-17', fecha: ['2026-12-20>2027-01-06'] },
  'Galeria Dezoito': { h: 'ter-sex 10-19; sab 10-18' },
  'Simões de Assis': { h: 'seg-sex 10-19; sab 10-15' },
  'Gomide&Co': { h: 'seg-sex 10-19; sab 11-17' },
  'Luciana Brito Galeria': { h: 'seg 10-18; ter-sex 10-19; sab 11-17' },
  'Galeria Leme': { h: 'seg-sex 9-18; sab ?', fecha: ['2026-12-22>2027-01-10'] },
  'Central Galeria': { h: 'seg-sex 10-19; sab 11-17', fecha: ['2026-12-21>2027-01-10'] },
  'Mazzucchelli Cardoso': { h: 'seg-sex 10-19; sab ?' },
  'Museu Judaico de São Paulo': { h: 'ter-dom 10-18', fecha: ['2026-12-24>2027-01-01'] },
  'Galeria Jacques Ardies': { h: 'ter-sex 10-17:30; sab 10-16' },
  'Mendes Wood DM': { h: 'ter-sex 11-19; sab 10-17' },
  'Mendes Wood DM — Casa Iramaia': { h: 'seg-sex 11-19; sab 10-17' },
  'Galeria Nara Roesler': { h: 'seg-sex 10-19; sab 11-15' },
  'MAM São Paulo': { h: 'ter-dom 10-18', fecha: ['2026-12-24>2026-12-25', '2026-12-31>2027-01-01'] },
  'Galeria Marília Razuk': { h: 'seg-sex 10:30-19; sab 11-16', fecha: ['2026-12-19>2027-01-13'] },
  'Galeria Aura': { h: 'seg-sex 10-19; sab 11-17' },
  'Galeria Lume': { h: 'seg-sex 10-19; sab 11-15' },
  'Itaú Cultural': { h: 'ter-sab 11-20; dom 11-19', fecha: [...FIM, '2026-12-28'] },
  'A Gentil Carioca SP': { h: 'seg-sex 10-19; sab 11-17' },
  'Galeria Luis Maluf': { h: 'seg-sex 10-19; sab 11-16' },
  'Yehudi Hollander-Pappi': { h: 'ter-sex 11-19; sab 11-17' },
  'MASP': { h: 'ter 10-20; qua-qui 10-18; sex 10-21; sab-dom 10-18', fecha: FIM },
  'Instituto Tomie Ohtake': { h: 'ter-dom 11-19', fecha: ['2026-12-24>2026-12-28', '2026-12-31>2027-01-01'] },
  'Casa-ateliê Tomie Ohtake': { h: 'qui-dom 10-17', fecha: ['2026-12-24>2027-01-01'] },
  'Museu Afro Brasil Emanoel Araujo': { h: '', fecha: FIM },
  'Galeria Contempo': { h: 'seg-sex 10-19; sab 10-16' },
  'Casa do Povo': { h: 'ter-sab 10-19' },
  'Casa de Cultura do Parque': { h: 'qua-dom 11-18', fecha: ['2026-12-21>2027-01-05'] },
  'Centro Cultural FIESP': { h: 'ter-dom 10-20' },
  'Galeria Frente': { h: 'seg-sex 9-18:30; sab 10-14' },
  'Museu da Imigração': { h: 'ter-sab 9-18; dom 10-18', fecha: ['2026-12-24>2026-12-25', '2026-12-31>2027-01-01'] },
  'Fundação Maria Luisa e Oscar Americano': { h: 'ter-dom 10-17:30' },
  'Museu de Arte Sacra de São Paulo': { h: 'ter-dom 9-17', fecha: ['2026-12-24>2026-12-25', '2026-12-31>2027-01-03'] },
  'MAB FAAP': { h: 'ter-dom 10-18', fecha: ['2026-12-21>2027-01-04'] },
  'Casa das Rosas': { h: 'ter-dom 10-17' },
  'Vila Itororó': { h: 'ter-dom 10-19' },
  'Galeria Carbono': { h: 'seg-sex 10-18; sab 11-15' },
  'Museu da Língua Portuguesa': { h: 'ter-dom 9-18', fecha: ['2026-12-24>2026-12-25', '2026-12-31>2027-01-01'] },
  'Auroras': { h: 'sab 11-17' },
  'Pinacoteca de São Paulo': PINA, 'Estação Pinacoteca': PINA, 'Pinacoteca Contemporânea': PINA,
  'MIS — Museu da Imagem e do Som': { h: 'ter-sex 10-19; sab 10-20; dom 10-18', fecha: FIM },
  'Paço das Artes': { h: 'ter-sab 11-19; dom 12-18', fecha: FIM },
  'Memorial da Resistência': { h: 'qua-seg 10-18', fecha: FIM },
  'Museu Lasar Segall': { h: 'qua-seg 11-19' },
  'Casa Museu Ema Klabin': { h: '', fecha: FIM },
  'IMS Paulista': { h: 'ter-dom 10-20', fecha: ['2026-12-24>2026-12-25', '2026-12-31>2027-01-01'] },
  'DAN Galeria': { h: 'seg-sex 10-19; sab 10-13' },
  'CCBB São Paulo': { h: 'qua-seg 9-20' },
  'Galeria Tato': { h: 'qua-sab 13-18' },
  'Galeria Vermelho': { h: '', fecha: ['2026-12-19>2027-01-10'] },
  'Gravura Brasileira': { h: '', fecha: ['2026-12-21>2027-01-12'] },
  "Fortes D'Aloia & Gabriel — Galeria": FDAG, "Fortes D'Aloia & Gabriel — Galpão": FDAG,
  'Almeida & Dale': AD, 'Almeida & Dale | Millan': AD,
  'MITS Galeria': { h: 'seg-sex 10-19; sab 11-18' },
  'Galeria Pilar': { h: 'ter-sex 11-18' },
  'Galeria Estação': { h: 'seg-sex 11-19; sab 11-15' },
  'MuBE': { h: 'ter-dom 11-17', fecha: ['2026-12-24>2026-12-25', '2026-12-31>2027-01-01', '2026-12-28'] },
  'Sesc 24 de Maio': { h: 'ter-sab 9-21; dom 9-18' },
  'Sesc Avenida Paulista': { h: 'ter-sex 10-21:30; sab-dom 10-18:30' },
  'Sesc Belenzinho': { h: 'ter-sab 9-21; dom 9-18' },
  'Sesc Bom Retiro': { h: 'ter-sex 9-20; sab 10-20; dom 10-18' },
  'Sesc Consolação': { h: 'ter-sex 10-21:30; sab-dom 10-18' },
  'Sesc Ipiranga': { h: 'ter-sex 7-21:30; sab 10-20; dom 10-18:30' },
  'Sesc Itaquera': { h: 'qua-dom 9-17' },
  'Sesc Parque Dom Pedro II': { h: 'ter-sab 9-20; dom 9-18' },
  'Sesc Pinheiros': { h: 'ter-sex 10-22; sab 10-21; dom 10-18:30' },
  'Sesc Pompeia': { h: 'ter-sab 10-21:30; dom 10-18:30' },
  'Sesc Santana': { h: 'ter-sex 9-21; sab-dom 10-18' },
  'Sesc Vila Mariana': { h: 'ter-sex 10-21:30; sab 10-20; dom 10-18' }
};
/* feriado: a casa que não disse nada fica como "confirme" */
const FERIADOS = new Set(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-01-25', '2027-02-08', '2027-02-09', '2027-02-10', '2027-03-26', '2027-04-21', '2027-05-01', '2027-05-27', '2027-07-09', '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-24', '2027-12-25', '2027-12-31']);
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const hm = t => { const [h, m] = t.split(':'); return +h * 60 + (+m || 0); };
const txt = m => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');
const soma = (iso, n) => new Date(Date.parse(iso + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
/* devolve { de, ate } em minutos, null se fecha nesse dia, undefined se a casa não informa */
function doDia(h, dia) {
  if (!h) return undefined;
  for (const p of h.split(';')) {
    const [d, hora] = p.trim().split(/\s+/), [a, b] = d.split('-').map(x => DIAS.indexOf(x)), f = b === undefined ? a : b;
    if (a <= f ? dia >= a && dia <= f : dia >= a || dia <= f) { if (hora === '?') return undefined; const [x, y] = hora.split('-'); return { de: hm(x), ate: hm(y) }; }
  }
  return null;
}
/* min = minutos desde a meia-noite em São Paulo; sem min, responde pelo dia inteiro */
function estadoCasa(nome, iso, min) {
  const c = HORARIOS[nome]; if (!c) return { s: 'semInfo' };
  for (const r of c.fecha || []) {
    const [a, b = a] = r.split('>');
    if (iso >= a && iso <= b) return { s: a === b || Date.parse(b) - Date.parse(a) < 5 * 864e5 ? 'fechado' : 'recesso', volta: soma(b, 1) };
  }
  if (FERIADOS.has(iso)) return { s: 'feriado' };
  const d = doDia(c.h, new Date(iso + 'T12:00Z').getUTCDay());
  if (d === undefined) return { s: 'semInfo' };
  if (d === null) return { s: 'fechado' };
  const r = { de: txt(d.de), ate: txt(d.ate) };
  if (min === undefined || min === null) return { s: 'aberto', ...r };
  return { s: min < d.de ? 'abre' : min < d.ate ? 'aberto' : 'fechou', ...r };
}
/* por extenso: "terça a sexta, 10h às 19h; sábado, 10h às 17h" */
const LONGO = { dom: 'domingo', seg: 'segunda', ter: 'terça', qua: 'quarta', qui: 'quinta', sex: 'sexta', sab: 'sábado' };
function horarioTxt(nome) {
  const c = HORARIOS[nome]; if (!c || !c.h) return '';
  return c.h.split(';').map(p => { const [d, h] = p.trim().split(/\s+/); if (h === '?') return LONGO[d] + ', confirme com a casa'; const [a, b] = h.split('-'); return d.split('-').map(x => LONGO[x]).join(' a ') + ', ' + txt(hm(a)) + ' às ' + txt(hm(b)); }).join('; ');
}
if (typeof module !== 'undefined' && module.exports) module.exports = { HORARIOS, estadoCasa, doDia, horarioTxt };
else { raiz.HORARIOS = HORARIOS; raiz.estadoCasa = estadoCasa; raiz.horarioTxt = horarioTxt; }
})(typeof window !== 'undefined' ? window : globalThis);
