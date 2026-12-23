#!/usr/bin/env node
/**
 * radar-editais.js — a varredura mecânica dos editais, sem o julgamento.
 *
 * POR QUE ISTO EXISTE
 * A página `editais.html` é gerada do `const EDITAIS` no `dados.js` — uma lista
 * escrita à mão que ficou parada em 2 itens. Nada a alimenta: o `radar-fontes.js`
 * só varre agregador de exposição, e o `OPERACAO.md` não menciona editais. Em
 * 13/09/2026 o Lucas notou que "tem muito mais edital rolando por aí" — está
 * certo, é época de pico (set/out).
 *
 * Isto é o irmão do `radar-fontes.js` para o outro lado da casa: lê os feeds de
 * quem cobre chamada, prêmio, residência e edital de fomento, cruza com o que já
 * está no `dados.js` e cospe um relatório. **Não escreve no `dados.js`.**
 *
 * O QUE ELE NÃO FAZ
 * Não decide e não inventa prazo. Feed é pista: o título diz "inscrições
 * abertas" e o edital fechou semana passada, ou foi prorrogado e o feed não
 * sabe. Toda linha do relatório é "confirme o prazo na fonte", não "publique".
 *
 * FONTES (feeds RSS de WordPress — para acrescentar, é uma linha em FONTES)
 *   - Dasartes: revista de artes visuais, tags `edital`, `chamada`, `residencia`,
 *     `premio`. Feed rico, cobre Brasil inteiro.
 *   - Prêmio PIPA: feed próprio, cobre o circuito de arte contemporânea.
 *
 * BUSCA FUNDA (03/11/2026)
 *   O feed RSS só traz os ~10 itens mais recentes, e por isso o radar achava 2 oportunidades por
 *   rodada. Seis dos sites têm a API de busca do WordPress aberta (/wp-json/wp/v2/posts?search=):
 *   perguntamos por "edital", "chamada", "residência", "prêmio", "bolsa", "inscrições",
 *   "convocatória", "salão" e "seleção" e pegamos até 40 posts de cada, só dos últimos dias.
 *   Prosas e Funarte não entregam lista legível por script; Instagram exige Apify (ver
 *   instagram.js) e uma lista de perfis que só o Lucas pode escolher.
 *
 * SAÍDA PARA O SITE
 *   --json radar/editais.json grava as oportunidades ainda vivas (prazo futuro, ou sem prazo e
 *   recentes) com categoria e escopo. O gerar.js mostra isso na seção "Radar" de editais.html,
 *   separada dos editais confirmados e com o aviso de que o prazo vem do texto da matéria.
 *
 * USO
 *   node radar-editais.js                      (feeds padrão)
 *   node radar-editais.js --json radar/editais.json
 *   node radar-editais.js --dias 120           (quão recente conta como "novo")
 *   node radar-editais.js --saida PENDENTE/EDITAIS.md
 */

'use strict';
const fs = require('fs');
const path = require('path');
const { acharPrazo } = require('./prazo.js');

const RAIZ = __dirname;
const DADOS = path.join(RAIZ, 'dados.js');
const UA = 'vernissages-sp/1.0 (+https://vernissagessp.com.br)';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };

const HOJE = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);   // fuso de SP
const JANELA = parseInt(flag('dias', '120'), 10);   // item mais velho que isso não conta como "novo"

/* ---------- fontes ---------- */
const FONTES = [
  { nome: 'Dasartes',       url: 'https://dasartes.com.br/feed/' },
  { nome: 'Dasartes',       url: 'https://dasartes.com.br/tag/edital/feed/' },
  { nome: 'Dasartes',       url: 'https://dasartes.com.br/tag/chamada/feed/' },
  { nome: 'Dasartes',       url: 'https://dasartes.com.br/tag/residencia/feed/' },
  { nome: 'Prêmio PIPA',    url: 'https://www.premiopipa.com/feed/' },
  { nome: 'seLecT',         url: 'https://www.select.art.br/feed/' },
  { nome: 'ArteBrasileiros', url: 'https://artebrasileiros.com.br/feed/' }
];

