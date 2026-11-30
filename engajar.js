#!/usr/bin/env node
/**
 * engajar.js — a lista da semana de quem comentar, na mão.
 *
 * POR QUE ISTO EXISTE
 * Em 25/09/2026 o Lucas perguntou se dava para automatizar curtir, seguir e
 * comentar "como se fosse ele". Não: é exatamente o que o Instagram pune
 * (bloqueio de ação, alcance derrubado, suspensão), e não se opera a conta
 * de ninguém em massa. O que funciona é o mesmo gesto feito à mão, com as
 * pessoas certas, uns dez minutos por dia. Este script decide quem são as
 * pessoas certas; quem comenta é o Lucas.
 *
 * QUEM ENTRA, EM ORDEM
 *   1. casas que vão aparecer nos nossos posts desta semana — comentar antes
 *      do post sair e convidar como Collab no dia;
 *   2. casas com abertura nos próximos 7 dias — comentar no anúncio;
 *   3. casas que só divulgam no Instagram (`soIG`) — seguir e ligar
 *      notificação: a agenda delas só existe ali.
 * Cada linha traz um fato da base para puxar conversa. Comentário genérico
 * ("🔥", "incrível") não gera nada; pergunta concreta gera resposta.
 *
 * Saída: SOCIAL/ENGAJAR-<data>.md (gitignored). Não abre Instagram, não
 * manda nada para ninguém.
 *
 * Uso: node engajar.js [--date=2026-09-28] [--dias=7]
 */

'use strict';
const fs = require('fs');
const path = require('path');
const { carregarDados, RAIZ, tituloCurto, autoria } = require('./rima.js');

const argv = process.argv.slice(2);
const flag = (n, d) => { const a = argv.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : d; };
const hoje = flag('date', new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));
const DIAS = Number(flag('dias', '7'));
const soma = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const fimJanela = soma(hoje, DIAS);
const curto = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
const lerJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };

/* Um fato da base para abrir conversa: a primeira frase do campo d, se ela
   diz alguma coisa. "Exposição individual." não diz. */
function gancho(e) {
  /* a frase que diz algo da obra; curadoria e endereço ficam por último. "Av." não é fim de frase */
  const fr = String(e.d || '').split(/(?<=[a-zà-ÿ0-9]{3}\.)\s/).map(x => x.trim()).filter(x => x.length >= 40);
  const d = fr.find(x => !/^(curadoria|abertura|entrada)|\bsede\b|unidade/i.test(x)) || fr[0] || '';
  if (d.length < 40) return autoria(e) ? 'pergunte sobre o trabalho de ' + autoria(e) + ' que está na mostra' : 'pergunte o que motivou a mostra';
  return d.length > 170 ? d.slice(0, 167) + '…' : d;
}

function principal() {
  const D = carregarDados();
  const V = {}; D.venues.forEach(v => V[v.name] = v);
  const postadas = lerJSON(path.join(RAIZ, 'SOCIAL', 'POSTADAS.json'), {});
  const vistos = new Set();
  const linhas = { nossos: [], aberturas: [], soIG: [] };

  /* 1. o que sai nos nossos posts na janela (POSTADAS guarda a data do post) */
  Object.entries(postadas).filter(([k, d]) => !k.startsWith('_') && d >= hoje && d <= fimJanela)
    .sort((a, b) => a[1].localeCompare(b[1])).forEach(([k, d]) => {
      const casa = k.slice(k.indexOf('|') + 1), titulo = k.slice(0, k.indexOf('|'));
      const v = V[casa], e = D.expos.find(x => x.t === titulo && x.v === casa);
      if (!v || !v.ig || vistos.has(v.ig)) return;
      vistos.add(v.ig);
      linhas.nossos.push({ v, quando: 'antes de ' + curto(d), acao: 'comente no último post deles; no dia ' + curto(d) + ', convide como Collab',
        fato: e ? gancho(e) : '' });
    });

  /* 2. aberturas na janela */
  D.expos.filter(e => e.ini && e.ini >= hoje && e.ini <= fimJanela && V[e.v] && V[e.v].ig)
    .sort((a, b) => a.ini.localeCompare(b.ini)).forEach(e => {
      const v = V[e.v];
      if (vistos.has(v.ig)) return;
      vistos.add(v.ig);
      linhas.aberturas.push({ v, quando: 'até ' + curto(soma(e.ini, -1)), acao: 'comente no anúncio de ' + tituloCurto(e) + ' (abre ' + curto(e.ini) + ')',
        fato: gancho(e) });
    });

  /* 3. casas só-Instagram, as que ainda não entraram acima */
  D.venues.filter(v => v.soIG && v.ig && !vistos.has(v.ig)).forEach(v => {
    vistos.add(v.ig);
    linhas.soIG.push({ v, quando: 'uma vez', acao: 'siga e ligue a notificação de posts', fato: v.info || '' });
  });

  const bloco = (titulo, l, nota) => !l.length ? '' :
    '## ' + titulo + ' (' + l.length + ')\n\n' + (nota ? nota + '\n\n' : '') +
    l.map(x => '- [ ] **@' + x.v.ig + '** — ' + x.v.name + ' · ' + x.quando + '\n  ' + x.acao + (x.fato ? '\n  gancho: ' + x.fato : '') +
               '\n  https://www.instagram.com/' + x.v.ig + '/').join('\n') + '\n\n';

  const total = linhas.nossos.length + linhas.aberturas.length;
  let s = '# Engajar — ' + curto(hoje) + ' a ' + curto(fimJanela) + '\n\n';
  s += 'Dez minutos por dia, na mão. ' + total + ' contas para comentar esta semana (~' + Math.ceil(total / 5) + ' por dia útil), mais as só-Instagram para seguir.\n\n';
  s += 'Regra do comentário: uma pergunta ou observação concreta sobre a obra, com o fato do "gancho". Nada de emoji solto. ' +
       'Não comente em tudo no mesmo minuto — o Instagram lê rajada como robô.\n\n';
  s += bloco('Vão aparecer nos nossos posts', linhas.nossos, 'Comentar antes cria o contato; o convite de Collab no dia do post vira aceite mais fácil.');
  s += bloco('Abrem nos próximos dias', linhas.aberturas, 'Quem comenta no anúncio da abertura aparece para o público da casa na semana em que ele está mais atento.');
  s += bloco('Só divulgam no Instagram', linhas.soIG, 'A agenda destas casas só existe ali (a raspagem de quarta também lê). São também os leads do serviço de sites.');
  const saida = path.join(RAIZ, 'SOCIAL', 'ENGAJAR-' + hoje + '.md');
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, s);
  console.log(linhas.nossos.length + ' dos nossos posts · ' + linhas.aberturas.length + ' aberturas · ' + linhas.soIG.length + ' só-Instagram -> ' + path.relative(RAIZ, saida));
}

