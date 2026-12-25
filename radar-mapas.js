/* Editais das plataformas Mapas Culturais (software livre usado por prefeituras e estados; a rede da Funarte recusa robô e ficou de fora): a consulta
   /api/opportunity/find é pública. Só artes visuais e só inscrição aberta. Grava radar/editais-mapas.json.
   Rede que falha mantém o que já tinha. Uso: node radar-mapas.js */
const fs = require('fs'), path = require('path');
const ARQ = path.join(__dirname, 'radar', 'editais-mapas.json');
const UA = { 'user-agent': 'vernissages-sp/1.0 (+https://vernissagessp.com.br/robo.html)', accept: 'application/json' };
const REDES = [
  ['culturaz.santoandre.sp.gov.br', 'Santo André, SP', 'sp'],
  ['mapacultural.campinas.sp.gov.br', 'Campinas, SP', 'sp'],
  ['mapacultural.secult.ce.gov.br', 'Ceará', 'brasil'],
  ['www.mapacultural.pe.gov.br', 'Pernambuco', 'brasil'],
  ['mapa.cultura.es.gov.br', 'Espírito Santo', 'brasil'],
  ['mapacultural.pa.gov.br', 'Pará', 'brasil']
];
/* fala de artes visuais no título, na área ou no resumo */
const VISUAL = /artes?\s+visua|artista\s+visua|artes\s+pl[aá]sticas|sal[aã]o\s+(de|nacional|do)\s+(arte|abril|artes)|pintura|fotografia|escultura|gravura|grafite|exposi[cç][aã]o|exposi[cç][oõ]es|resid[eê]ncias?\s+art[ií]stica|galeria\s+de\s+arte|arte\s+contempor[aâ]nea/i;
/* papelada interna e o que não é chamada para artista */
const FORA = /presta[cç][aã]o\s+de\s+contas|cadastro|cadastramento|mapeamento|comit[eê]|eleitor|parecerista|consulta|anu[eê]ncia|credenciamento|educador|professor|fornecedor|audiovisual|cinema|cineclube|teatro|dan[cç]a|m[uú]sica|literatura|livro|mecenas|recurso|habilita[cç][aã]o|resultado|curso|oficina|orientador|em\s+constru[cç]/i;
const dia = d => String((d && d.date) || d || '').slice(0, 10);
const limpa = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
function serve(x, hoje) {
  const nome = limpa(x.name), ini = dia(x.registrationFrom), fim = dia(x.registrationTo), area = [].concat((x.terms || {}).area || []).join(' ');
  if (!nome || !fim || fim < hoje || (ini && ini > hoje)) return false;
  /* prazo de fantasia (2030, 2111): é cadastro permanente, não edital */
  if (Date.parse(fim) - Date.parse(hoje) > 300 * 864e5) return false;
  if (FORA.test(nome)) return false;
  return VISUAL.test(nome + ' ' + area) || VISUAL.test(limpa(x.shortDescription).slice(0, 260));
}
function item(x, [host, lugar, onde], hoje) {
  const t = limpa(x.name), r = limpa(x.shortDescription);
  return { t, fonte: lugar, link: `https://${host}/oportunidade/${x.id}/`, pub: dia(x.registrationFrom), prazo: dia(x.registrationTo), cat: /resid[eê]ncia/i.test(t) ? 'residencia' : /pr[eê]mio|concurso|sal[aã]o/i.test(t) ? 'premio' : 'chamada', onde, resumo: r.length > 300 ? r.slice(0, 300).replace(/\s+\S*$/, '') + '…' : r, visto: hoje, via: 'site' };
}
async function main() {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  let antes = []; try { antes = JSON.parse(fs.readFileSync(ARQ, 'utf8')).itens || []; } catch (_) {}
  const achados = await Promise.all(REDES.map(async rede => {
    const host = rede[0], base = `https://${host}/api/opportunity/find?@select=id,name,shortDescription,registrationFrom,registrationTo,terms&registrationTo=GTE(${hoje})&@limit=300`;
    for (const u of [base, base.replace(',terms', '')]) {
      try {
        const q = await fetch(u, { headers: UA, signal: AbortSignal.timeout(40000) }); if (!q.ok) throw new Error('HTTP ' + q.status);
        const l = await q.json(), bons = l.filter(x => serve(x, hoje)).map(x => item(x, rede, hoje));
        console.log(`${host}: ${l.length} abertas, ${bons.length} de artes visuais`); return bons;
      } catch (e) { if (u !== base) { console.log(`${host}: falhou (${e.message}), fica o que já tinha`); return antes.filter(x => x.link.includes('//' + host + '/') && x.prazo >= hoje); } }
    }
  }));
  const itens = achados.flat().sort((a, b) => a.prazo.localeCompare(b.prazo));
  fs.writeFileSync(ARQ, JSON.stringify({ gerado: hoje, itens }, null, 1) + '\n');
  console.log(itens.length + ' editais das plataformas públicas'); itens.forEach(x => console.log(' ', x.prazo, x.t));
}
module.exports = { serve, item };
if (require.main === module) main();
