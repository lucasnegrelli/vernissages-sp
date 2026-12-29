#!/usr/bin/env node
/* ============================================================
   dia-auto.js — o dia inteiro do Instagram, sem o Lucas (27/10/2026)

   Roda todo dia no Actions (dia-auto.yml). Para o dia D (hoje, em Brasília):
     1. gera UMA peça de feed: quinta = agenda (collab); nos outros dias tenta
        encerra -> obra -> estreia e fica com a primeira que passar nas réguas
        do próprio gerador (imagem, foto nunca repete, mostra descansada)
     2. gera até 4 stories do dia (stories.js)
     3. enfileira: stories às 08:30, feed às 11:30 (30 min de folga: o cron do GitHub atrasa até ~15 min) (publicar.js enfileirar).
        Quem vai visitar decide de manhã; 19h chega tarde para "abre hoje".
   O publicar.yml (de hora em hora) posta o que venceu.

   Idempotente: se já existe fila do dia, não gera de novo.
   Curadoria (rima, aproximação, história) fica fora de propósito: depende
   de escolha humana e de texto escrito. Continuam opcionais, à mão.

   Uso: node dia-auto.js [--date=AAAA-MM-DD] [--seco] [--feed=19:00] [--story=12:00]
   ============================================================ */

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const RAIZ = __dirname;
const args = process.argv.slice(2);
const flag = (n, d) => { const a = args.find(x => x.startsWith(`--${n}=`)); return a ? a.split('=').slice(1).join('=') : d; };
const SECO = args.includes('--seco');
const CONTA = flag('conta', 'vernissagessp');

const hojeBR = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
const DATA = flag('date', hojeBR());
const [, MES, DIA] = DATA.split('-');

/* Hora variável por dia (decisão de 27/10: sem horário fixo, para o metricas.js medir
   qual janela rende). Sorteio determinístico pela data, em passos de 15 min. Stories
   cedo (quem decide a saída vê de manhã), feed depois. O publicar.yml atrasa até ~15 min. */
function horaDoDia(ini, fim, sal) {
  let h = 0; for (const c of DATA + sal) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const passos = Math.floor((fim - ini) * 4), m = ini * 60 + (h % (passos + 1)) * 15;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
const HORA_STORY = horaDoDia(6.5, 9.5, 's');
const HORA_FEED = horaDoDia(10, 13.5, 'f');
const HORA_REEL = horaDoDia(17, 19.5, 'r');   // Reel à noite: é o horário de rolagem por descoberta
const PASTA = path.join(RAIZ, 'SOCIAL', MES, DIA);
console.log(`horários do dia: stories ${HORA_STORY}, feed ${HORA_FEED}`);
const dow = new Date(DATA + 'T12:00:00Z').getUTCDay();   // 4 = quinta

const rodar = (script, a) => execFileSync(process.execPath, [path.join(RAIZ, script), ...a],
  { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] });

const arquivos = () => (fs.existsSync(PASTA) ? fs.readdirSync(PASTA) : []);

function filaDoDia() {
  const d = path.join(RAIZ, 'fila', CONTA);
  return fs.existsSync(d) ? fs.readdirSync(d).filter(n => n.startsWith(DATA + '_')) : [];
}

const PALETAS = ['escuro', 'tinta', 'papel'];
function post(formato) {
  const p = { data: DATA, formato, ordem: 1, paleta: PALETAS[Number(DIA) % 3], nome: formato };
  if (formato !== 'agenda') p.textura = 0.05;
  if (formato === 'encerra') p.ajustes = { filtro: { fechaEm: 7 } };
  return p;
}

/* Segunda-feira: o feed é o card de editais (radar do site, sem IA). Sem 3 chamadas fechando em 14 dias, cai no fluxo normal. */
function gerarEditais() {
  if (dow !== 1) return null;
  try { rodar('editais-post.js', [`--date=${DATA}`, `--out=${path.relative(RAIZ, PASTA)}`]); }
  catch (e) { console.log('editais: ' + (String(e.stdout || '') + String(e.stderr || '') || e.message).trim().split(String.fromCharCode(10)).slice(-1)[0]); return null; }
  const ok = arquivos().some(x => x.startsWith('editais') && x.endsWith('.png'));
  if (ok) console.log('feed: editais gerado');
  return ok ? 'editais' : null;
}

