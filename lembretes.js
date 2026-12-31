/* Lembretes com data marcada e vigia de domínio. Sem IA: roda todo dia no GitHub Actions e abre uma issue
   atribuída ao dono do repositório (o GitHub avisa). Cada aviso sai uma vez só: se já existe issue com o
   mesmo título, aberta ou fechada, não repete. Se o cron falhar no dia, sai no dia seguinte.
   Testar sem abrir nada: node lembretes.js --seco --hoje=2027-01-20 */
const fs = require('fs'), path = require('path');
const SECO = process.argv.includes('--seco');
const HOJE = (process.argv.find(a => a.startsWith('--hoje=')) || '').slice(7) || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const REPO = process.env.GITHUB_REPOSITORY || 'lucasnegrelli/vernissages-sp', DONO = REPO.split('/')[0];
const RDAP = { com: 'https://rdap.verisign.com/com/v1/domain/', br: 'https://rdap.registro.br/domain/' };

/* { livre, status[], vence }; qualquer resposta estranha vira erro, nunca "livre" */
async function dominio(d) {
  const r = await fetch(RDAP[d.split('.').pop()] + d, { signal: AbortSignal.timeout(20000) });
  if (r.status === 404) return { livre: true, status: [], vence: '' };
  if (!r.ok) throw new Error(`${d}: HTTP ${r.status}`);
  const j = await r.json(), v = (j.events || []).find(e => e.eventAction === 'expiration');
  return { livre: false, status: j.status || [], vence: v ? v.eventDate.slice(0, 10) : '' };
}
const resumo = s => s.livre ? 'sem registro (livre)' : `registrado, vence em ${s.vence || '?'}, situação: ${s.status.join(', ') || '?'}`;

/* o que merece aviso no dia a dia */
function avisoDominio(d, s) {
  if (d === 'vernissages.com') {
    if (s.livre) return { titulo: 'vernissages.com está LIVRE para registrar', texto: 'O registro oficial não mostra mais dono. Registrar o quanto antes.' };
    const fase = s.status.find(x => /redemption|pending delete/i.test(x));
    if (fase) return { titulo: `vernissages.com não foi renovado (${fase})`, texto: `Situação: ${resumo(s)}. Pode ficar livre nas próximas semanas.` };
  }
  return null;
}
/* lembrete semanal: a data mais recente, contando de 7 em 7 dias desde o primeiro. Vai no título, então sai um por semana */
function semana(inicio, hoje) {
  const d = 864e5, a = Date.parse(inicio), n = Math.floor((Date.parse(hoje) - a) / d / 7);
  return new Date(a + n * 7 * d).toISOString().slice(0, 10).split('-').reverse().join('/');
}
async function gh(rota, corpo) {
  const r = await fetch(`https://api.github.com/repos/${REPO}${rota}`, { method: corpo ? 'POST' : 'GET', headers: { authorization: `Bearer ${process.env.GH_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'vernissages-sp' }, body: corpo && JSON.stringify(corpo) });
  if (!r.ok) throw new Error(`GitHub ${rota}: HTTP ${r.status}`);
  return r.json();
}
async function main() {
  const avisos = [], erros = [];
  for (const l of JSON.parse(fs.readFileSync(path.join(__dirname, 'lembretes.json'), 'utf8'))) {
    if (l.dia > HOJE) continue;
    let texto = l.texto, titulo = l.titulo;
    if (l.semanal) titulo += ` (${semana(l.dia, HOJE)})`;
    if (l.dominio) { try { texto += `\n\nAgora: ${l.dominio} está ${resumo(await dominio(l.dominio))}.`; } catch (e) { texto += '\n\nNão consegui consultar o domínio hoje.'; } }
    avisos.push({ titulo, texto });
  }
  for (const d of ['vernissages.com']) {
    try { const s = await dominio(d); console.log(d, resumo(s)); const a = avisoDominio(d, s); if (a) avisos.push(a); } catch (e) { erros.push(e.message); }
  }
  if (SECO) { console.log(HOJE, JSON.stringify(avisos, null, 1)); }
  else if (avisos.length) {
    const ja = new Set();
    for (let p = 1; p < 20; p++) { const x = await gh(`/issues?state=all&per_page=100&page=${p}`); x.forEach(i => ja.add(i.title)); if (x.length < 100) break; }
    for (const a of avisos) if (!ja.has(a.titulo)) { const i = await gh('/issues', { title: a.titulo, body: a.texto, assignees: [DONO] }); console.log('aviso aberto', i.number, a.titulo); }
  }
  if (erros.length) { console.error(erros.join('\n')); process.exitCode = 1; }
}
module.exports = { avisoDominio, semana };
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