/* Sites WordPress com a API de busca aberta. Para acrescentar um, é uma linha aqui. */
const FONTES_WP = [
  { nome: 'Dasartes',        base: 'https://dasartes.com.br' },
  { nome: 'Prêmio PIPA',     base: 'https://www.premiopipa.com' },
  { nome: 'seLecT',          base: 'https://www.select.art.br' },
  { nome: 'ArteBrasileiros', base: 'https://artebrasileiros.com.br' },
  { nome: 'Arte Que Acontece', base: 'https://artequeacontece.com.br' },
  { nome: 'Sesc SP',         base: 'https://www.sescsp.org.br' }
];
const CONSULTAS = ['edital', 'chamada', 'residência artística', 'prêmio', 'bolsa', 'inscrições abertas', 'convocatória', 'salão', 'seleção artistas'];

/* ---------- dados.js ---------- */
function carregarDados() {
  const win = {};
  new Function('window', fs.readFileSync(DADOS, 'utf8') + '\n;window.DATA=window.DATA||DATA;')(win);
  if (!win.DATA) throw new Error('dados.js nao expos window.DATA');
  return win.DATA;
}

/* ---------- texto ---------- */
const norm = s => String(s || '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const decodeHTML = s => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#8220;|&#8221;|&#8243;|&#822[01];|&quot;/g, '"').replace(/&#8216;|&#8217;|&#0?39;|&apos;/g, "'")
  .replace(/&#8211;|&#8212;/g, '–').replace(/&#8230;/g, '…').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

const STOP = new Set(['de', 'da', 'do', 'das', 'dos', 'a', 'o', 'as', 'os', 'e', 'em', 'no', 'na', 'um',
  'uma', 'que', 'com', 'para', 'the', 'of', 'and', 'edital', 'chamada', 'abre', 'lanca', 'inscricoes',
  'abertas', 'aberto', 'aberta', 'premio', 'residencia', 'convoca', 'seleciona', 'projetos', 'artistas',
  'cultura', 'cultural', 'culturais', 'arte', 'artes', 'visuais', 'ano', '2026', '2027']);
const toks = s => norm(s).split(' ').filter(t => t.length > 2 && !STOP.has(t));

/* ---------- prazo no texto: ver prazo.js ---------- */
/* "encerra nesta segunda", "inscrições até amanhã", "termina hoje": a data da matéria ancora o dia */
const DIAS_SEM = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
function prazoRelativo(txt, pubISO) {
  if (!pubISO) return null;
  const t = norm(txt);
  const soma = n => { const d = new Date(pubISO + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  if (/(encerra|termina|ultimo dia|inscricoes ate|vai ate|prazo).{0,25}\bhoje\b/.test(t) || /\bencerra hoje\b/.test(t)) return pubISO;
  if (/(encerra|termina|inscricoes ate|prazo).{0,25}amanha/.test(t)) return soma(1);
  const m = t.match(/(encerra|encerram|termina|terminam|inscricoes ate|prazo).{0,30}\b(?:nesta|nessa|neste|na|no|ate)\s+(segunda|terca|quarta|quinta|sexta|sabado|domingo)/);
  if (m) {
    const alvo = DIAS_SEM[m[2]], dow0 = new Date(pubISO + 'T12:00:00Z').getUTCDay();
    return soma((alvo - dow0 + 7) % 7);
  }
  return null;
}

/* ---------- HTTP ---------- */
async function pegar(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'user-agent': UA } });
    if (!r.ok) return { erro: 'HTTP ' + r.status };
    return { xml: await r.text() };
  } catch (e) {
    return { erro: (e.name === 'AbortError' ? 'timeout' : String(e.message || e)).slice(0, 70) };
  } finally { clearTimeout(t); }
}

