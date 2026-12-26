#!/usr/bin/env node
/* nacional.js — Editais, Para galerias e Para artistas moram em vernissages.com.br desde 26/12/2026. Sem IA.
   As três continuam sendo montadas aqui, porque é aqui que o radar de editais roda. Depois do gerar.js e do traduzir.js:
     1. grava em br/ a versão de cada uma com o topo, o rodapé e os endereços do site nacional (pt, en e es);
        o gerar.js de vernissages-br busca essas cópias todo dia e publica;
     2. troca a página daqui por um atalho para o endereço novo, só se o endereço novo estiver respondendo.
   Quem abre um link antigo, inclusive com #ajuda, cai na mesma página. Uso: node nacional.js [--sem-atalho] */
const fs = require('fs'), path = require('path');
const SP = 'https://vernissagessp.com.br', BR = 'https://vernissages.com.br', PAGS = ['editais', 'para-galerias', 'para-artistas'];
const TX = {
  '': { ini: 'Vernissages, início', nav: ['Cidades', 'Editais', 'Galerias', 'Artistas', 'Divulgue'], pe: 'Exposições pelo Brasil, cidade por cidade.', data: 'Datas conforme divulgação das casas. Confirme antes de sair.', robo: 'Fontes e robô', foi: 'Esta página mudou de endereço' },
  'en/': { ini: 'Vernissages, home', nav: ['Cities', 'Open calls', 'Galleries', 'Artists', 'Submit'], pe: 'Exhibitions across Brazil, city by city.', data: 'Dates as published by each venue. Check before you go.', robo: 'Sources and bot', foi: 'This page has moved' },
  'es/': { ini: 'Vernissages, inicio', nav: ['Ciudades', 'Convocatorias', 'Galerías', 'Artistas', 'Difunde'], pe: 'Exposiciones por Brasil, ciudad por ciudad.', data: 'Fechas según cada espacio. Confirma antes de salir.', robo: 'Fuentes y robot', foi: 'Esta página cambió de dirección' }
};
const CID = [['São Paulo', SP + '/'], ['Rio de Janeiro', 'rio-de-janeiro'], ['Belo Horizonte', 'belo-horizonte'], ['Curitiba', 'curitiba'], ['Porto Alegre', 'porto-alegre'], ['Salvador', 'salvador'], ['Recife', 'recife'], ['Brasília', 'brasilia'], ['Fortaleza', 'fortaleza'], ['Florianópolis', 'florianopolis']];
const troca = (h, a, b, nome) => { const n = h.replace(a, typeof b === 'function' ? b : () => b); if (n === h) throw new Error('nacional.js: a página mudou, não achei ' + nome); return n; };

function sobe(h, L, p) {
  const t = TX[L], casa = L ? `${BR}/${L}` : BR + '/', cidade = u => /^http/.test(u) ? u + L : `${BR}/${u}/`;
  const ling = (/<span class="lg[^"]*"[\s\S]*?<\/span>/.exec(h) || [''])[0];
  h = troca(h, /<header class="topo">[\s\S]*?<\/header>/, `<header class="topo">
<a class="logo" href="${casa}">Vernissages</a>
<nav aria-label="Principal">
<a href="${casa}#cidades">${t.nav[0]}</a>
${PAGS.map((q, i) => `<a href="${BR}/${L}${q}/"${q === p ? ' aria-current="page"' : ''}>${t.nav[i + 1]}</a>`).join('\n')}
<a class="cta" data-act="form" href="${SP}/${L}#divulgue">${t.nav[4]}</a>
</nav>
${ling}</header>`, 'o topo');
  h = troca(h, /<div class="fl">[\s\S]*?<\/div>/, `<div class="fl"><p>${t.pe}</p><nav>${CID.map(([n, u]) => `<a href="${cidade(u)}">${n}</a>`).join('')}</nav></div>`, 'a primeira linha do rodapé');
  h = troca(h, /<div class="fg">[\s\S]*?<\/div>/, `<div class="fg"><a href="${casa}" aria-label="${t.ini}">Vernissages</a></div>`, 'o nome do rodapé');
  /* endereços: as três páginas sobem; o resto (mostra, casa, artista, robô) segue em São Paulo */
  h = h.replace(/https:\/\/vernissagessp\.com\.br\/(en\/|es\/)?(editais|para-galerias|para-artistas)\.html/g, (_, l, q) => `${BR}/${l || ''}${q}/`);
  h = h.replace(/((?:src|href)=")\/(?!\/)/g, (_, a) => a + SP + '/');
  h = h.replace(/ \| Vernissages SP(?=<|")/g, ' | Vernissages');
  h = h.replace(/<link rel="icon"[^>]*>(?=<link rel="icon")/, '').replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${BR}/icone.svg" type="image/svg+xml">`);
  /* o logo lê a cor da obra num canvas; imagem de outro endereço só deixa com crossorigin */
  h = h.replace(/<img (?![^>]*crossorigin)(?=[^>]*src="https:\/\/vernissagessp)/g, '<img crossorigin="anonymous" ');
  h = troca(h, '<script data-goatcounter', `<script>window.goatcounter={path:function(p){return '/br'+p}}</script>\n<script data-goatcounter`, 'a contagem de visitas');
  const sobra = h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').match(/.{30}Vernissages SP.{20}/); if (sobra) console.log(`::warning::${L}${p} ainda diz: ${sobra[0]}`);
  return h;
}
function atalho(h, L, p) {
  const novo = `${BR}/${L}${p}/`, og = (h.slice(0, h.indexOf('</head>')).match(/<(?:title>[^<]*<\/title>|meta (?:name="description"|property="og:(?:title|description|image)"|name="twitter:card")[^>]*>)/g) || []).join('\n').replace(/ \| Vernissages SP/g, ' | Vernissages');
  return `<!DOCTYPE html>
<html lang="${L ? L.slice(0, 2) : 'pt-BR'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${og}
<link rel="canonical" href="${novo}">
<script>location.replace(${JSON.stringify(novo)}+location.search+location.hash)</script>
<meta http-equiv="refresh" content="0; url=${novo}">
</head><body data-mudou><p style="font:500 18px/1.4 sans-serif;padding:24px">${TX[L].foi}: <a href="${novo}">${novo.slice(8)}</a></p></body></html>
`;
}
async function responde(u) {
  for (let i = 0; i < 3; i++) try { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }), x = r.ok ? await r.text() : ''; if (x.includes(`<link rel="canonical" href="${u}">`) && x.includes('class="topo"')) return true; if (r.status === 404) return false; } catch (e) { /* tenta de novo */ }
  return false;
}
module.exports = { sobe, atalho };
if (require.main === module) (async () => {
  let n = 0, a = 0;
  for (const L of ['', 'en/', 'es/']) for (const p of PAGS) {
    const f = path.join(__dirname, L, p + '.html'), h = fs.readFileSync(f, 'utf8'); if (/<body data-mudou/.test(h)) continue;
    const d = path.join(__dirname, 'br', L); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, p + '.html'), sobe(h, L, p)); n++;
    if (!process.argv.includes('--sem-atalho') && await responde(`${BR}/${L}${p}/`)) { fs.writeFileSync(f, atalho(h, L, p)); a++; }
  }
  console.log(`nacional: ${n} páginas prontas em br/, ${a} atalhos para vernissages.com.br`);
})();