/* peça escolhida a olho ontem ou amanhã: o robô não emenda outra no dia do lado */
function vizinho() {
  const d = path.join(RAIZ, 'fila', CONTA), dia = k => new Date(Date.parse(DATA + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10);
  return fs.existsSync(d) && fs.readdirSync(d).find(n => /_(atravessa|anonovo|gente)/.test(n) && (n.startsWith(dia(-1)) || n.startsWith(dia(1))));
}

function gerarFeed() {
  const viz = vizinho();
  if (viz) { console.log('feed: descansa hoje por causa de ' + viz); return null; }
  const ed = gerarEditais();
  if (ed) return ed;
  // 'obra' (peça solta) saiu em 07/12/2026: enchia a grade e não trazia ninguém. Sem peça boa, o dia fica sem feed.
  /* 21/12/2026: agenda SÓ na quinta. Antes ela era reserva nos outros dias e saiu 3x seguidas (17, 18 e 19/12),
     quase igual; o Lucas detestou. Sem encerra/estreia boa, o dia fica sem feed (stories seguem). */
  /* 29/12/2026: o robô fica com agenda (quinta) e editais (segunda). Os outros dias são de peça escolhida a olho, direto na fila. */
  const ordem = dow === 4 ? ['agenda'] : [];
  const motivos = [];
  for (const f of ordem) {
    // limpa o que uma tentativa anterior deixou, para a próxima não herdar config
    for (const x of arquivos()) if (x.startsWith(f)) fs.rmSync(path.join(PASTA, x), { force: true });
    const plano = path.join(RAIZ, `.plano-dia-${DATA}.json`);
    fs.writeFileSync(plano, JSON.stringify({ titulo: 'dia-auto ' + DATA, fora: [], posts: [post(f)] }));
    let saida = '';
    try { saida = rodar('semana.js', [`--plano=${plano}`, '--forcar']); }
    catch (e) { saida = String(e.stdout || '') + String(e.stderr || '') || e.message; }
    fs.rmSync(plano, { force: true });
    const png = arquivos().some(x => x.startsWith(f) && x.endsWith('.png'));
    if (png) { console.log(`feed: ${f} gerado`); return f; }
    const falha = (saida.match(/FALHOU\s+.*/) || saida.match(/ABORTADO — .*/) || [saida.replace(/\s+/g, ' ').slice(-300)])[0];
    motivos.push(`${f}: ${falha}`);
    console.log(`feed: ${f} não passou (${falha})`);
  }
  console.log('feed: nenhuma peça passou nas réguas\n  ' + motivos.join('\n  '));
  return null;
}

/* Reel: terça, sexta e domingo. O reel-arte.js (movimento na linguagem do site: abre / fecha / rota) é o principal;
   se ele não achar 3 mostras que passem nas réguas, tenta o reel-auto.js antigo. Falha aqui nunca derruba o dia. */
const DIAS_REEL = [];   // pausado em 30/11/2026 a pedido do Lucas (média 1,2 curtida); era [2, 5, 0]
function gerarReel() {
  if (!DIAS_REEL.includes(dow)) return;
  const ja = filaDoDia().some(n => /reel/.test(n));
  if (ja) return;
  for (const script of ['reel-arte.js', 'reel-auto.js']) {
    try { console.log(rodar(script, [`--date=${DATA}`, '--fila', `--quando=${flag('reel', HORA_REEL)}`])); return; }
    catch (e) { console.log(script + ': ' + (String(e.stdout || '') + String(e.stderr || '') || e.message).trim().split(String.fromCharCode(10)).slice(-2).join(' | ')); }
  }
}

function gerarStories() {
  try { rodar('stories.js', [`--date=${DATA}`, '--max=4', '--com-imagem']); }
  catch (e) { console.log('stories: ' + String(e.stdout || e.message).trim().split('\n').pop()); }
  console.log(`pngs na pasta do dia: ${arquivos().filter(x => x.endsWith('.png')).length}`);
}

/* Fatos da mostra que o Claude vai usar na legenda: só o que está na base. */
function fatos(f) {
  const post = (() => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'SOCIAL', 'POSTADAS.json'), 'utf8')); } catch (e) { return {}; } })();
  const d = require('./rima.js').carregarDados();
  const chaves = Object.keys(post).filter(k => post[k] === DATA);
  const itens = chaves.map(k => {
    const e = d.expos.find(x => x.t + '|' + x.v === k); if (!e) return null;
    const v = d.venues.find(x => x.name === e.v) || {};
    return { titulo: e.t, artista: e.a || null, casa: e.v, instagram_da_casa: v.ig ? '@' + v.ig : null,
             bairro: v.b || null, endereco: v.addr || null, horarios: (v.ing && v.ing.obs) || null,
             abre: e.ini || null, fecha: e.fim || null, descricao: e.d || null, credito_da_foto: e.cred || null };
  }).filter(Boolean);
  fs.writeFileSync(path.join(PASTA, '_feed.json'), JSON.stringify({ data: DATA, formato: f, mostras: itens }, null, 2));
  return itens.length;
}

