/* Lista de artistas que cada galeria publica no próprio site (só os nomes). Sem IA.
   Roda dentro do build, mas só relê os sites a cada 30 dias. Respeita robots.txt e não troca uma lista boa
   por uma que veio pela metade. `node artistas-casas.js --ja` força a leitura. */
const fs = require('fs'), path = require('path');
const ARQ = path.join(__dirname, 'artistas-casas.json');
const UA = { 'user-agent': 'vernissages-sp/1.0 (+https://vernissagessp.com.br/robo.html)' };
/* endereço da lista quando não é /artistas ou /artists; e casas em que a lista não serve
   (Frente e DAN misturam quem representam com quem revendem; Baró não tem lista única) */
const ONDE = { 'Galatea': 'https://galatea.art/artists/?language=pt', 'Galleria Continua': 'https://www.galleriacontinua.com/artists' };
const FORA = ['Galeria Frente', 'DAN Galeria', 'Baró Galeria', 'Danielian São Paulo', 'Martins&Montero'];
/* lista de acervo e lista de representados na mesma página: vale só o que vem antes deste nome */
const proib=(rb,p)=>{const g=[];let c=null,ua=false;for(const l of rb.split(/\r?\n/)){const m=/^\s*(user-agent|disallow|allow)\s*:\s*(.*?)\s*(#.*)?$/i.exec(l);if(!m)continue;const k=m[1].toLowerCase();if(k==='user-agent'){if(!ua){c={n:[],r:[]};g.push(c)}c.n.push(m[2].toLowerCase());ua=true}else{ua=false;if(c&&m[2])c.r.push([k==='allow',m[2]])}}
const G=g.filter(x=>x.n.some(n=>n!=='*'&&'vernissages-sp'.includes(n)));const use=G.length?G:g.filter(x=>x.n.includes('*'));let best=[true,''];for(const x of use)for(const [ok,q] of x.r){const re=new RegExp('^'+q.replace(/[.+?^{}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\$$/,'§').replace(/\$/g,'\\$').replace('§','$'));if(re.test(p)&&(q.length>best[1].length||q.length===best[1].length&&ok))best=[ok,q]}return !best[0]};
const pega = async u => { const r = await fetch(u, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(14000) }); return [r.status, await r.text(), r.url]; };
const ent = t => t.replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&(rsquo|lsquo|#39|apos);/g, '’')
  .replace(/&([a-z])(acute|grave|circ|tilde|cedil|uml|ring|caron);/gi, (m, a, b) => (a + { acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', cedil: '\u0327', uml: '\u0308', ring: '\u030a', caron: '\u030c' }[b.toLowerCase()]).normalize('NFC'));
const chave = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const LIG = /^(de|da|do|das|dos|e|di|del|van|von|aka|y)$/;
const caixa = t => t.split(' ').map((p, i) => i && LIG.test(p) ? p : p.replace(/(^|[-.])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())).join(' ');

/* o nome só vale se bater com o endereço da página do artista: descarta menu, legenda de foto e nome cortado */
function nomes(h, base) {
  const o = new Map();
  for (const m of h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').matchAll(/<a\b([^>]*)href=["']([^"'#]+)["']([^>]*)>([\s\S]*?)<\/a>/gi)) {
    let u; try { u = new URL(ent(m[2]), base); } catch (e) { continue; }
    if (u.host.replace('www.', '') !== new URL(base).host.replace('www.', '')) continue;
    let p; try { p = decodeURIComponent(u.pathname).replace(/\/$/, ''); } catch (e) { continue; }
    const k = /\/(?:artist|artists|artista|artistas)\/([^\/]+)$/i.exec(p); if (!k || /^(page|category|categories|represent|all|todos|artist|list|thumb)/i.test(k[1])) continue;
    const fim = chave(k[1].replace(/^\d+-/, '')), l = ent(m[4].replace(/<[^>]+>/g, '\n')).split('\n').map(x => x.replace(/\s*\|\s*Estate$/i, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const alt = [...(m[1] + m[3] + m[4]).matchAll(/(?:alt|title|aria-label)=["']([^"']+)/gi)].map(x => ent(x[1]).trim());
    const cand = [l[0], l.slice(0, 2).join(' '), l.slice(0, 3).join(' '), l[1], ...alt].filter(Boolean);
    const bate = c => { const a = chave(c); return a.length > 1 && (a === fim || (a.length > 5 && fim.startsWith(a) && /\d*$/.test(fim) && fim.length - a.length < 4)); };
    /* endereço que não traz o nome (número, apelido): vale o texto do link, se tiver cara de nome */
    const pareceNome = x => x && x.length < 46 && x.split(' ').length < 7 && /^[\p{L}\d .,'’&\/[\]()-]+$/u.test(x) && !/^(en|pt|es|ver|leia|saiba|mais|sobre|menu|artist|artista|todos|all|home|feiras|exposi|publica|contato|notícia|view|read|list|thumb|represent|acervo)/i.test(x);
    const n = cand.find(bate); if (n) o.set(fim, n); else if (!o.get(fim)) o.set(fim, pareceNome(l[0]) ? l[0] : null);
  }
  const v = [...o.values()], ok = v.filter(Boolean), minus = ok.filter(x => x === x.toLowerCase()).length > ok.length / 2;
  return { total: v.length, n: [...new Set(ok.map(x => minus ? caixa(x) : x))].sort((a, b) => a.localeCompare(b, 'pt')) };
}
async function le(v) {
  const b = new URL(v.site).origin; let rb = '';
  try { const r = await pega(b + '/robots.txt'); if (r[0] === 200) rb = r[1]; } catch (e) {}
  let best = { total: 0, n: [] }, u = '';
  for (const c of [ONDE[v.name], b + '/artistas', b + '/artistas/', b + '/artists/', b + '/pt/artistas/'].filter(Boolean)) {
    if (proib(rb, new URL(c).pathname)) continue;
    try { const [s, h, f] = await pega(c); if (s !== 200) continue; const n = nomes(h, f); if (n.n.length > best.n.length) { best = n; u = f; } if (best.n.length > 5) break; } catch (e) {}
  }
  return { u, ...best };
}
module.exports = { nomes, caixa, le, proib };
if (require.main === module) (async () => {
  let velho = {}; try { velho = JSON.parse(fs.readFileSync(ARQ, 'utf8')); } catch (e) {}
  const hoje = new Date().toISOString().slice(0, 10);
  if (!process.argv.includes('--ja') && velho.em && (Date.parse(hoje) - Date.parse(velho.em)) / 864e5 < 30) return console.log('artistas das casas: lista de ' + velho.em + ', ainda vale');
  global.window = global.window || {}; require('./dados.js');
  const V = window.DATA.venues.filter(v => v.tipo === 'galeria' && v.site && !FORA.includes(v.name)), q = [...V], casas = { ...(velho.casas || {}) };
  await Promise.all(Array.from({ length: 10 }, async () => { let v; while ((v = q.shift())) try {
    const r = await le(v), antes = ((casas[v.name] || {}).n || []).length;
    if (r.n.length < 5 || r.n.length < r.total * .96) { if (r.total) console.log('fora:', v.name, r.n.length + '/' + r.total); continue; }
    if (r.n.length < antes * .7) { console.log('encolheu demais, fica a anterior:', v.name, antes, '->', r.n.length); continue; }
    casas[v.name] = { u: r.u, n: r.n };
  } catch (e) { console.log('não leu:', v.name, e.name); } }));
  fs.writeFileSync(ARQ, JSON.stringify({ em: hoje, casas }, null, 1) + '\n');
  console.log('artistas das casas:', Object.keys(casas).length, 'galerias,', Object.values(casas).reduce((s, c) => s + c.n.length, 0), 'nomes');
})();