/* --dia: 10 contas para hoje, rodízio sem repetir em 14 dias, com fato para puxar conversa e o direct das casas da fila.
   Grava SOCIAL/ENGAJAR-HOJE.md (fora do git) e a memória em SOCIAL/ENGAJADAS.json. Quem comenta é o Lucas. */
function doDia() {
  const D = carregarDados(), V = {}; D.venues.forEach(v => V[v.name] = v);
  const memF = path.join(RAIZ, 'SOCIAL', 'ENGAJADAS.json'), mem = lerJSON(memF, {});
  const fila = path.join(RAIZ, 'fila', 'vernissagessp');
  const proximos = fs.readdirSync(fila).map(d => lerJSON(path.join(fila, d, 'post.json'), null)).filter(p => p && p.status === 'aprovado' && p.quando.slice(0, 10) >= hoje).sort((a, b) => a.quando.localeCompare(b.quando));
  const cand = D.expos.filter(e => V[e.v] && V[e.v].ig && e.ini && (!e.fim || e.fim >= hoje) && e.d && e.d.length > 50).map(e => {
    const ig = V[e.v].ig, idade = Math.round((Date.parse(hoje) - Date.parse(e.ini)) / 864e5), fim = e.fim ? Math.round((Date.parse(e.fim) - Date.parse(hoje)) / 864e5) : 99;
    const nossa = proximos.some(p => p.legenda.includes('@' + ig));
    return { e, v: V[e.v], ig, nota: (nossa ? 100 : 0) + (idade <= 0 ? 60 : idade <= 7 ? 40 : idade <= 21 ? 20 : 0) + (fim <= 7 ? 25 : 0) + (V[e.v].tipo === 'galeria' ? 10 : 0), idade, fim, nossa };
  }).filter(x => !mem[x.ig] || (Date.parse(hoje) - Date.parse(mem[x.ig])) / 864e5 >= 14 || mem[x.ig] === hoje).sort((a, b) => b.nota - a.nota);
  const vistos = new Set(), lista = cand.filter(x => !vistos.has(x.ig) && vistos.add(x.ig)).slice(0, 10);
  let s = '# Hoje, ' + curto(hoje) + '\n\n15 minutos, na mão, um de cada vez. Comentário curto, sobre a obra, nunca emoji solto.\n\n';
  lista.forEach((x, i) => {
    const q0 = autoria(x.e), q = q0 && !q0.split(/,| e /).every(n => tituloCurto(x.e).toLowerCase().includes(n.trim().toLowerCase())) ? q0 : '';
    const por = x.nossa ? 'sai no nosso perfil' : x.idade <= 0 ? 'abre agora' : x.idade <= 21 ? 'abriu há ' + x.idade + ' dias' : x.fim <= 7 ? 'fecha em ' + x.fim + ' dias' : 'em cartaz';
    s += (i + 1) + '. **@' + x.ig + '** ' + tituloCurto(x.e) + (q ? ', ' + q : '') + ' (' + por + ')\n   fato: ' + gancho(x.e) + '\n   https://www.instagram.com/' + x.ig + '/\n';
    mem[x.ig] = hoje;
  });
  const dms = proximos.map(p => ({ p, igs: [...new Set((p.legenda.match(/@[\w.]+/g) || []).map(t => t.slice(1).replace(/\.$/, '')))] })).filter(x => x.igs.length);
  if (dms.length) { s += '\n## Direct para as casas da fila\n\n'; dms.forEach(({ p, igs }) => { s += '**@' + igs[0] + '** (post de ' + curto(p.quando.slice(0, 10)) + ')\n> Oi, tudo bem? Sou o Lucas, do Vernissages SP, um guia independente de exposições em São Paulo. ' + (p.quando.slice(0, 10) === hoje ? 'Hoje' : 'Dia ' + curto(p.quando.slice(0, 10))) + ' sai no nosso perfil um post sobre a exposição de vocês. Posso convidar vocês como colaboradores? Aí o post aparece também no perfil de vocês. Se preferirem outra imagem, eu troco.\n\n'; }); }
  fs.writeFileSync(path.join(RAIZ, 'SOCIAL', 'ENGAJAR-HOJE.md'), s);
  fs.writeFileSync(memF, JSON.stringify(mem, null, 2) + '\n');
  console.log(s);
}

argv.includes('--dia') ? doDia() : principal();
