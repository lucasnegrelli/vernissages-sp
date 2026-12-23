#!/usr/bin/env node
/* saude.js — um aviso só para todos os robôs. Sem IA e sem e-mail por falha.
   Quase todo workflow tem continue-on-error (para não encher a caixa de entrada), então a rodada aparece verde
   mesmo quebrada. Aqui a gente olha o JOB, que guarda a falha de verdade, e mantém UMA issue (label "saude").
   Uso: GH_TOKEN=... GITHUB_REPOSITORY=dono/repo node saude.js [--dry] */
const REPO = process.env.GITHUB_REPOSITORY || 'lucasnegrelli/vernissages-sp', DRY = process.argv.includes('--dry');
const api = async (c, o = {}) => {
  const r = await fetch('https://api.github.com/repos/' + REPO + c, { ...o, signal: AbortSignal.timeout(20000), headers: { accept: 'application/vnd.github+json', 'user-agent': 'vernissages-sp', authorization: 'Bearer ' + process.env.GH_TOKEN } });
  if (!r.ok) throw new Error(c + ' HTTP ' + r.status); return r.json();
};
const dia = t => new Date(Date.parse(t) - 3 * 36e5).toISOString().slice(0, 10).split('-').reverse().slice(0, 2).join('/');
/* runs do mais novo para o mais velho, cada um com .falhas (passos que quebraram) */
function resumo(nome, runs) {
  if (!runs.length) return null;
  const ult = runs[0]; if (!ult.falhas.length) return null;
  let n = 0; while (n < runs.length && runs[n].falhas.length) n++;
  return { nome, passo: ult.falhas.join(', '), seguidas: n, todas: n === runs.length, quando: dia(ult.created_at), url: ult.html_url };
}
async function main() {
  const { workflows } = await api('/actions/workflows?per_page=100');
  const ruins = [], cegos = [];
  await Promise.all(workflows.filter(w => w.state === 'active' && w.path.startsWith('.github/')).map(async w => {
    try {
      const { workflow_runs } = await api(`/actions/workflows/${w.id}/runs?per_page=4&status=completed`);
      for (const r of workflow_runs) {
        const { jobs } = await api(`/actions/runs/${r.id}/jobs`);
        r.falhas = jobs.filter(j => j.conclusion === 'failure' || j.conclusion === 'timed_out').map(j => (j.steps.find(s => s.conclusion === 'failure') || j).name);
      }
      const x = resumo(w.name, workflow_runs); if (x) ruins.push(x);
    } catch (e) { cegos.push(w.name + ': ' + e.message); }
  }));
  ruins.sort((a, b) => b.seguidas - a.seguidas || a.nome.localeCompare(b.nome));
  const titulo = ruins.length ? `Robôs: ${ruins.length} com problema` : 'Robôs: tudo certo';
  const fila = require('./escolhas.js').fimDaFila(), falta = Math.round((Date.parse(fila) - Date.now()) / 864e5);
  const corpo = (falta < 10 ? `- **Cinco para ver**: a seleção escrita ${falta < 0 ? 'acabou' : 'acaba'} em ${dia(fila + 'T12:00Z')}. É só pedir mais semanas no \`escolhas.js\`.\n` : '') + (ruins.length ? ruins.map(r => `- **[${r.nome}](${r.url})** parou em "${r.passo}" (${r.todas && r.seguidas > 1 ? 'as últimas ' + r.seguidas + ' rodadas' : r.seguidas > 1 ? r.seguidas + ' rodadas seguidas' : 'última rodada'}, ${r.quando})`).join('\n') : 'A última rodada de cada robô terminou bem.') +
    (cegos.length ? '\n\nNão consegui conferir:\n' + cegos.map(c => '- ' + c).join('\n') : '') + `\n\nConferido em ${dia(new Date().toISOString())}. Esta lista se atualiza sozinha todo dia.`;
  console.log(titulo + '\n\n' + corpo); if (DRY) return;
  const [i] = (await api('/issues?labels=saude&state=all&per_page=5')).filter(x => !x.pull_request);
  await api(i ? '/issues/' + i.number : '/issues', { method: i ? 'PATCH' : 'POST', body: JSON.stringify({ title: titulo, body: corpo, ...(i ? { state: 'open' } : { labels: ['saude'] }) }) });
}
module.exports = { resumo };
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
