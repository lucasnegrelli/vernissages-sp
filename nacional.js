#!/usr/bin/env node
/* nacional.js — Editais, Para galerias e Para artistas moram em vernissages.com.br desde 26/12/2026. Sem IA.
   As três continuam sendo montadas aqui, porque é aqui que o radar de editais roda. Depois do gerar.js e do traduzir.js:
     1. grava em br/ a versão de cada uma com o topo, o rodapé e os endereços do site nacional (pt, en e es);
        o gerar.js de vernissages-br busca essas cópias todo dia e publica;
     2. troca a página daqui por um atalho para o endereço novo, só se o endereço novo estiver respondendo.
   Quem abre um link antigo, inclusive com #ajuda, cai na mesma página. Uso: node nacional.js [--sem-atalho]
   Artistas (lista e uma página por nome, com as mostras do Brasil inteiro) seguem o mesmo caminho: vão para br/artistas/,
   o endereço antigo vira atalho e os links das mostras e casas daqui passam a apontar para lá. Só vale para artista que já
   está no sitemap do nacional: enquanto ele não publica, a página daqui continua de pé. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SP = 'https://vernissagessp.com.br', BR = 'https://vernissages.com.br', PAGS = ['editais', 'para-galerias', 'para-artistas', 'privacidade', 'acervo'], MENU = ['artistas', ...PAGS.slice(0, 3)];
const TX = {
  '': { ini: 'Vernissages, início', nav: ['Cidades', 'Artistas', 'Editais', 'Para galerias', 'Para artistas', 'Divulgue'], pe: 'Exposições pelo Brasil, cidade por cidade.', data: 'Datas conforme divulgação das casas. Confirme antes de sair.', robo: 'Fontes e robô', foi: 'Esta página mudou de endereço' },
  'en/': { ini: 'Vernissages, home', nav: ['Cities', 'Artists', 'Open calls', 'For galleries', 'For artists', 'Submit'], pe: 'Exhibitions across Brazil, city by city.', data: 'Dates as published by each venue. Check before you go.', robo: 'Sources and bot', foi: 'This page has moved' },
  'es/': { ini: 'Vernissages, inicio', nav: ['Ciudades', 'Artistas', 'Convocatorias', 'Para galerías', 'Para artistas', 'Difunde'], pe: 'Exposiciones por Brasil, ciudad por ciudad.', data: 'Fechas según cada espacio. Confirma antes de salir.', robo: 'Fuentes y robot', foi: 'Esta página cambió de dirección' }
};
const CID = [['São Paulo', SP + '/'], ['Rio de Janeiro', 'rio-de-janeiro'], ['Belo Horizonte', 'belo-horizonte'], ['Curitiba', 'curitiba'], ['Porto Alegre', 'porto-alegre'], ['Salvador', 'salvador'], ['Recife', 'recife'], ['Brasília', 'brasilia'], ['Fortaleza', 'fortaleza'], ['Florianópolis', 'florianopolis']];
let nomes; const cidadeDe = s => { if (!nomes) try { nomes = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, 'radar', 'brasil.json'), 'utf8')).cidades.map(c => [c.s, c.n])); } catch (e) { nomes = {}; } return nomes[s]; };
const troca = (h, a, b, nome) => { const n = h.replace(a, typeof b === 'function' ? b : () => b); if (n === h) throw new Error('nacional.js: a página mudou, não achei ' + nome); return n; };

function sobe(h, L, p) {
  const t = TX[L], casa = L ? `${BR}/${L}` : BR + '/';
  /* o menu é o mesmo dos dois sites; aqui só muda o nome do topo e, em página de cidade, a cidade do primeiro item */
  h = troca(h, /<a class="logo"[^>]*>[^<]*<\/a>/, `<a class="logo" href="${casa}">Vernissages</a>`, 'o topo');
  h = troca(h, SP + '/menu.css', BR + '/menu.css', 'o estilo do menu'); h = troca(h, SP + '/menu.js', BR + '/menu.js', 'o script do menu');
  h = troca(h, /<div class="fl">[\s\S]*?<\/div>/, `<div class="fl"><nav aria-label="Vernissages">${[['artistas', t.nav[1]], ['acervo', { '': 'Acervo', 'en/': 'Archive', 'es/': 'Archivo' }[L]], ['editais', t.nav[2]], ['para-galerias', t.nav[3]], ['para-artistas', t.nav[4]]].map(([u, n]) => `<a href="${BR}/${L}${u}/">${n}</a>`).join('')}<a data-act="form" href="#divulgue">${t.nav[5]}</a></nav></div>`, 'a primeira linha do rodapé');
  h = troca(h, /<div class="fg">[\s\S]*?<\/div>/, `<div class="fg"><a href="${casa}" aria-label="${t.ini}">Vernissages</a></div>`, 'o nome do rodapé');
  /* endereços: as três páginas sobem; o resto (mostra, casa, artista, robô) segue em São Paulo */
  h = h.replace(/https:\/\/vernissagessp\.com\.br\/(en\/|es\/)?(editais|para-galerias|para-artistas|privacidade|acervo)\.html/g, (_, l, q) => `${BR}/${l || ''}${q}/`);
  h = h.replace(/https:\/\/vernissagessp\.com\.br\/(en\/|es\/)?(?:a\/([^\/"#?]+)|artistas)\.html/g, (_, l, k) => `${BR}/${l || ''}artistas/${k ? k + '/' : ''}`);
  h = h.replace(/https:\/\/vernissagessp\.com\.br\/(en\/|es\/)?m\/([a-z0-9-]+?)--([a-z0-9-]+?)--([a-z0-9-]+)\.html/g, (_, l, c, k, m) => `${BR}/${l || ''}${c}/${k}/${m}/`);
  h = h.replace(/https:\/\/vernissagessp\.com\.br\/(en\/|es\/)?casa\/([a-z0-9-]+?)--([a-z0-9-]+)\.html/g, (_, l, c, k) => `${BR}/${l || ''}${c}/${k}/`);
  if (L) h = h.replace(/href="https:\/\/vernissages\.com\.br\/([a-z-]+)\/(?=["#])/g, (m, c) => cidadeDe(c) ? `href="${BR}/${L}${c}/` : m);
  h = h.replace(/((?:src|href)=")\/(?!\/)/g, (_, a) => a + SP + '/');
  h = h.replace(/ \| Vernissages SP(?=<|")/gi, ' | Vernissages');
  h = h.replace(/<link rel="icon"[^>]*>(?=<link rel="icon")/, '').replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${BR}/icone.svg" type="image/svg+xml">`);
  /* o logo lê a cor da obra num canvas; imagem de outro endereço só deixa com crossorigin */
  h = h.replace(/<img (?![^>]*crossorigin)(?=[^>]*src="https:\/\/vernissagessp)/g, '<img crossorigin="anonymous" ');
  h = troca(h, '<script data-goatcounter', `<script>window.goatcounter={path:function(p){return '/br'+p}}</script>\n<script data-goatcounter`, 'a contagem de visitas');
  const sobra = h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').match(/.{30}Vernissages SP.{20}/i); if (sobra) console.log(`::warning::${L}${p} ainda diz: ${sobra[0]}`);
  return h;
}
function atalho(h, L, p) {
  const novo = `${BR}/${L}${p}/`, og = (h.slice(0, h.indexOf('</head>')).match(/<(?:title>[^<]*<\/title>|meta (?:name="description"|property="og:(?:title|description|image)"|name="twitter:card")[^>]*>)/g) || []).join('\n').replace(/ \| Vernissages SP/gi, ' | Vernissages');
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
  for (let i = 0; i < 3; i++) try { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }), x = r.ok ? await r.text() : ''; if (x.includes(`<link rel="canonical" href="${u}">`) && /class="topo[ "]/.test(x)) return true; if (r.status === 404) return false; } catch (e) { /* tenta de novo */ }
  return false;
}
/* css igual nas 700 páginas: vai uma vez só, num arquivo */
const enxuga = (h, css) => h.replace(`<style>${css}</style>`, () => `<link rel="stylesheet" href="${BR}/artistas/base.css?${crypto.createHash('md5').update(css).digest('hex').slice(0, 8)}">`);
module.exports = { sobe, atalho };
if (require.main === module) (async () => {
  let n = 0, a = 0;
  /* editais abertos, em dados, para a home do nacional */
  try { fs.mkdirSync(path.join(__dirname, 'br'), { recursive: true }); for (const f of ['menu.css', 'menu.js']) fs.copyFileSync(path.join(__dirname, f), path.join(__dirname, 'br', f)); fs.copyFileSync(path.join(__dirname, 'radar', 'abertos.json'), path.join(__dirname, 'br', 'abertos.json')); } catch (e) { console.log('::warning::sem a lista de editais abertos'); }
  for (const L of ['', 'en/', 'es/']) for (const p of PAGS) {
    const f = path.join(__dirname, L, p + '.html'), h = fs.readFileSync(f, 'utf8'); if (/<body data-mudou/.test(h)) continue;
    const d = path.join(__dirname, 'br', L); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, p + '.html'), sobe(h, L, p)); n++;
    if (!process.argv.includes('--sem-atalho') && await responde(`${BR}/${L}${p}/`)) { fs.writeFileSync(f, atalho(h, L, p)); a++; }
  }
  /* nomes.json sai com os endereços de São Paulo; aqui cada um vira o endereço certo */
  { const f = path.join(__dirname, 'br', 'nomes.json'), t = fs.readFileSync(f, 'utf8').replace(/https:\/\/vernissagessp\.com\.br\/a\/([a-z0-9-]+)\.html/g, `${BR}/artistas/$1/`).replace(/https:\/\/vernissagessp\.com\.br\/m\/([a-z0-9-]+?)--([a-z0-9-]+?)--([a-z0-9-]+)\.html/g, `${BR}/$1/$2/$3/`).replace(/https:\/\/vernissagessp\.com\.br\/casa\/([a-z0-9-]+?)--([a-z0-9-]+)\.html/g, `${BR}/$1/$2/`); fs.writeFileSync(f, t); }
  /* artistas */
  const R = __dirname, sem = process.argv.includes('--sem-atalho'), LS = ['', 'en/', 'es/'], daqui = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(R, 'acervo.json'), 'utf8')).artistas));
  let mapa = ''; if (!sem) try { const r = await fetch(BR + '/sitemap.xml', { signal: AbortSignal.timeout(20000) }); mapa = r.ok ? await r.text() : ''; } catch (e) { /* sem sitemap, sem atalho */ }
  const la = new Set([...mapa.matchAll(/<loc>https:\/\/vernissages\.com\.br\/((?:en\/|es\/)?artistas\/(?:[^<\/]+\/)?)<\/loc>/g)].map(m => m[1])), css = /<style>([\s\S]*?)<\/style>/.exec(fs.readFileSync(path.join(R, 'arquivo.html'), 'utf8'))[1];
  const ks = fs.readdirSync(path.join(R, 'a')).filter(f => /\.html$/.test(f)).map(f => f.slice(0, -5)); let na = 0, aa = 0;
  if (la.size && la.size < ks.length) console.log('::warning::o nacional tem ' + la.size + ' páginas de artista, aqui são ' + ks.length * 3);
  if (!fs.readFileSync(path.join(R, 'artistas.html'), 'utf8').includes('<body data-mudou')) fs.rmSync(path.join(R, 'br', 'artistas'), { recursive: true, force: true });
  for (const L of LS) {
    fs.mkdirSync(path.join(R, 'br', L, 'artistas'), { recursive: true });
    for (const k of ['', ...ks]) {
      const f = path.join(R, L, k ? 'a/' + k + '.html' : 'artistas.html'), h = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; if (!h || /<body data-mudou/.test(h)) continue;
      const p = 'artistas' + (k ? '/' + k : ''); fs.writeFileSync(path.join(R, 'br', L, 'artistas', (k || 'index') + '.html'), enxuga(sobe(h, L, p), css)); na++;
      if (la.has(L + p + '/')) { fs.writeFileSync(f, atalho(h, L, p)); aa++; }
      if (k && !daqui.has(k)) fs.rmSync(f); /* artista só de fora nunca teve página aqui */
    }
  }
  fs.writeFileSync(path.join(R, 'br', 'artistas', 'base.css'), css);
  /* artista com uma mostra só não tem página: o endereço dele, nos dois sites, leva à mostra */
  let nu = 0; try { for (const [k, [nome, u]] of Object.entries(JSON.parse(fs.readFileSync(path.join(R, 'radar', 'artistas-uma.json'), 'utf8')))) for (const L of LS) {
    const alvo = u.replace(/^https:\/\/vernissagessp\.com\.br\/m\/([a-z0-9-]+?)--([a-z0-9-]+?)--([a-z0-9-]+)\.html$/, (m, c, q, t) => cidadeDe(c) ? `${BR}/${L}${c}/${q}/${t}/` : m).replace(SP + '/m/', SP + '/' + L + 'm/');
    const h = `<!DOCTYPE html>\n<html lang="${L ? L.slice(0, 2) : 'pt-BR'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${nome.replace(/&/g, '&amp;').replace(/</g, '&lt;')} | Vernissages</title><link rel="canonical" href="${alvo}"><script>location.replace(${JSON.stringify(alvo)})</script><meta http-equiv="refresh" content="0; url=${alvo}"></head><body data-mudou><p style="font:500 18px/1.4 sans-serif;padding:24px"><a href="${alvo}">${alvo.slice(8)}</a></p></body></html>\n`;
    fs.writeFileSync(path.join(R, 'br', L, 'artistas', k + '.html'), h); if (daqui.has(k)) { fs.mkdirSync(path.join(R, L, 'a'), { recursive: true }); fs.writeFileSync(path.join(R, L, 'a', k + '.html'), h); } nu++;
  } } catch (e) { console.log('::warning::atalhos de artista: ' + e.message); }
  console.log(`artistas com uma mostra só: ${nu / 3} endereços levam à mostra`);
  /* casas e mostras de fora de São Paulo: nunca moram aqui, só passam para ganhar tradução.
     Vão para br/casas/<cidade>--<casa>.html e br/mostras/<cidade>--<casa>--<mostra>.html */
  let nc = 0;
  for (const L of LS) for (const [pa, vai, ER] of [['casa', 'casas', /^[a-z0-9-]+--[a-z0-9-]+\.html$/], ['m', 'mostras', /^(?:[a-z0-9]+-)*[a-z0-9]+--(?:[a-z0-9]+-)*[a-z0-9]+--(?:[a-z0-9]+-)*[a-z0-9]+\.html$/]]) {
    const de = path.join(R, L, pa), l = fs.existsSync(de) ? fs.readdirSync(de).filter(f => ER.test(f)) : []; if (!l.length) continue;
    const d = path.join(R, 'br', L, vai); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    for (const f of l) { fs.writeFileSync(path.join(d, f), enxuga(sobe(fs.readFileSync(path.join(de, f), 'utf8'), L, 'casa'), css)); fs.rmSync(path.join(de, f)); nc++; }
  }
  /* página de cidade em inglês e espanhol: o vernissages-br traduz com estas mesmas frases */
  { const d = path.join(R, 'br', 'i18n'), { dicUI } = require('./traduzir.js'); fs.mkdirSync(d, { recursive: true }); for (const f of ['motor.js', 'pagina.js']) fs.copyFileSync(path.join(R, 'i18n', f), path.join(d, f)); for (const l of ['en', 'es']) fs.writeFileSync(path.join(d, l + '.json'), JSON.stringify(dicUI(l))); }
  /* links das páginas daqui vão direto, sem passar pelo atalho */
  let troc = 0; if (la.size) for (const L of LS) for (const d of ['', 'm', 'casa']) { const q = path.join(R, L, d); if (!fs.existsSync(q)) continue; for (const f of fs.readdirSync(q).filter(x => /\.html$/.test(x) && !(d === '' && x === 'index.html'))) {
    const h = fs.readFileSync(path.join(q, f), 'utf8'); if (/<body data-mudou/.test(h)) continue;
    const x = h.replace(/href="https:\/\/vernissagessp\.com\.br\/(en\/|es\/)?(?:a\/([^\/"#?]+)|artistas)\.html/g, (m, l, k) => la.has((l || '') + 'artistas/' + (k ? k + '/' : '')) ? 'href="' + BR + '/' + (l || '') + 'artistas/' + (k ? k + '/' : '') : m); if (x !== h) { fs.writeFileSync(path.join(q, f), x); troc++; } } }
  console.log(`nacional: ${n} páginas prontas em br/, ${a} atalhos para vernissages.com.br; casas e mostras de fora: ${nc} páginas; artistas: ${na} páginas, ${aa} atalhos, links trocados em ${troc} páginas`);
})();