/* ---------- busca na API do WordPress ---------- */
async function pegarJSON(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'user-agent': UA, accept: 'application/json' } });
    if (!r.ok) return { erro: 'HTTP ' + r.status };
    return { json: await r.json() };
  } catch (e) {
    return { erro: (e.name === 'AbortError' ? 'timeout' : String(e.message || e)).slice(0, 70) };
  } finally { clearTimeout(t); }
}
async function buscarWP(f, apos) {
  const out = [], erros = [];
  for (const q of CONSULTAS) {
    const url = f.base + '/wp-json/wp/v2/posts?search=' + encodeURIComponent(q) + '&per_page=40&orderby=date&order=desc&after=' + apos + 'T00:00:00&_fields=link,title,date,excerpt';
    const r = await pegarJSON(url);
    if (r.erro) { erros.push(f.nome + ' [' + q + ']: ' + r.erro); continue; }
    if (!Array.isArray(r.json)) continue;
    for (const p of r.json) {
      const titulo = decodeHTML(p.title && p.title.rendered);
      const desc = decodeHTML(p.excerpt && p.excerpt.rendered);
      if (!titulo) continue;
      out.push({
        fonte: f.nome, titulo,
        link: String(p.link || '').replace(/[?&]utm_[^"'\s]+/g, '').trim(),
        pub: (p.date || '').slice(0, 10),
        resumo: desc.slice(0, 400),
        prazo: acharPrazo(titulo + ' . ' + desc, (p.date || '').slice(0, 10)) || prazoRelativo(titulo + ' . ' + desc, (p.date || '').slice(0, 10))
      });
    }
  }
  return { out, erros };
}

/* ---------- parse de feed RSS ---------- */
function itensDoFeed(xml, nomeFonte) {
  const out = [];
  for (const bloco of xml.split(/<item[\s>]/).slice(1)) {
    const corpo = bloco.split('</item>')[0];
    const pega = re => { const m = corpo.match(re); return m ? decodeHTML(m[1]) : ''; };
    const titulo = pega(/<title>([\s\S]*?)<\/title>/);
    const link = (corpo.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '';
    const pub = (corpo.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '';
    const desc = pega(/<description>([\s\S]*?)<\/description>/) + ' ' + pega(/<content:encoded>([\s\S]*?)<\/content:encoded>/);
    if (!titulo) continue;
    const pubISO = pub ? new Date(pub).toISOString().slice(0, 10) : '';
    out.push({
      fonte: nomeFonte, titulo,
      link: (link || '').replace(/[?&]utm_[^"'\s]+/g, '').trim(),
      pub: pubISO,
      resumo: desc.slice(0, 400),
      prazo: acharPrazo(titulo + ' . ' + desc, pubISO) || prazoRelativo(titulo + ' . ' + desc, pubISO)
    });
  }
  return out;
}

/* Filtra o que claramente não é chamada aberta: notícia de resultado, cobertura
   de prêmio já entregue, resenha, entrevista, obituário. */
const RUIDO = /(conquista|recebem|entrega d[eo]|homenage|concedid|resultad|selecionad|vencedor|contemplad|prorrog|retifica|inaugura|ganha (o |um )?premio|ganhou|recebe (o )?premio|recebeu|finalist|conheca os |vence(u|dora)?\b|\bpremia\b|podcast|\bconversa\b|bate-papo|palestra|abre exposi|audic|audiç|leva o premio|morre|falece|resenha|entrevista|lanca livro|livro de |critica de|é o vencedor)/i;
function pareceOportunidade(it) {
  const cabeca = norm(it.titulo);
  if (RUIDO.test(it.titulo)) return false;
  /* consumo, moda, programação e notícia de cidade não são oportunidade para artista */
  if (/(louis vuitton|colecao de|colecao inspirada|moda|desfile|bolsa de valores|bolsas? de couro|prefeito|prefeitura de nova york|ingresso|oficina|oficinas|curso de|cursos|aula|workshop|show de|espetaculo|peca de teatro)/.test(cabeca)
      && !/(edital|chamada|residencia|convocatoria|open call)/.test(cabeca)) return false;
  /* o gatilho tem de estar no TÍTULO — no resumo, quase todo texto de arte cita
     "edital" ou "residência" de passagem. */
  const forte = /(edital|chamada|residencia|convocatoria|open call|premio (de |para |nacional|internacional)|salao (de |nacional)|concurso)/.test(cabeca);
  if (forte) return true;
  /* gatilho fraco (inscrição, bolsa, seleção, convoca): só com contexto de arte no título ou no começo do resumo */
  const fraco = /(inscri|bolsa|selecao|convoca)/.test(cabeca);
  const arte = /(artista|arte |artes|curador|exposicao|projeto|visuais|galeria|museu|coletivo|pesquisa|residen|criadores|fotograf)/.test(cabeca + ' ' + norm((it.resumo || '').slice(0, 200)));
  return fraco && arte;
}

/* ---------- categoria e escopo (palpite por palavra-chave; o site avisa que é palpite) ---------- */
function categoriaDe(it) {
  const t = norm(it.titulo + ' ' + (it.resumo || '').slice(0, 140));
  if (/(residencia|residency|residente)/.test(t)) return 'residencia';
  if (/(premio|salao|concurso)/.test(norm(it.titulo))) return 'premio';
  if (/\bbolsa/.test(t)) return 'bolsa';
  if (/(edital|fomento|proac|aldir|rouanet|funarte|incentivo|lei )/.test(t)) return 'fomento';
  return 'chamada';
}
function escopoDe(it) {
  const t = norm(it.titulo + ' ' + (it.resumo || ''));
  if (/(sao paulo|\bsp\b|paulista|sesc sp|pinacoteca|masp|ibirapuera|itau cultural|bom retiro|pinheiros|vila madalena)/.test(t)) return 'sp';
  if (/(londres|london|nova york|new york|paris|berlim|berlin|lisboa|portugal|europa|franca|italia|espanha|alemanha|reino unido|estados unidos|eua|mexico|argentina|chile|colombia|japao|coreia|china|india|africa|internacional|exterior|gasworks)/.test(t)) return 'exterior';
  return 'brasil';
}

/* ---------- classificação ---------- */
function classificar(itens, DATA) {
  const naBase = (DATA.editais || []).map(e => new Set(toks(e.t + ' ' + (e.org || ''))));
  const casa = it => {
    const ti = new Set(toks(it.titulo));
    return naBase.some(tb => { let c = 0; for (const t of ti) if (tb.has(t)) c++; return c >= 2; });
  };

  const novos = [], conhecidos = [], velhos = [];
  const vistos = new Set();
  for (const it of itens) {
    if (!pareceOportunidade(it)) continue;
    const k = norm(it.titulo);
    if (vistos.has(k)) continue;
    vistos.add(k);
    if (casa(it)) { conhecidos.push(it); continue; }
    /* Prazo futuro manda: mesmo publicado há meses, se a data de inscrição
       ainda não passou, é oportunidade viva. Só cai em "velhos" quem tem prazo
       lido no passado, ou quem não tem prazo nenhum E é antigo. */
    const venceu = it.prazo && it.prazo < HOJE;
    const semSinal = !it.prazo && it.pub && (Date.parse(HOJE) - Date.parse(it.pub)) / 864e5 > JANELA;
    if (venceu || semSinal) velhos.push(it);
    else novos.push(it);
  }
  novos.sort((a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999') || (b.pub || '').localeCompare(a.pub || ''));
  velhos.sort((a, b) => (b.prazo || b.pub || '').localeCompare(a.prazo || a.pub || ''));
  return { novos, conhecidos, velhos };
}

/* ---------- relatório ---------- */
function relatorio(r, DATA, erros) {
  const L = [];
  L.push(`# Radar de editais — ${HOJE}`, '');
  L.push('Varredura mecânica de `radar-editais.js`. **Nada foi escrito no `dados.js`.**', '');
  L.push('> Feed é pista, não fato. O prazo no título pode estar vencido, prorrogado ou errado.');
  L.push('> Antes de aceitar qualquer linha: **abra o link e confirme o prazo, quem pode se');
  L.push('> inscrever e a taxa na fonte oficial.** Só entra edital com prazo confirmado.', '');
  L.push(`Base agora: ${(DATA.editais || []).length} edital(is) no \`dados.js\`.`, '');

  L.push(`## Possíveis novos (${r.novos.length})`, '');
  if (!r.novos.length) L.push('_nada que já não esteja na base._', '');
  for (const it of r.novos) {
    L.push(`### ${it.titulo}`);
    L.push(`- **fonte:** ${it.fonte}${it.pub ? ` · publicado ${it.pub}` : ''}`);
    L.push(`- **prazo (do texto — CONFERIR):** ${it.prazo || 'não identificado'}`);
    L.push(`- **link:** ${it.link}`);
    if (it.resumo) L.push(`- ${it.resumo.replace(/\s+/g, ' ').slice(0, 260)}…`);
    L.push('', '```js');
    L.push(`{t:"${it.titulo.replace(/"/g, "'")}", org:"CONFERIR", cat:"${/residencia/i.test(it.titulo) ? 'residencia' : /premio/i.test(it.titulo) ? 'premio' : 'chamada'}", prazo:"${it.prazo || ''}", quem:"CONFERIR", onde:"CONFERIR — Brasil ou São Paulo", taxa:"CONFERIR", d:"CONFERIR — uma frase da fonte oficial", link:"${it.link}", fonte:"${it.fonte}, ${HOJE}"},`);
    L.push('```', '');
  }

  L.push(`## Já na base (${r.conhecidos.length})`, '');
  if (!r.conhecidos.length) L.push('_nenhum._');
  for (const it of r.conhecidos) L.push(`- **${it.titulo}** — ${it.fonte} · ${it.link}`);
  L.push('');

  L.push(`## Provavelmente fora de prazo ou antigos demais (${r.velhos.length})`, '');
  L.push(`_Prazo no texto já passou, ou o feed publicou há mais de ${JANELA} dias. Confira mesmo assim — prorrogação é comum._`, '');
  for (const it of r.velhos) L.push(`- **${it.titulo}**${it.prazo ? ` (prazo lido: ${it.prazo})` : ''} — ${it.fonte} · ${it.link}`);
  L.push('');

  if (erros.length) {
    L.push('## Fontes que falharam', '');
    erros.forEach(e => L.push(`- ${e}`));
    L.push('');
  }

  L.push('---');
  L.push(`_${r.novos.length} possível(is) novo(s) · ${r.conhecidos.length} já na base · ${r.velhos.length} fora de prazo/antigos._`);
  return L.join('\n');
}

/* ---------- a matéria inteira ----------
   O resumo quase nunca traz o prazo. Antes de ir ao ar, e de novo todo dia, cada item tem a matéria aberta
   (API do WordPress, que devolve só o texto, sem as notícias relacionadas) e o prazo lido ali. */
async function conferir(x) {
  let u; try { u = new URL(x.link); } catch (_) { return x; }
  const slug = u.pathname.split('/').filter(Boolean).pop();
  const r = await pegarJSON(u.origin + '/wp-json/wp/v2/posts?slug=' + encodeURIComponent(slug) + '&_fields=content,date');
  const p = Array.isArray(r.json) && r.json[0];
  if (!p || !p.content) { console.log('  ? não abriu a matéria: ' + x.t.slice(0, 60)); return x; }
  const txt = x.t + ' . ' + decodeHTML(p.content.rendered.replace(/<\/(p|li|h\d|div)>|<br[^>]*>/gi, ' . '));
  return { ...x, prazo: acharPrazo(txt, x.pub) || prazoRelativo(txt, x.pub) };
}

/* ---------- saída para o site ---------- */
async function escreverJSON(r, caminho) {
  const alvo = path.resolve(RAIZ, caminho);
  /* o que já estava no arquivo e ainda está vivo continua (a busca só olha a janela recente) */
  let antigos = [];
  try { antigos = (JSON.parse(fs.readFileSync(alvo, 'utf8')).itens) || []; } catch (_) {}
  const vivo = x => x.prazo ? x.prazo >= HOJE : (x.pub && (Date.parse(HOJE) - Date.parse(x.pub)) / 864e5 <= 45);
  const novos = r.novos.map(it => ({
    t: it.titulo, fonte: it.fonte, link: it.link, pub: it.pub || '', prazo: it.prazo || null,
    cat: categoriaDe(it), onde: escopoDe(it), resumo: (it.resumo || '').replace(/\s+/g, ' ').trim().slice(0, 240), visto: HOJE
  }));
  const porLink = new Map();
  [...antigos, ...novos].forEach(x => { if (x.link && vivo(x)) porLink.set(x.link, Object.assign({}, porLink.get(x.link) || {}, x)); });
  r.velhos.forEach(x => porLink.delete(x.link));   /* a rodada de hoje viu que fechou */
  const lidos = [];
  for (const x of porLink.values()) if (!RUIDO.test(x.t)) lidos.push(await conferir(x));
  lidos.filter(x => !vivo(x)).forEach(x => console.log('  fechou em ' + x.prazo + ': ' + x.t.slice(0, 70)));
  const itens = lidos.filter(vivo).sort((a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999') || (b.pub || '').localeCompare(a.pub || ''));
  fs.mkdirSync(path.dirname(alvo), { recursive: true });
  fs.writeFileSync(alvo, JSON.stringify({ gerado: HOJE, aviso: 'Detectado automaticamente em feeds e buscas. O prazo vem do texto da matéria: confirme na fonte oficial.', itens }, null, 1), 'utf8');
  console.log('  json do site: ' + itens.length + ' oportunidade(s) viva(s) em ' + caminho);
}

/* ---------- main ---------- */
async function principal() {
  const DATA = carregarDados();
  console.log(`radar-editais · ${HOJE} · ${FONTES.length} feed(s) · janela ${JANELA} dias`);

  const itens = [], erros = [];
  for (const f of FONTES) {
    const r = await pegar(f.url);
    if (r.erro) { erros.push(`${f.nome} (${f.url}): ${r.erro}`); continue; }
    const its = itensDoFeed(r.xml, f.nome);
    console.log(`  ${f.nome}: ${its.length} item(ns)`);
    itens.push(...its);
  }

  const apos = new Date(Date.now() - 3 * 3600e3 - JANELA * 864e5).toISOString().slice(0, 10);
  for (const f of FONTES_WP) {
    const r = await buscarWP(f, apos);
    console.log(`  ${f.nome} (busca): ${r.out.length} post(s)`);
    itens.push(...r.out); erros.push(...r.erros);
  }

  const r = classificar(itens, DATA);
  console.log(`  novos ${r.novos.length} · já na base ${r.conhecidos.length} · fora de prazo/antigos ${r.velhos.length}`);
  if (erros.length) erros.forEach(e => console.log('  ! ' + e));

  const jsonSaida = flag('json', null);
  if (jsonSaida) await escreverJSON(r, jsonSaida);

  const md = relatorio(r, DATA, erros);
  const saida = flag('saida', null);
  if (saida) {
    fs.mkdirSync(path.dirname(path.resolve(RAIZ, saida)), { recursive: true });
    fs.writeFileSync(path.resolve(RAIZ, saida), md, 'utf8');
    console.log('  relatório em ' + saida);
  } else {
    console.log('\n' + md);
  }
}
/* roda como script; importado por radar-ig.js, só expõe as funções de leitura */
if (require.main === module) principal().catch(e => { console.error(e); process.exit(1); });
module.exports = { prazoRelativo, categoriaDe, escopoDe, norm, decodeHTML, HOJE };