/* Fase 1: gera feed e stories. Deixa _feed.json para o Claude legendar. */
function fase1() {
  const feed = gerarFeed();
  gerarStories();
  if (feed) {
    // tira o que sobrou de tentativas que não foram a escolhida
    for (const x of arquivos())
      if (x.endsWith('.png') && !x.startsWith(feed) && !x.startsWith('story')) fs.rmSync(path.join(PASTA, x), { force: true });
    if (feed !== 'editais') {
      const n = fatos(feed); console.log(`feed ${feed}: ${n} mostra(s) nos fatos`);
      /* legenda por regra (legenda-regra.js), sem IA: só o que está na base; sem fatos suficientes, o feed fica sem legenda e não sai */
      if (!arquivos().some(x => /-LEGENDA.md$/.test(x))) { try { console.log(rodar('legenda-regra.js', [path.join(path.relative(RAIZ, PASTA), '_feed.json')])); } catch (e) { console.log('legenda: ' + String(e.stdout || e.message).trim().split(String.fromCharCode(10)).pop()); } }
      /* 07/12/2026: feed sem Collab de casa pequena não sai (o alcance sem Collab é ~10 pessoas). Agenda passa se tiver ao menos uma. */
      const leg = arquivos().find(x => /-LEGENDA.md$/.test(x));
      if (leg) {
        const bloco = fs.readFileSync(path.join(PASTA, leg), 'utf8').split(/\n---\s*\nConvidar como Collab[^\n]*\n/)[1] || '';
        const ok = require('./collab.js').pequenos((bloco.match(/@[\w.]+/g) || []));
        /* 29/12/2026: Collab ajuda, mas não trava mais (o feed parou oito dias por causa disso) */
        console.log(`feed ${feed}: Collab com ${ok.map(h => '@' + h).join(' ') || 'ninguém'}`);
      }
    }
  }
  return feed;
}

/* Fase 2: enfileira. Feed sem legenda não sai (melhor sem do que sem texto). */
function fase2(temStory, temFeed) {
  const enf = (so, q) => {
    try { console.log(rodar('publicar.js', ['enfileirar', DATA, `--conta=${CONTA}`, `--so=${so}`, `--quando=${q}`])); }
    catch (e) { console.log(`enfileirar ${so}: ` + String(e.stderr || e.message).trim().split('\n').pop()); }
  };
  if (!temStory) enf('story', flag('story', HORA_STORY));
  const comLegenda = arquivos().some(x => /-LEGENDA.md$/.test(x));
  const temPngFeed = arquivos().some(x => x.endsWith('.png') && !x.startsWith('story'));
  if (!temFeed && temPngFeed && comLegenda) enf('feed', flag('feed', HORA_FEED));
  else if (!temFeed) console.log('AVISO: sem feed hoje (sem peça ou sem legenda)');
  if (!filaDoDia().length) { console.log('nada entrou na fila'); process.exit(1); }
}

(function principal() {
  const fase = flag('fase', 'tudo');
  console.log(`dia-auto ${DATA} (dow ${dow}) fase=${fase}${SECO ? ' [seco]' : ''}`);
  const ja = filaDoDia();
  const temFeed = ja.some(n => !/story|reel|detalhes/.test(n) || /afundo/.test(n) && dow === 3);
  const temStory = ja.some(n => /story/.test(n));
  const temReel = ja.some(n => /reel/.test(n)), querReel = DIAS_REEL.includes(dow) && !temReel;
  if (temFeed && temStory && !querReel) { console.log(`fila do dia já existe (${ja.length}): nada a fazer`); return; }
  if (SECO) { console.log('seco: pararia aqui'); return; }
  if (fase === 'gerar' || fase === 'tudo') { if (!temFeed) fase1(); else if (!temStory) gerarStories(); gerarReel(); }
  if (fase === 'enfileirar' || fase === 'tudo') fase2(temStory, temFeed);
})();
