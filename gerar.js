/* ============================================================
   VERNISSAGES SP — GERADOR DE ACERVO E PÁGINAS ESTÁTICAS
   Roda no GitHub Actions a cada push em dados.js (e uma vez por dia).
   Lê dados.js + acervo.json e escreve:
     acervo.json      banco acumulado (nunca perde mostra nem artista)
     m/<slug>.html    uma página por exposição
     a/<slug>.html    uma página por artista
     arquivo.html     índice de todas as mostras (em cartaz + encerradas)
     artistas.html    índice de artistas
     sitemap.xml, robots.txt
   Não depende de nada além do Node.
   ============================================================ */
const fs = require('fs');
const path = require('path');

const RAIZ = process.cwd();
const SITE = 'https://vernissagessp.com.br', BR = 'https://vernissages.com.br'; /* Editais, Para galerias e Para artistas moram no nacional (nacional.js) */
const HOJE = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); // fuso de SP

/* ---------- carrega dados.js ---------- */
function carregarDados() {
  const src = fs.readFileSync(path.join(RAIZ, 'dados.js'), 'utf8');
  const win = {};
  new Function('window', src)(win);
  return win.DATA;
}

/* ---------- utilidades ---------- */
const slug = s => (s || '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/&/g, ' e ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80);

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const dataBR = d => d ? d.split('-').reverse().join('/') : '';
const MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const dataLonga = d => { if (!d) return ''; const [y, m, dd] = d.split('-'); return `${+dd} de ${MES[+m - 1]} de ${y}`; };
const artistasDe = e => (e.a || '').split(',').map(s => s.trim()).filter(Boolean);
/* corta sem partir palavra */
const corta = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const c = s.slice(0, n); return c.slice(0, c.lastIndexOf(' ')).replace(/[,;:.\-—]$/, '') + '…'; };

/* ---------- acervo acumulado ---------- */
function carregarAcervo() {
  const p = path.join(RAIZ, 'acervo.json');
  if (!fs.existsSync(p)) return { expos: [], artistas: {}, venues: {} };
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch (e) { console.error('acervo.json ilegivel, recomecando:', e.message); return { expos: [], artistas: {}, venues: {} }; }
}

/* a mesma mostra registrada duas vezes (outro título, outra língua ou casa errada). Fica a outra. Conferido em 23/12/2026 */
const DUPLICADAS = new Set(['fascination-and-affection-coletiva--galeria-nara-roesler', 'mensageiro-da-manha--almeida-e-dale', 'abstencoes-uma-miragem-mas-permanente--almeida-e-dale',
  'para-criancas-experiencias-com-a-arte-desde-1968--pinacoteca-de-sao-paulo', 'a-fibra-que-conduz-ao-significado--espaco-republica', 'longitudes--galeria-marilia-razuk',
  'tragico-suburbio-paulo-pedro-leal--pinacoteca-de-sao-paulo',
  'sintese-arte-e-tecnologia--itau-cultural']);   // a Síntese foi no Museu do Amanhã, no Rio, não em São Paulo
function mesclarAcervo(acervo, DATA) {
  const idx = new Map(acervo.expos.map(e => [e.id, e]));
  let novas = 0, atualizadas = 0;

  DATA.expos.forEach(e => {
    const v = DATA.venues.find(x => x.name === e.v);
    if (!v) return;
    const id = slug(e.t) + '--' + slug(e.v);
    const reg = {
      id, t: e.t, a: e.a || '', v: e.v, ini: e.ini, fim: e.fim || null, d: e.d || '',
      img: e.img || (idx.get(id) && idx.get(id).img) || '', cred: e.cred || (idx.get(id) && idx.get(id).cred) || '',
      bairro: v.b, zona: v.z, addr: v.addr, tipo: v.tipo,
      site: v.site || '', ig: v.ig || '',
      visto: HOJE
    };
    if (e.junto) reg.junto = e.junto;
    const antigo = idx.get(id);
    if (!antigo) { acervo.expos.push(reg); idx.set(id, reg); novas++; }
    else {
      const mudou = ['t','a','ini','fim','d','img','bairro','zona','addr','site','ig']
        .some(k => antigo[k] !== reg[k] && reg[k]);
      if (mudou) atualizadas++;
      Object.assign(antigo, reg, { primeiroRegistro: antigo.primeiroRegistro || antigo.visto });
    }
  });

  /* mostra que trocou de casa no dados.js (endereço corrigido): o registro antigo sai, senão aparece duas vezes */
  const novo = new Map(DATA.expos.map(e => [e.t + '|' + e.ini, slug(e.t) + '--' + slug(e.v)])), atuais = new Set(DATA.expos.map(e => slug(e.t) + '--' + slug(e.v)));   // a mesma mostra pode estar em duas casas
  const velhas = new Set(acervo.expos.filter(e => { const n = novo.get(e.t + '|' + e.ini); return DUPLICADAS.has(e.id) && !atuais.has(e.id) || n && n !== e.id && !atuais.has(e.id); }).map(e => e.id));
  if (velhas.size) {
    acervo.expos = acervo.expos.filter(e => !velhas.has(e.id));
    Object.values(acervo.artistas || {}).forEach(a => { a.mostras = a.mostras.filter(m => !velhas.has(m)); });
    velhas.forEach(id => fs.rmSync(path.join(RAIZ, 'm', id + '.html'), { force: true }));
    console.log('trocaram de casa: ' + [...velhas].join(', '));
  }

  acervo.artistas = acervo.artistas || {};
  acervo.expos.forEach(e => {
    artistasDe(e).forEach(nome => {
      const k = slug(nome);
      const at = acervo.artistas[k] || { nome, mostras: [] };
      at.nome = nome;
      if (!at.mostras.includes(e.id)) at.mostras.push(e.id);
      acervo.artistas[k] = at;
    });
  });

  acervo.venues = acervo.venues || {};
  DATA.venues.forEach(v => { acervo.venues[slug(v.name)] = { name: v.name, addr: v.addr, b: v.b, z: v.z, tipo: v.tipo, site: v.site || '', ig: v.ig || '', info: v.info || '' }; });

  acervo.atualizado = HOJE;
  return { novas, atualizadas };
}

/* ---------- template base ---------- */
/* A casca das páginas (CSS, cabeçalho, rodapé, recorte de margem das imagens) mora no site.js. */
/* Fontes dos editais, na página do robô: saem das mesmas listas que o radar varre, então não divergem. */
const FONTES_EDITAIS = (() => {
  const lj = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8')); } catch (_) { return d; } };
  const sites = (lj('radar/fontes-sites.json', { fontes: [] }).fontes || []).map(f => [f.nome, f.url]);
  const noticias = [['Dasartes', 'https://dasartes.com.br'], ['Prêmio PIPA', 'https://www.premiopipa.com'], ['seLecT', 'https://www.select.art.br'], ['ArteBrasileiros', 'https://artebrasileiros.com.br'], ['Arte Que Acontece', 'https://artequeacontece.com.br'], ['Sesc SP', 'https://www.sescsp.org.br']];
  const ig = (lj('radar/perfis-ig.json', { perfis: [] }).perfis || []).map(p => ['@' + p.ig, 'https://instagram.com/' + p.ig]);
  const plataformas = [['apoio.art', 'https://apoio.art/'], ['Res Artis', 'https://www.resartis.org/open-calls/']];
  return { sites: [...new Map([...sites, ...noticias, ...plataformas].map(x => [x[0], x])).values()], ig };
})();
const { pagina, rc } = require('./site.js')(SITE, esc);

/* ---------- datas e estado ---------- */
const MESC = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
/* o guia começou em 2026: mostra que abriu antes e ainda estava em cartaz conta no ano em que entrou (23/12/2026) */
const COMECO = '2026';
const anoGuia = e => { const y = (e.ini || '').slice(0, 4); return y > COMECO ? y : COMECO; };
const dCurta = d => d ? `${+d.slice(8, 10)} ${MESC[+d.slice(5, 7) - 1]}${d.slice(0, 4) !== HOJE.slice(0, 4) ? ' ' + d.slice(0, 4) : ''}` : '';
const difDias = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5);

function estado(e) {
  if (e.ini > HOJE) return { k: 'soon', txt: 'ABRE EM BREVE' };
  if ((e.fim || e.sai) && (e.fim || e.sai) < HOJE) return { k: 'off', txt: 'ENCERRADA' };
  return { k: 'on', txt: 'EM CARTAZ' };
}
/* "fecha em 12 dias", "abre amanhã", "encerrada" */
function situacao(e) {
  if (e.ini > HOJE) { const n = difDias(HOJE, e.ini); return n === 1 ? 'abre amanhã' : `abre em ${n} dias`; }
  if (e.fim && e.fim < HOJE) return 'encerrada';
  if (!e.fim) return 'em cartaz · encerramento não divulgado';
  const n = difDias(HOJE, e.fim);
  return n <= 0 ? 'último dia' : n === 1 ? 'fecha amanhã' : n <= 7 ? `últimos dias · fecha em ${n} dias` : `em cartaz · fecha em ${n} dias`;
}
const { horarioTxt, estadoCasa } = require('./horarios.js');
/* foto que aparece quando o link é compartilhado: a obra, não o cartaz genérico do site */
const fotoOg = (...l) => { for (const e of l) { const n = e && e.img && 'img/o/' + path.basename(e.img) + '.jpg'; if (n && fs.existsSync(path.join(__dirname, n))) return `${SITE}/${encodeURI(n)}`; } return ''; };
const { cartao, cartaoDe, gravar: gravarCartoes } = require('./cartoes.js');
/* cartão da página (cartoes.js); enquanto não foi desenhado, vale a foto */
const cart = (id, spec, ...l) => { const c = cartao(id, { logo: 'Vernissages SP', ...spec, fotos: [...new Set(l.filter(e => e && e.img && fs.existsSync(path.join(__dirname, e.img))).map(e => e.img))].slice(0, spec.vez == null ? 6 : 24) }); return c ? `${SITE}/${c}` : fotoOg(...l); };
/* obras para os cartões gerais: destaques já escolhidos à mão e ainda em cartaz; trocam uma vez por semana */
let vitrine = [];
/* foto leve (miniaturas.js), se já existir; a original segue no og:image */
const leveUrl = (e, d) => { if (e && e.src) return e.src + (d === 'p' ? '-p.webp' : '.webp'); /* mostra de fora de São Paulo (brasil.js) */ const m = /^\/?img\/([^\/]+)$/.exec(String(e.img || '')); return m && fs.existsSync(path.join(RAIZ, 'img', d, m[1] + '.webp')) ? `${SITE}/img/${d}/${m[1]}.webp` : imgUrl(e); };
const imgUrl = e => e && e.img ? `${SITE}/${String(e.img).replace(/^\//, '')}` : '';

/* uma linha de mostra (acervo, páginas de artista e de espaço) */
function itemMostra(m, extra) {
  const st = estado(m);
  const arts = artistasDe(m);
  const periodo = m.fim ? `${dCurta(m.ini)} → ${dCurta(m.fim)}` : `desde ${dCurta(m.ini)}`;
  return `<li class="${st.k}" data-s="${st.k}" data-y="${anoGuia(m)}" data-v="${esc((m.juntas || [m]).map(x => slug(x.v)).join(' '))}" data-b="${esc((m.t + ' ' + (m.a || '') + ' ' + m.v + ' ' + (m.bairro || '')).toLowerCase())}">
${m.img ? `<a class="thl" href="${linkMostra(m)}">${rc(leveUrl(m, 'p'), 'th')}</a>` : ''}
<div class="tx">
<a class="t" href="${linkMostra(m)}">${esc(titCurto(m))}</a>
${quemMostra(m) ? `<div class="l2">${esc(quemMostra(m))}</div>` : ''}
<div class="l3">${linkCasas(m)}<br>${quandoCurto(m)}${extra || ''}</div>
</div>
</li>`;
}

/* ---------- casa: endereço que abre a rota, ícones de site e Instagram ---------- */
const ICO = {
  site: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.8 2.8 2.8 16.2 0 19M12 2.5c-2.8 2.8-2.8 16.2 0 19"/></svg>`,
  ig: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>`
};
const ICO2 = {
  zap: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.7-5A9 9 0 1 1 8.2 19.3z"/><path d="M9 8.6c0 3.4 3 6.4 6.4 6.4l.6-1.9-2-1-1 1c-1.2-.5-1.9-1.2-2.4-2.4l1-1-1-2z" fill="currentColor" stroke="none"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3 6.5l9 7 9-7"/></svg>`
};
const rotaUrl = (nome, addr, cid) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(nome + ', ' + String(addr || '').replace(' ~', '') + ', ' + (cid || 'São Paulo'))}`;
const endLink = (nome, addr, cid) => `<a class="end" href="${rotaUrl(nome, addr, cid)}" target="_blank" rel="noopener" title="Como chegar">${esc(String(addr).replace(' ~', ''))}</a>`;
const icones = (x, cls) => (x.site ? `<a class="${cls}" href="${esc(x.site)}" target="_blank" rel="noopener" aria-label="Site" title="Site">${ICO.site}</a>` : '') + (x.ig ? `<a class="${cls}" href="https://instagram.com/${esc(x.ig)}" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram">${ICO.ig}</a>` : '');

/* título sem o " — Artista", que vai na linha de baixo */
const titCurto = e => e.t.split(' — ')[0];
const quemMostra = e => { const a = artistasDe(e).filter(n => !titCurto(e).includes(n) && !/^coletiva$/i.test(n)); return a.length > 5 ? a.slice(0, 5).join(', ') + ` e mais ${a.length - 5}` : a.join(', ') || e.t.split(' — ').slice(1).filter(x => !/^(coletiva|individual)$/i.test(x)).join(', '); };
const linkMostra = e => e.url || `${SITE}/m/${e.junto || e.id}.html`;
/* uma mostra em duas casas (campo junto, igual nas duas linhas do dados.js): o acervo guarda as duas, para a página de cada casa,
   mas no resto do site ela é uma só, em m/<junto>.html. A primeira linha manda na foto e no texto */
const JUNTAS = {};
const montaJuntas = l => l.filter(e => e.junto).forEach(e => { const j = JUNTAS[e.junto] = JUNTAS[e.junto] || { ...e, id: e.junto, juntas: [] }; j.juntas.push(e); j.v = j.juntas.map(x => x.v).join(' × '); j.bairro = [...new Set(j.juntas.map(x => x.bairro))].join(' e '); });
const unir = l => { const ja = new Set(); return l.flatMap(e => !e.junto || e.juntas ? [e] : ja.has(e.junto) ? [] : (ja.add(e.junto), [JUNTAS[e.junto]])); };
const linkCasas = m => (m.juntas || [m]).map(x => linkCasa(x.v)).join(' × ');
const trilhoMostras = l => `<div class="cz-r">${l.map(([e, sub]) => `<a href="${linkMostra(e)}">${e.img ? rc(leveUrl(e, 'p')) : ''}<b>${esc(titCurto(e))}</b>${quemMostra(e) ? `<em>${esc(quemMostra(e))}</em>` : ''}<span>${esc(sub)}</span></a>`).join('')}</div>`;
/* em cartaz primeiro, com foto primeiro, depois as que já fecharam */
/* texto curto que termina em fim de frase, sem reticências quando dá */
const frases = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const c = s.slice(0, n + 1), i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('.') === n ? n : -1); return i > 60 ? c.slice(0, i + 1) : corta(s, n); };
const vaiAo = l => [...l].sort((a, b) => (estado(a).k === 'off') - (estado(b).k === 'off') || !a.img - !b.img || (b.ini || '').localeCompare(a.ini || ''));
const quandoCurto = e => e.ini > HOJE ? `Abre em ${dataLonga(e.ini)}` : estado(e).k === 'off' ? anoGuia(e) : e.ql ? e.ql : e.fim ? `Até ${dataLonga(e.fim)}` : 'Em cartaz';
const secao = (t, c) => `<section class="cz-g"><h2>${t}</h2>${c}</section>`;
const horasDl = v => { const h = (horarioTxt(v) || '').split(/;\s*/).filter(Boolean).map(x => { const m = x.match(/^([^\d,]+(?:,[^\d,]+)*),\s*(.+)$/); return m ? [m[1], m[2]] : [x, '']; });
  return h.length ? `<dl>${h.map(([d, x]) => `<dt>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</dt><dd>${esc(x)}</dd>`).join('')}</dl>` : ''; };

/* vizinhas em texto, sem foto: casa ou mostra com pouca coisa não pode ter mais obra dos outros do que dela (Lucas, 28/12/2026) */
const pertinho = (l, cl) => l.length ? `<div class="pt${cl ? ' ' + cl : ''}"><h3>Aqui perto</h3><ul>${l.map(x => `<li><a href="${linkMostra(x.e)}"><b>${km(x.d)}</b><span>${esc(x.o.name)}</span><span>${esc(x.e.t.split(' — ')[0])}</span></a></li>`).join('')}</ul></div>` : '';
const pertoDaMostra = (e, outras, acervo, casas) => { const v = casas.find(x => e.cid ? x.br.id === e.casa : x.name === e.v); return outras.length < 2 && v ? vizinhas(v, acervo, casas).slice(0, 3) : []; };
/* segundo ato da página da mostra: a casa, em preto de ponta a ponta. O nome é o título e leva à página dela;
   embaixo, as outras mostras de lá ou, se não houver, quem é a casa. */
const atoDaCasa = (e, outras, acervo, casas, perto) => {
  const f = !e.cid && INFO[e.v] || {}, pg = e.cid ? `${SITE}/casa/${e.casa}.html` : temPagina.has(e.v) ? `${SITE}/casa/${slug(e.v)}.html` : '', abertas = outras.filter(x => estado(x).k !== 'off').length;
  const rot = !outras.length ? '' : abertas ? 'Outras exposições na casa' : 'Já passou por aqui';
  const nome = pg ? `<a href="${pg}">${esc(e.v)}</a>` : esc(e.v);
  return `<section class="mc">
<h2 style="--l:${Math.max(4, e.v.length)}">${nome}</h2>
<div class="mc-i"><p>${rot || esc(f.txt || '')}</p>${pg ? `<a class="mc-v" href="${pg}">Ver a casa</a>` : ''}</div>
${outras.length ? trilhoMostras(outras.map(x => [x, quandoCurto(x)])).replace('class="cz-r"', () => `class="cz-r${outras.length === 1 && outras[0].img ? ' um' : ''}"`) : ''}
${pertinho(perto, 'l')}
</section>`;
};

/* ---------- páginas de exposição ---------- */
/* mostras.json: a mostra contada por inteiro. Chave: id (SP) ou arq (fora).
   abre: a frase grande; p: dois parágrafos; art: [nome, quem é]; f: fotos, a primeira é a de abertura; cred; e: entrada; h: horário (só fora de SP) */
const MOSTRAS = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'mostras.json'), 'utf8')); } catch (e) { return {}; } })();
/* Página de artista só para quem tem o que mostrar: duas mostras ou mais, um texto ou obras próprias. Com uma mostra só, ela seria a página da
   mostra com outro nome em cima; o nome leva direto à mostra (Lucas, 28/12/2026). UMA: artista -> a única mostra dele. Preenchido no main() */
let UMA = {};
const temPagArt = k => !UMA[k], urlArt = k => UMA[k] ? linkMostra(UMA[k]) : `${SITE}/a/${k}.html`;
/* aqui: id da mostra desta página; o nome não vira link para a própria página */
const linkArt = (n, aqui, attr, dentro) => { const k = slug(n); return UMA[k] && UMA[k].id === aqui ? dentro || esc(n) : `<a href="${urlArt(k)}"${attr || ''}>${dentro || esc(n)}</a>`; };
/* carrossel: uma foto por vez, cortada para encher o quadro; o clique abre inteira. Passa sozinho até alguém mexer.
   Legenda e setas ficam embaixo, nunca sobre a obra */
const carrossel = (l, alt) => `<div class="ca" role="region" aria-roledescription="carrossel" aria-label="Fotos da mostra"><div class="ca-t">${l.map((f, i) => `<figure><button type="button" class="pf-z" aria-label="Ver a foto inteira"><img src="${SITE}/${esc(f.img)}" width="${f.w}" height="${f.h}" alt="${esc(f.l || alt)}"${f.pos ? ` style="object-position:${esc(f.pos)}"` : ''}${i ? ' loading="lazy"' : ' fetchpriority="high"'}></button><figcaption>${esc(f.l || '')}</figcaption></figure>`).join('')}</div>
<div class="ca-b"><p></p><span></span><button type="button" data-n="-1" aria-label="Foto anterior">←</button><button type="button" data-n="1" aria-label="Próxima foto">→</button></div></div>`;
const CARRO_JS = `<script>
(function(){
var c=document.querySelector('.ca'); if(!c)return; var t=c.querySelector('.ca-t'),f=[].slice.call(t.children),b=c.querySelector('.ca-b'),i=0,vivo=!matchMedia('(prefers-reduced-motion:reduce)').matches,r;
function diz(){ b.querySelector('p').textContent=f[i].querySelector('figcaption').textContent; b.querySelector('span').textContent=(i+1)+'/'+f.length; var p=f[(i+1)%f.length].querySelector('img'); p.loading='eager'; }
function vai(n,seco){ i=(n+f.length)%f.length; t.scrollTo({left:i*t.clientWidth,behavior:seco||!i||i===f.length-1&&n<0?'auto':'smooth'}); diz(); }
b.addEventListener('click',function(e){ var q=e.target.closest('button'); if(q){ vivo=false; vai(i+Number(q.dataset.n)); } });
['pointerdown','wheel','keydown'].forEach(function(n){ t.addEventListener(n,function(e){ if(n!=='wheel'||Math.abs(e.deltaX)>Math.abs(e.deltaY))vivo=false; },{passive:true}); });
t.addEventListener('scroll',function(){ clearTimeout(r); r=setTimeout(function(){ var n=Math.round(t.scrollLeft/t.clientWidth); if(n!==i){ i=n; diz(); } },90); },{passive:true});
addEventListener('resize',function(){ vai(i,true); });
setInterval(function(){ if(vivo&&!document.hidden&&!c.matches(':hover,:focus-within')&&!document.querySelector('dialog[open]')&&c.getBoundingClientRect().bottom>120)vai(i+1); },4500);
diz();
})();
</script>`;
/* e.cid: mostra de fora de São Paulo (brasil.js), mesma página; o site ou o post da casa fica no ícone */
/* a coluna do texto fecha com a foto, sem buraco: o título cresce até a largura da coluna, e a foto encurta quando há pouco a dizer.
   As outras mostras da casa vão de margem a margem. Sem script, valem os tamanhos do CSS */
const CABE_JS = `<script>
(function(){
var A=document.querySelector('.mx.xx'),R=document.querySelector('.mc .cz-r');if(A&&A.querySelector('.mx-x'))A=null;
var Z=document.querySelector('.mx.so h1');
/* artigo e preposição não ficam sozinhos numa linha */
[].forEach.call(document.querySelectorAll('.mx h1'),function(h){var w=document.createTreeWalker(h,4),n;while(n=w.nextNode())n.nodeValue=n.nodeValue.replace(/(^|\\s)([a-zà-ú]{1,3}) (?=\\S)/g,'$1$2\u00a0')});
function solto(){Z.style.fontSize='';if(innerWidth<801)return;var W=Z.clientWidth,f=Math.min(W*.155,innerHeight*.3);Z.style.whiteSpace='nowrap';for(;f>60;f-=3){Z.style.fontSize=f+'px';if(Z.scrollWidth<=W+1)break}Z.style.whiteSpace='';if(f<Math.min(W*.075,110))Z.style.fontSize=''}
function coluna(){
  var h=A.querySelector('h1'),t=A.querySelector('.mx-t'),ca=A.querySelector('.ca');[h,A,ca].forEach(function(x){x.removeAttribute('style')});if(innerWidth<801)return;
  var H=innerHeight-62,W=h.clientWidth,topo=A.getBoundingClientRect().top,max=Math.min(innerHeight*.25,W*.4,230);
  A.style.minHeight='0';ca.style.height='0';ca.style.minHeight='0';
  function alto(){return t.getBoundingClientRect().bottom-topo}
  var f=max;for(;f>30;f-=2){h.style.fontSize=f+'px';if(h.scrollWidth<=W+1&&alto()<=H)break}
  /* 40px de respiro entre o título e o resto; menos que isso a foto fica rasa demais */
  var L=Math.min(H,Math.max(alto()+40,ca.clientWidth*.56));A.style.minHeight='';ca.style.height=L+'px';
}
function fileira(){
  var l=[].slice.call(R.children),im=[],fixo=0,g=parseFloat(getComputedStyle(R).columnGap)||20,W=R.parentNode.clientWidth-2*parseFloat(getComputedStyle(R.parentNode).paddingLeft);
  l.forEach(function(a){var r=a.querySelector('.rc');if(r)r.style.width=r.style.height=''});if(innerWidth<801||l.length===1)return;
  l.forEach(function(a){var r=a.querySelector('.rc');if(r)im.push([r,parseFloat(getComputedStyle(r).getPropertyValue('--ar'))||.8]);else fixo+=a.offsetWidth});
  if(!im.length)return;var s=im.reduce(function(n,x){return n+x[1]},0),larg=W-fixo-g*(l.length-1),h=im[0][0].clientHeight;if(s*h>=larg)return;
  var alt=Math.min(larg/s,innerHeight*.6);im.forEach(function(x){x[0].style.width=Math.floor(larg*x[1]/s)+'px';x[0].style.height=alt+'px'});
}
function f(){if(A)coluna();if(Z)solto();if(R)fileira()}
f();addEventListener('resize',f);
/* a proporção de cada foto só se sabe quando ela chega */
if(R)R.addEventListener('load',function(){setTimeout(fileira,60)},true);document.fonts&&document.fonts.ready.then(f);
})();
</script>`;
/* ---------- uma mostra em duas casas ---------- */
/* tintas: duas cores tiradas da foto. pos: que parte dela aparece no corte */
const JUNTA = { 'zona-serigrafica': { tintas: ['#D9382F', '#C43A7D'], pos: '50% 14%' } };
const nomeCurto = v => v.replace(/\s*\b(Galeria|Gallery|Cultural)\b\s*/g, ' ').trim() || v;
function duasCasas(e, casas) {
  const c = JUNTA[e.id] || { tintas: ['#D9382F', '#C43A7D'] }, on = estado(e).k !== 'off', [a, b] = e.juntas.map(x => casas.find(v => v.name === x.v)), r = Math.PI / 180;
  const d = 12742 * Math.asin(Math.sqrt(Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2)), p = v => encodeURIComponent(`${v.name}, ${String(v.addr).replace(' ~', '')}, São Paulo`);
  const rota = `https://www.google.com/maps/dir/?api=1&amp;origin=${p(a)}&amp;destination=${p(b)}`;
  return {
    casas: e.juntas.map(x => `<div class="mx-c"><p class="n">${linkCasa(x.v)}</p>
<p>${endLink(x.v, x.addr)}<br>${esc(x.bairro)}<span class="i">${icones(x, '')}</span></p>
${on ? horasDl(x.v) : ''}</div>`).join('\n') + `<p class="ro">${on ? `<span>${d < 6 ? `Dá para ver as duas no mesmo passeio: são ${km(Math.round(d * 10) / 10).replace(',0', '')} em linha reta.` : 'São dois endereços para a mesma mostra.'}</span> <a href="${rota}" target="_blank" rel="noopener">Ver a rota</a>` : ''}${e.cred ? `<small>${esc(e.cred)}</small>` : ''}</p>`,
    nomes: `<section class="mc du" style="--t1:${c.tintas[0]};--t2:${c.tintas[1]}"><div class="nn" role="heading" aria-level="2">${e.juntas.map(x => `<a href="${SITE}/casa/${slug(x.v)}.html" aria-label="${esc(x.v)}">${esc(nomeCurto(x.v))}</a>`).join('<svg class="x" viewBox="0 0 100 100" aria-hidden="true"><path d="M6 0h27l61 100H67z"/><path d="M94 0H67L6 100h27z"/></svg>')}</div></section>
<style>${c.pos ? `.mx.xx .ca img{object-position:${c.pos}!important}\n` : ''}${fs.readFileSync(path.join(__dirname, 'junta.css'), 'utf8')}</style>`,
    js: `<script>(()=>{const h=document.querySelector('.du .nn'),f=()=>{h.style.fontSize='100px';const s=getComputedStyle(h.parentNode),l=h.parentNode.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);h.style.fontSize=99.2*l/h.getBoundingClientRect().width+'px'};document.fonts.ready.then(f);addEventListener('resize',f)})()</script><script>${fs.readFileSync(path.join(__dirname, 'reticula.js'), 'utf8')}</script>`
  };
}
function paginaExpo(e, acervo, casas) {
  const J = e.juntas, du = J && duasCasas(e, casas);
  const B = !!e.cid, k = B && casas.find(x => x.br.id === e.casa) || {}, CID = B ? k.br.cid : 'São Paulo', addr = B ? k.addr : e.addr, bairro = B ? k.b : e.bairro, arq = 'm/' + (B ? e.arq : e.id);
  const noIg = /instagram\.com/.test(e.fonte || ''), elos = B ? { site: noIg ? k.site : e.fonte || k.site, igUrl: noIg ? e.fonte : k.ig ? 'https://instagram.com/' + k.ig : '' } : null;
  const st = estado(e);
  const arts = artistasDe(e);
  const periodo = B && !e.ini ? (e.fim ? `até ${dataLonga(e.fim)}` : 'em cartaz') : e.fim
    ? `${dataLonga(e.ini)} a ${dataLonga(e.fim)}`
    : `a partir de ${dataLonga(e.ini)}`;
  const desc = corta(`${[e.t, ...arts.filter(n => !e.t.includes(n))].join(', ')}. ${(J ? [J.map(x => x.v).join(' e '), CID] : [e.v, bairro, CID]).filter(Boolean).join(', ')}. ${periodo[0].toUpperCase() + periodo.slice(1)}.${e.d ? ' ' + e.d : ''}`, 165);
  const X = MOSTRAS[B ? e.arq : e.id];
  const img = imgUrl(e);
  const outras = J ? [] : vaiAo(acervo.expos.filter(x => x.v === e.v && x.id !== e.id)).slice(0, 10);
  const deles = vaiAo(acervo.expos.filter(x => x.id !== e.id && x.v !== e.v && !(J && x.junto === e.junto) && artistasDe(x).some(n => arts.includes(n)))).slice(0, 10);
  const t = titCurto(e), sit = situacao(e).split(' · ').pop(), resto = !arts.length && quemMostra(e), xara = arts.length === 1 && t.includes(arts[0]);   // mostra com o nome do artista: não repete embaixo
  /* etiqueta de parede: de onde é e quando nasceu quem expõe sozinho */
  const q1 = arts.length === 1 ? { ...(BASE_ART[slug(arts[0])] || {}), ...(INFO_ART[slug(arts[0])] || {}) } : {}, elo1 = icones({ site: q1.site, ig: String(q1.ig || '').replace('@', '') }, ''), onde1 = q1.nasc && (q1.rotulo !== 0) ? esc(q1.nasc) : '';
  const deOnde = onde1 || elo1 ? `<p class="mx-o">${onde1}${elo1 ? `<span class="i">${elo1}</span>` : ''}</p>` : '';
  const perto = J ? [] : pertoDaMostra(e, outras, acervo, casas), naColuna = !X && img && String(e.d || '').length < 260;
  const quando = e.ini > HOJE ? `Abre em ${dataLonga(e.ini)}` : st.k === 'off' ? (e.fim ? `Encerrada em ${dataLonga(e.fim)}` : 'Encerrada') : B && /^(Longa|Até)/.test(e.ql) ? e.ql : e.fim ? `Até ${dataLonga(e.fim)}` : J ? 'Em cartaz nas duas casas' : 'Em cartaz';
  const nota = B && !e.ini ? (st.k === 'off' || e.fim ? '' : /^Longa/.test(e.ql) ? '' : 'Encerramento não divulgado') : e.ini > HOJE ? (e.fim ? `Até ${dataLonga(e.fim)}` : '') : `Abriu em ${dataLonga(e.ini)}${st.k === 'off' ? '' : `, ${sit}`}`;

  const corpo = `
<article class="mx${X || img ? ' xx' : ' so'}">
<h1${t.length > 34 ? ' class="l"' : ''}>${xara ? esc(t).replace(esc(arts[0]), m => linkArt(arts[0], e.id, '', m)) : esc(t)}</h1>
${arts.length && !xara ? `<p class="mx-a${arts.length > 6 ? ' m' : ''}">${arts.map(n => linkArt(n, e.id)).join(', ')}</p>` : resto ? `<p class="mx-a">${esc(resto)}</p>` : ''}${deOnde}
<div class="mx-g">
${X ? carrossel(X.f, titCurto(e)) : img ? `<div class="ca u"><button type="button" class="pf-z" aria-label="Ver a foto inteira"><img src="${leveUrl(e, 'g')}" alt="${esc(titCurto(e))}" fetchpriority="high"></button></div>` : ''}
<div class="mx-t">
<p class="q">${quando}<small>${esc(nota)}</small></p>
${X ? `<div class="mx-x"><h2>${esc(X.abre)}</h2>${X.p.map(p => `<p>${esc(p)}</p>`).join('')}<p>${linkArt(X.art[0], e.id)}. <span>${esc(X.art[1])}</span></p></div>` : e.d ? `<p class="d">${esc(e.d)}</p>` : ''}
${J ? du.casas : `<div class="mx-c"><p class="n">${B ? casaDe(e) : linkCasa(e.v)}</p>
<p>${B ? [addr && endLink(e.v, addr, CID), bairro && esc(bairro), `<a href="${k.br.url}">${esc(CID)}</a>`].filter(Boolean).join(', ') : `${endLink(e.v, e.addr)}, ${esc(e.bairro)}`}<span class="i">${B ? icones({ site: elos.site }, '') + (elos.igUrl ? `<a href="${esc(elos.igUrl)}" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram">${ICO.ig}</a>` : '') : icones(e, '')}</span></p>
${st.k === 'off' ? '' : B ? (X && X.h ? `<dl>${X.h.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>` : '') : horasDl(e.v)}${X && X.e && st.k !== 'off' ? `<p class="en">${esc(X.e)}</p>` : ''}${X || img && e.cred ? `<p class="cr">${esc(X ? X.cred : e.cred)}</p>` : ''}</div>`}
${naColuna ? pertinho(perto) : ''}</div>
</div>
${deles.length && !X && !img ? secao(arts.length > 1 ? 'Dos mesmos artistas' : 'Do mesmo artista', trilhoMostras(deles.map(x => [x, `${x.v}, ${B && !x.v.includes(cidadeDe(x)) ? cidadeDe(x) + ', ' : ''}${anoGuia(x)}`]))) : ''}
${J ? du.nomes : atoDaCasa(e, outras, acervo, casas, naColuna ? [] : perto)}
</article>`;

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'ExhibitionEvent',
    name: e.t,
    ...(e.ini ? { startDate: e.ini } : {}),
    ...(e.fim ? { endDate: e.fim } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    description: X ? X.p.join(' ') : e.d || desc,
    url: `${SITE}/${arq}.html`,
    ...(img ? { image: img } : {}),
    location: (l => J ? l : l[0])((J || [{ v: e.v, addr }]).map(x => ({
      '@type': 'Place', name: x.v,
      address: { '@type': 'PostalAddress', streetAddress: String(x.addr).replace(' ~', ''), addressLocality: CID, addressRegion: B ? k.br.uf : 'SP', addressCountry: 'BR' }
    }))),
    ...(arts.length ? { performer: arts.map(n => ({ '@type': 'Person', name: n })) } : {})
  };

  return pagina({
    titulo: `${corta(e.t, 58)} — ${e.v} | Vernissages SP`,
    desc, canonical: `${SITE}/${arq}.html`, corpo, jsonld, wide: true, scripts: CABE_JS + (J ? du.js : '') + (X ? CARRO_JS + ZOOM_JS : img ? ZOOM_JS : ''), noindex: B && !img && !arts.length, foto: cart(arq, { ...(B ? { logo: 'Vernissages' } : {}), nome: titCurto(e), sub: [xara || titCurto(e).includes(arts[0]) ? '' : arts.length > 3 ? '' : arts.join(', '), e.v].filter(Boolean) }, e)
  });
}

/* ---------- páginas de artista ---------- */
/* ---------- portfólio do artista: grátis (bio curta, até 3 obras) e completo (portfolios.json) ---------- */
const PORTFOLIOS = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'portfolios.json'), 'utf8')); } catch (e) { return {}; } })();
/* nascimento, site e Instagram que os robôs radar-artistas.js e ig-artistas.js trazem. A ficha escrita à mão manda sempre. */
const BASE_ART = (() => {
  const le = f => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch (e) { return {}; } }, b = le('artistas-base.json'), ig = le('radar/artistas-ig.json').achados || {}, o = {};
  for (const [k, v] of Object.entries({ ...b.auto, ...b.ok })) o[k] = { ...(v.ano && { nasc: [v.lugar, v.ano + (v.morte ? '\u2060–\u2060' + v.morte : '')].filter(Boolean).join(', '), rotulo: v.lugar ? 1 : 0 }), ...(v.site && !v.fora && { site: v.site }), ...(v.ig && { ig: v.ig }) };
  for (const k in ig) o[k] = { ...o[k], ig: ig[k].ig };
  return o;
})();
const INFO_ART = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'artistas-info.json'), 'utf8')); } catch (e) { return {}; } })();
const OBRAS_GRATIS = 3, OBRAS_COMPLETO = 30;
const legObra = o => `<figcaption><b>${esc(o.t)}</b>${[o.ano, o.tec, o.dim, o.onde].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}${o.venda ? '<span>Disponível</span>' : ''}</figcaption>`;
const figObra = (o, i) => `<figure style="--ar:${(o.w / o.h).toFixed(4)}"><button type="button" class="pf-z" aria-label="Ampliar ${esc(o.t)}"><img src="${SITE}/${esc(o.img)}" width="${o.w}" height="${o.h}" alt="${esc(o.t)}"${i ? ' loading="lazy"' : ''}></button>${legObra(o)}</figure>`;
/* filas justificadas: cada fila tem a mesma altura e fecha de margem a margem */
const filasObra = l => {
  const filas = []; let f = [], soma = 0;
  l.forEach(o => { f.push(o); soma += o.w / o.h; if (soma >= 1.9) { filas.push(f); f = []; soma = 0; } });
  if (f.length) { if (filas.length && f.length === 1) filas[filas.length - 1].push(...f); else filas.push(f); }
  return filas.map(x => `<div class="pf-r">${x.map(o => figObra(o, 1)).join('')}</div>`).join('');
};
const ZOOM_JS = `<script>
(function(){
/* foto pequena não estica: o quadro encolhe até 1,2 vez o tamanho dela */
var u=document.querySelector('.ca.u img'); function cabe(){ if(u.naturalWidth&&innerWidth>800){ u.style.maxWidth=u.naturalWidth*1.2+'px'; u.style.maxHeight=u.naturalHeight*1.2+'px'; } } if(u){ if(u.complete)cabe(); else u.addEventListener('load',cabe); }
var b=[].slice.call(document.querySelectorAll('.pf-z')),d,i=0; if(!b.length||!window.HTMLDialogElement)return;
function vai(n){ i=(n+b.length)%b.length; var im=b[i].querySelector('img'); d.querySelector('img').src=im.src; d.querySelector('img').alt=im.alt; var f=b[i].parentNode.querySelector('figcaption'); d.querySelector('p').innerHTML=f?f.innerHTML:''; [].forEach.call(d.querySelectorAll('[data-n]'),function(s){s.hidden=b.length<2}); }
function monta(){ d=document.createElement('dialog'); d.className='pf-d'; d.setAttribute('aria-label','Obra ampliada');
d.innerHTML='<img alt=""><p></p><div><button type="button" data-n="-1" aria-label="Obra anterior">←</button><button type="button" data-n="1" aria-label="Próxima obra">→</button><button type="button" aria-label="Fechar">×</button></div>'; document.body.appendChild(d);
d.addEventListener('click',function(e){ var t=e.target.closest('button'); if(t&&t.dataset.n)vai(i+Number(t.dataset.n)); else d.close(); });
d.addEventListener('keydown',function(e){ if(e.key==='ArrowRight')vai(i+1); if(e.key==='ArrowLeft')vai(i-1); });
var x=0; d.addEventListener('touchstart',function(e){x=e.touches[0].clientX},{passive:true}); d.addEventListener('touchend',function(e){var k=e.changedTouches[0].clientX-x; if(Math.abs(k)>50)vai(i+(k<0?1:-1));}); }
b.forEach(function(q,n){ q.addEventListener('click',function(){ if(!d)monta(); vai(n); d.showModal(); }); });
})();
</script>`;
/* [artista, qual das cenas abre o carrossel] */
const VITRINE = [['carmezia-emiliano', 0], ['rebeca-carapia', 2], ['andre-vargas', 1], ['alice-shintani', 4], ['barrao', 0], ['juliana-dos-santos', 0], ['vik-muniz', 4], ['oto-ferreira', 0], ['sara-ramo', 4]];
/* fila de obras que anda sozinha (Para artistas e Para galerias) */
const FILA_JS = `<script>
(function(){
var g=document.getElementById('paG'); if(!g)return;
/* a fila anda devagar e sem parar; para com o mouse em cima, com o dedo, com o teclado ou fora da tela */
var w=g.querySelector('.pa-w'),n=w.children.length,vendo=false,para=0,x=0,ult=0,arr=null,moveu=false;
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
[].slice.call(w.children).forEach(function(a){var c=a.cloneNode(true);c.tabIndex=-1;c.setAttribute('aria-hidden','true');w.appendChild(c)});
w.classList.add('anda');
function volta(){return w.children[n].offsetLeft-w.children[0].offsetLeft}
function passo(t){if(!vendo){ult=0;return}var d=ult?Math.min(50,t-ult):0;ult=t;if(!para){x=Math.abs(x-w.scrollLeft)>2?w.scrollLeft:x;x+=d*.045;var v=volta();if(x>=v)x-=v;w.scrollLeft=x}requestAnimationFrame(passo)}
new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!vendo){vendo=true;requestAnimationFrame(passo)}vendo=v}).observe(g);
g.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')para=1});g.addEventListener('pointerleave',function(){para=0;arr=null});
g.addEventListener('focusin',function(){para=1});g.addEventListener('focusout',function(){para=0});
var fim;g.addEventListener('touchstart',function(){para=1;clearTimeout(fim)},{passive:true});g.addEventListener('touchend',function(){fim=setTimeout(function(){para=0},1800)});
w.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'){arr=[e.clientX,w.scrollLeft];moveu=false}});
addEventListener('pointermove',function(e){if(!arr)return;var d=e.clientX-arr[0];if(Math.abs(d)>5)moveu=true;w.scrollLeft=arr[1]-d});addEventListener('pointerup',function(){arr=null});
w.addEventListener('click',function(e){if(moveu){e.preventDefault();moveu=false}});
})();
</script>`;
/* ---------- para galerias ----------
   O serviço para galerias. Só entra aqui o que já dá para fazer; o que falta aparece como "estamos fazendo".
   Sem preço, sem cliente citado, sem número que não seja do próprio guia. */
/* "ache o seu nome": a pessoa digita e vê o que a gente já tem dela. Lista em nomes.json; #eu=nome-da-pessoa já abre preenchido, para o convite */
const ACHE = (tipo, rotulo, frases) => `<div class="ac" id="ac" data-t="${tipo}"><label for="ac-q">${rotulo}</label><input id="ac-q" type="search" placeholder="${tipo === 'a' ? 'Nome e sobrenome' : 'Nome da galeria'}" autocomplete="off" spellcheck="false"><div class="ac-r" aria-live="polite"></div><ul hidden>${frases.map(f => `<li>${f}</li>`).join('')}</ul></div>`;
const ACHE_JS = `<script>
(function(){
var c=document.getElementById('ac');if(!c)return;var i=c.querySelector('input'),r=c.querySelector('.ac-r'),T=[].map.call(c.querySelectorAll('ul li'),function(x){return x.textContent}),art=c.dataset.t==='a',L=(location.pathname.match(/^\\/(en|es)\\//)||['',''])[1],N,pede;
function liso(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function el(t,cl,x){var e=document.createElement(t);if(cl)e.className=cl;if(x)e.textContent=x;return e}
function ir(u){return L?u.replace(/^(https:\\/\\/[^\\/]+\\/)/,'$1'+L+'/'):u}
function botao(txt,nome){var a=el('a','',txt);a.href=art?'#portfolio':'#galeria';if(nome)a.dataset.artista=nome;return a}
function mostra(){
  var q=liso(i.value);r.textContent='';if(!N||q.length<3)return;
  var ps=q.split(' '),l=N.filter(function(x){return ps.every(function(p){return(' '+x.b).indexOf(' '+p)>-1})}).sort(function(a,b){return(b.b===q)-(a.b===q)||b[3]-a[3]}).slice(0,3);
  l.forEach(function(x){var d=el('div');d.appendChild(el('b','',x[0]));if(x[2])d.appendChild(el('span','',x[2]));d.appendChild(el('span','',x[3]?x[3]+' '+T[x[3]>1?1:0]:T[2]));var p=el('p'),a=el('a','',T[3]);a.href=ir(x[1]);p.appendChild(a);p.appendChild(botao(art&&/\\d.*–/.test(x[2])?T[7]:T[4],x[0]));d.appendChild(p);r.appendChild(d)});
  if(!l.length){var d=el('div');d.appendChild(el('span','',T[5]));var p=el('p');p.appendChild(botao(T[6],i.value.trim()));d.appendChild(p);r.appendChild(d)}
}
function carrega(){if(pede)return;pede=1;fetch('/nomes.json').then(function(x){return x.json()}).then(function(j){N=j[c.dataset.t];N.forEach(function(x){x.b=liso(x[0])});mostra()}).catch(function(){pede=0})}
i.addEventListener('focus',carrega);i.addEventListener('input',function(){carrega();mostra()});
var m=location.hash.match(/^#eu=([a-z0-9-]{3,80})$/);if(m){i.value=m[1].replace(/-/g,' ');carrega()}
})();
</script>`;
function paginaParaGalerias(acervo, casas) {
  const atuais = new Set(acervo.atuais || []), n = casas.length;
  /* a A7MA fica fora desta fila: é gente próxima do projeto e ninguém pode ler como caso de cliente sem autorização dela */
  const fila = casas.filter(v => v.tipo === 'galeria' && v.name !== 'A7MA Galeria').map(v => ({ v, e: acervo.expos.find(e => e.v === v.name && e.img && atuais.has(e.id) && estado(e).k === 'on' && artistasDe(e).length === 1) })).filter(x => x.e)
    .sort((a, b) => a.e.ini < b.e.ini ? 1 : -1).filter((x, i, l) => l.findIndex(y => y.e.img === x.e.img) === i).slice(0, 10);
  const slide = x => `<a href="${SITE}/casa/${slug(x.v.name)}.html"><img src="${leveUrl(x.e, 'g')}" alt="${esc(titCurto(x.e))}, em ${esc(x.v.name)}" loading="lazy" draggable="false"><b>${esc(x.v.name)}</b><span>Abrir a página</span></a>`;
  const fala = (q, t) => `<div><h3>${q}</h3><p>${t}</p></div>`;
  const oferta = (nome, ganho, ps, pede, nota) => `<div><h3>${nome}</h3><div><p class="g">${ganho}</p>${ps.map(t => `<p>${t}</p>`).join('')}${pede ? `<ul>${pede.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}${nota ? `<p>${nota}</p>` : ''}</div></div>`;
  const corpo = `<div class="nv">
<section class="g12 nv-1"><h1>Cadê aquela azul?</h1><div class="nv-x"><p>O cliente pergunta na frente da parede. Com foto, ficha e preço de cada obra no celular, você responde ali mesmo.</p>${ACHE('g', 'Sua galeria já está aqui? Digite o nome.', ['mostra em cartaz', 'mostras em cartaz', 'Sem mostra em cartaz agora', 'Abrir a página', 'Trabalho aqui', 'Essa a gente ainda não tem. Entrar é de graça.', 'Quero minha galeria aqui'])}</div></section>
${fila.length ? `<section class="pa-g" id="paG" aria-label="Páginas de galerias no guia"><div class="pa-w">${fila.map(slide).join('')}</div></section>
<p class="nv-n">${n} casas já têm página no guia, de graça. Estar aqui não quer dizer que a casa é cliente.</p>` : ''}
<section><h2>O que a gente faz.</h2><div class="nv-l"><div class="g12"><h3>Acervo arrumado</h3><p>Toda obra com foto, ficha e preço, num lugar só. Você entrega do jeito que está: pasta, HD, conversa de WhatsApp, planilha antiga. A gente trabalha numa cópia, junta, tira o repetido e confere com você.</p></div>
<div class="g12"><h3>Busca na mão</h3><p>No celular ou no computador, por artista, técnica, medida ou preço. Abre com senha. O que é da galeria não aparece no guia.</p></div>
<div class="g12"><h3>Acervo que responde</h3><p>“Pinturas de até 80 cm, até dez mil.” “Monta um orçamento com estas três.” Liga no Claude, no ChatGPT e em outras IAs que aceitam MCP. A IA só lê, não altera nem apaga nada.</p></div>
<div class="g12"><h3>Site da galeria</h3><p>O mesmo acervo, no seu domínio, com obra grande, página de cada artista e contato fácil de achar. Você escolhe o que aparece e se o preço aparece.</p></div>
<div class="g12"><h3>Gente na porta</h3><p>Suas mostras entram na agenda com foto, endereço e rota. Essa parte é o guia, e é de graça para toda galeria, cliente ou não.</p></div>
<div class="g12"><h3>A próxima parte</h3><p>Quem se interessou, por qual obra, e o que já está reservado ou vendido. Estamos construindo agora. Quem entrar nesta fase ajuda a decidir como funciona.</p></div></div></section>
<section><h2>Como começa.</h2><ol class="nv-3"><li><h3>Você mostra a bagunça</h3><p>Toda galeria tem uma. A primeira conversa é de graça e sem compromisso.</p></li><li><h3>A gente pega um problema</h3><p>O que mais custa vem primeiro. Prazo e valor saem por escrito antes de começar, e dá para parar nele.</p></li><li><h3>Fica com você</h3><p>Domínio, contas e arquivos no nome da galeria. A equipe aprende a mexer sem a gente.</p></li></ol></section>
<section><h2>Perguntas.</h2><dl class="nv-q"><div><dt>Quanto custa?</dt><dd>Depende do tamanho do acervo e de quais partes você quer. Dá para começar por uma só.</dd></div><div><dt>Quanto trabalho dá para a minha equipe?</dt><dd>Uma conversa no começo e alguém para tirar dúvida quando aparecer obra sem ficha. O resto é com a gente.</dd></div><div><dt>Quem vê os meus preços?</dt><dd>Só quem você der a senha. O guia mostra o que a galeria já divulga.</dd></div><div><dt>Já tenho site ou programa de acervo. Serve?</dt><dd>Serve. Se está bom, fica. A gente cuida só do que falta.</dd></div><div><dt>Cliente aparece antes na agenda?</dt><dd>Não. A agenda não se compra, e a regra vale para todo mundo.</dd></div><div><dt>E se eu quiser sair?</dt><dd>Leva tudo: fotos, fichas e planilhas.</dd></div></dl></section>
<section class="g12 nv-1 nv-f"><h2>Conte como está hoje.</h2><div class="nv-x"><p>A gente responde com o que dá para resolver primeiro.</p><a class="nv-k" href="${BR}/para-galerias/#galeria">Quero conversar</a></div></section>
</div>`;
  return pagina({ titulo: 'Para galerias: acervo, sistema e site | Vernissages SP', desc: 'Foto, ficha e preço de cada obra na mão, na hora em que alguém pergunta. Acervo arrumado, busca, conexão com IA e site para galerias de arte.', foto: cart('para-galerias', { nome: 'Cadê aquela azul?', sub: ['Para galerias'] , vez: 1 }, ...vitrine), canonical: `${SITE}/para-galerias.html`, corpo, scripts: FILA_JS + ACHE_JS, wide: true, ogTipo: 'website' });
}

/* uma obra que represente o artista: primeiro as da página dele, depois a foto de uma individual. Coletiva não serve, a obra pode ser de outra pessoa */
function obraDe(k, acervo, fora) {
  const at = acervo.artistas[k]; if (!at) return null;
  const c = ((INFO_ART[k] || {}).cenas || [])[0]; if (c) return { img: `${SITE}/${c.img}-p.webp`, t: c.t };
  const m = acervo.expos.filter(e => e.img && at.mostras.includes(e.id) && artistasDe(e).length === 1 && !e.col && !(fora && fora.has(e.img))).sort((a, b) => (b.ini || '').localeCompare(a.ini || ''))[0];
  return m ? { img: leveUrl(m, 'p'), t: titCurto(m) } : null;
}
const filaArtistas = l => `<div class="cz-r cz-o">${l.map(x => `<a href="${urlArt(x.k)}">${rc(x.o.img)}<b>${esc(x.n)}</b><span>${esc(x.o.t)}</span></a>`).join('')}</div>`;

function paginaParaArtistas(acervo) {
  const nArt = Object.keys(acervo.artistas).length, nCartaz = emCartaz(acervo).filter(e => estado(e).k === 'on').length;
  const lin = [['Suas mostras na agenda', 'Entram sozinhas', 'Entram sozinhas'], ['Texto sobre você', 'Uma frase', 'Completo, escrito com você'], ['Obras além das que estão em mostra', `${OBRAS_GRATIS}`, `Até ${OBRAS_COMPLETO}, por série`], ['Ficha da obra', 'Título e ano', 'Título, ano, técnica e medida'], ['Currículo', 'O que já é público', 'O que você quiser mostrar'], ['Seu site e Instagram', 'No alto da página', 'No alto da página'], ['Seu e-mail', 'Não', 'No alto da página'], ['Comissão se a obra vender', 'Nenhuma', 'Nenhuma']];
  /* páginas de verdade passando sozinhas, uma obra de cada; o botão abre a que está na tela */
  const fila = VITRINE.map(([k, i]) => ({ k, n: (acervo.artistas[k] || {}).nome, o: ((INFO_ART[k] || {}).cenas || [])[i] })).filter(x => x.n && x.o);
  const slide = x => `<a href="${urlArt(x.k)}" style="--ar:${(x.o.w / x.o.h).toFixed(3)}"><img src="${SITE}/${x.o.img}-p.webp" srcset="${SITE}/${x.o.img}-p.webp 1x, ${SITE}/${x.o.img}.webp 2x" width="${x.o.w}" height="${x.o.h}" alt="${esc(x.o.t)}, de ${esc(x.n)}" loading="lazy" draggable="false"><b>${esc(x.n)}</b><span>Abrir a página</span></a>`;
  const corpo = `<div class="nv">
<section class="g12 nv-1"><h1>Uma página com o seu nome.</h1><div class="nv-x"><p>Obras, texto, currículo e onde ver, num endereço só seu. Para começar, é grátis.</p>${ACHE('a', 'Você já está aqui? Digite o seu nome.', ['mostra na agenda', 'mostras na agenda', 'Na agenda', 'Ver o que já tem', 'Sou eu, quero completar', 'Ainda não temos esse nome. Dá para começar agora.', 'Quero minha página', 'Represento essa obra'])}</div></section>
${fila.length ? `<section class="pa-g" id="paG" aria-label="Páginas de artistas no guia"><div class="pa-w">${fila.map(slide).join('')}</div></section>` : ''}
<section><h2>Para que serve.</h2><div class="nv-l"><div class="g12"><h3>Todo edital pede portfólio.</h3><p>O seu pode ser um link. Obras com título, ano, técnica e medida, texto e currículo, prontos antes de a inscrição abrir.</p></div>
<div class="g12"><h3>Quem viu a obra procura o nome.</h3><p>Que ache você. A página mostra as suas obras, conta quem você é e diz onde o trabalho está em cartaz, com endereço e data de saída.</p></div>
<div class="g12"><h3>A mostra dura dois meses.</h3><p>O trabalho continua na página depois que ela fecha, com o que já passou e o que vem.</p></div>
<div class="g12"><h3>A venda é sua, inteira.</h3><p>A gente não cobra comissão. Quem se interessa pela obra fala direto com você, ou com a sua galeria.</p></div></div></section>
<section class="nv-t"><h2>Grátis ou completa.</h2><table><thead><tr><td></td><th scope="col">Grátis</th><th scope="col">Completa</th></tr></thead><tbody>
${lin.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('\n')}
</tbody></table><p>A completa está começando agora, com poucos artistas por vez. Se tiver custo, você sabe quanto é antes de decidir.</p></section>
<section><h2>Como a gente faz.</h2><ol class="nv-3"><li><h3>Você manda o que tem</h3><p>Fotos boas, a ficha de cada obra e umas linhas sobre você. O currículo vai do jeito que estiver.</p></li><li><h3>A gente monta</h3><p>Escreve, organiza e desenha. Antes, confirma que é você mesmo.</p></li><li><h3>Você vê primeiro</h3><p>Não gostou de uma frase ou de uma foto? Muda. Só vai para o ar com o seu ok.</p></li></ol></section>
<section><h2>Perguntas.</h2><dl class="nv-q"><div><dt>Nunca expus. Posso ter uma?</dt><dd>Por enquanto a página é de quem já mostrou o trabalho em algum lugar. Vale ateliê aberto, feira e coletiva entre amigos. Ainda não rolou? <a href="${BR}/editais/">Comece por estes editais</a>, que a gente ajuda.</dd></div><div><dt>Pago para aparecer antes?</dt><dd>Não. Ninguém paga para entrar na agenda, nem para aparecer antes dos outros. Com página ou sem página, a regra é igual para todo mundo.</dd></div><div><dt>As fotos continuam minhas?</dt><dd>Sempre. Você autoriza só o Vernissages, e o crédito sai como você mandar.</dd></div><div><dt>Tenho galeria. Tem problema?</dt><dd>Nenhum. Ela aparece com link e, se preferir, o contato é o dela.</dd></div><div><dt>Dá para mudar depois?</dt><dd>Dá. Trocar obra, corrigir texto ou tirar tudo do ar, quando quiser.</dd></div><div><dt>Quem fez as páginas que aparecem aqui?</dt><dd>A gente, com informação pública e foto de divulgação, sempre com crédito e link. Se o artista quiser trocar ou tirar, é só falar.</dd></div></dl></section>
<section class="g12 nv-1 nv-f"><h2>Mande o que você tem.</h2><div class="nv-x"><p>Uma foto boa e uma frase já servem para começar.</p><a class="nv-k" href="${BR}/para-artistas/#portfolio">Quero minha página</a></div></section>
</div>`;
  const scripts = FILA_JS + ACHE_JS;
  return pagina({ titulo: 'Portfólio para artistas | Vernissages SP', desc: 'Tenha uma página com suas obras, bio e currículo no Vernissages. Versão grátis e versão completa.', foto: cart('para-artistas', { nome: 'Uma página com o seu nome.', sub: ['Para artistas'] , vez: 0 }, ...vitrine), canonical: `${SITE}/para-artistas.html`, corpo, scripts, wide: true, ogTipo: 'website' });
}

/* página do artista: mesma casca da casa (nome de margem a margem que vira o logo), começa branca, a cor vem da obra e o fim é preto.
   Primeiro onde ver, depois a mostra em cartaz, quem é, uma obra por tela, trajetória e coleções. Nada de vizinhança: isso é da casa. */
/* na página do artista a casa vem com a cidade, porque ele circula */
/* botão "Avise-me": só ligar depois que o Avisos.gs estiver autorizado e publicado no Google do Vernissages */
const AVISOS = false;
const casaDe = m => m.cid ? `<a href="${SITE}/casa/${m.casa}.html">${esc(m.v)}</a>` : linkCasas(m), cidadeDe = m => m.cid || 'São Paulo', comCidade = m => casaDe(m) + (m.v.includes(cidadeDe(m)) ? '' : ', ' + esc(cidadeDe(m)));
/* "em São Paulo e no Rio de Janeiro", "no Rio de Janeiro e em São Paulo" */
const emNo = c => { const no = x => x === 'Rio de Janeiro', l = c.map((x, i) => !i || no(x) === no(c[i - 1]) ? x : (no(x) ? 'no ' : 'em ') + x); return esc((no(c[0]) ? 'no ' : 'em ') + (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0])); };
const MODELOS = require('./modelos.js');
function paginaArtista(k, at, porId) {
  const ms = at.mostras.map(id => porId[id]).filter(Boolean)
    .sort((a, b) => (b.ini || '').localeCompare(a.ini || ''));
  const cidades = [...new Set(ms.map(cidadeDe))];
  const desc = corta(((INFO_ART[k] || {}).texto ? INFO_ART[k].texto + ' ' : '') + `${at.nome}: obras, trajetória e exposições em ${cidades.slice(0, 4).join(', ') || 'São Paulo'}.`, 165);
  const agora = ms.filter(m => estado(m).k !== 'off');

  /* galeria que publica o nome na própria lista de artistas (artistas-casas.json); sedes da mesma galeria contam uma vez */
  const vistas = new Set(), gal = Object.entries(ARTISTAS_CASA).filter(([, c]) => c.n.some(n => slug(n) === k) && !vistas.has(c.u) && vistas.add(c.u)).map(([n]) => n);
  const foi = ms.filter(m => estado(m).k === 'off');
  /* foto grande só de individual: na coletiva a obra da foto pode ser de outra pessoa */
  const so = m => m.img && artistasDe(m).length === 1 && !m.col, agoraF = agora.filter(so), agoraT = agora.filter(m => !so(m));
  const p = { ...(BASE_ART[k] || {}), ...(INFO_ART[k] || {}), ...(PORTFOLIOS[k] || {}) }, completo = p.plano === 'completo', cheio = p.plano;
  const galerias = [...new Set([...(p.gal || []), ...gal])], M = linkMostra;
  const onde = agora.length ? agora.flatMap(m => m.juntas || [m]).map(m => `<p><b>${comCidade(m)}</b>${m.addr ? endLink(m.v, m.addr, m.cid) : ''}<span>${quandoCurto(m)}</span></p>`).join('') : '<p>Sem mostra em cartaz na agenda agora.</p>';
  const lado = [p.nasc && ['Nasceu em', esc(p.nasc)], p.vive && ['Vive em', esc(p.vive)], galerias.length && [galerias.length > 1 ? 'Galerias' : 'Galeria', galerias.map(linkCasa).join('<br>')]].filter(Boolean);
  const contato = icones({ site: p.site, ig: String(p.ig || '').replace('@', '') }, '') + (p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : '');
  const texto = m => `<a href="${M(m)}"><h2 style="--l:${Math.max(...titCurto(m).split(/\s+/).map(x => x.length))}">${esc(titCurto(m))}</h2></a><span class="q">${comCidade(m)}<br>${quandoCurto(m)}</span>${m.d ? `<p class="x">${esc(frases(m.d, 240))}</p>` : ''}${so(m) && m.cred ? `<small class="c">${esc(m.cred)}</small>` : ''}`;
  /* na página do artista a letra é sempre preta ou branca, a que ler melhor sobre a cor da obra */
  const pb = f => { const l = [1, 3, 5].map(k => parseInt(f.slice(k, k + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), y = .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; return 1.05 / (y + .05) > (y + .05) / .053 ? '#FFFFFF' : '#0A0A0A'; };
  const cor = m => CORES[m.id] ? ` data-f="${CORES[m.id].f}" data-t="${pb(CORES[m.id].f)}"` : ' data-f="#FFFFFF" data-t="#0A0A0A"';
  const cena = (m, i) => `<section class="cz-c${i % 2 ? ' d' : ''}"${cor(m)}><a class="f" href="${M(m)}" tabindex="-1" aria-hidden="true">${i ? rc(leveUrl(m, 'g')) : rc(leveUrl(m, 'g')).replace('loading="lazy"', 'fetchpriority="high"')}</a><div class="tx">${texto(m)}</div></section>`;
  /* sem nada em cartaz com foto, a última individual abre a página */
  const passada = agoraF.length ? null : foi.find(so), cenas = passada ? [passada] : agoraF, resto = foi.filter(m => m !== passada);
  /* trajetória ligada: o título abre a mostra do guia ou a obra nesta página; o lugar abre a casa no guia ou o site oficial */
  const obrasP = p.cenas || [], iguala = t => slug(t).replace(/^(o|a|os|as)-/, '');
  const noGuia = t => { const m = ms.find(x => slug(titCurto(x)) === slug(t)) || Object.values(porId).find(x => t.length > 14 && slug(titCurto(x)) === slug(t)), i = obrasP.findIndex(o => iguala(t).startsWith(iguala(o.t)) || (o.em && iguala(o.em) === iguala(t))); return m ? `<a href="${M(m)}">${esc(t)}</a>` : i > -1 ? `<a href="#obra-${i + 1}">${esc(t)}</a>` : esc(t); };
  /* a parede: todas as obras na mesma altura, lado a lado, cada uma com a sua legenda. A primeira é a mostra em cartaz com a frase
     que resume o artista; as outras são obras. Quem muda de cor é o fundo todo, sem bloco nem emenda. */
  const tambem = obrasP.length ? agora.filter(m => m !== cenas[0]) : agoraT;
  const passos = obrasP.length ? [
    ...(cenas[0] ? [{ m: cenas[0], ...(p.abre ? { src: `${SITE}/${p.abre.img}.webp`, w: p.abre.w, h: p.abre.h, cr: p.abre.cred } : { src: leveUrl(cenas[0], 'g') }), alt: titCurto(cenas[0]), f: (CORES[cenas[0].id] || {}).f || '#FFFFFF', c: pb((CORES[cenas[0].id] || {}).f || '#FFFFFF') }] : []),
    ...obrasP.map(o => ({ o, src: `${SITE}/${o.img}.webp`, alt: `${o.t}, de ${at.nome}`, f: o.f, c: pb(o.f), w: o.w, h: o.h }))] : [];
  const foto = (x, i) => `<img src="${x.src}"${x.w ? ` width="${x.w}" height="${x.h}"` : ''} alt="${esc(x.alt)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`;
  const passo = (x, i) => `<div class="ps" data-f="${x.f}" data-t="${x.c}"${x.o ? ` id="obra-${obrasP.indexOf(x.o) + 1}"` : ''}>${foto(x, i)}<div class="tx">${x.m
    ? `<p class="ab">${esc(p.texto)}</p><p class="na">Na foto, <a href="${M(x.m)}">${esc(titCurto(x.m))}</a>, ${agoraF.length ? 'em cartaz' : 'que passou'} na agenda. ${x.cr || x.m.cred ? esc(x.cr || x.m.cred) + '.' : ''}</p>`
    : `<h2 style="--l:${Math.max(...x.o.t.split(/\s+/).map(q => q.length))}">${esc(x.o.t)}</h2>${x.o.ano ? `<span class="q">${esc(x.o.ano)}</span>` : ''}<p>${esc(x.o.x)}</p><small>${esc(x.o.cred)}. <a href="${esc(x.o.ver[1])}" rel="noopener">Ver em ${esc(x.o.ver[0])}</a></small>`}</div></div>`;
  const mx = Math.max(1.5, ...passos.map(x => x.w ? x.w / x.h : 0)).toFixed(3);
  const historia = passos.length ? `<section class="az-r" style="--mx:${mx}"><div class="jan"><div class="pas">${passos.map(passo).join('\n')}</div></div></section>` : '';
  const obras = (p.obras || []).slice(0, completo ? OBRAS_COMPLETO : OBRAS_GRATIS), series = [...new Set(obras.map(o => o.serie || ''))];
  const quem = (p.sobre || []).length ? `<div class="az-b">${p.sobre.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : '';
  const fatos = (p.fatos || []).length ? `<dl class="az-d">${p.fatos.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : '';
  /* a galeria do artista: o que está em cartaz lá e os outros nomes da casa, pela obra */
  const minhaGal = galerias.find(n => temPagina.has(n) && ARTISTAS_CASA[n]);
  const colegas = minhaGal ? ARTISTAS_CASA[minhaGal].n.map(n => ({ n, k: slug(n) })).filter(x => x.k !== k).map(x => ({ ...x, o: obraDe(x.k, { artistas: porId['#artistas'] || {}, expos: porId['#expos'] || [] }) })).filter(x => x.o) : [];
  const giro = colegas.length ? [...k].reduce((a, c) => a + c.charCodeAt(0), 0) % colegas.length : 0;
  const naGaleria = colegas.length > 2 ? `<section class="cz-g"><h2>Na mesma casa<br><span class="dn">${linkCasa(minhaGal)}</span></h2>${filaArtistas([...colegas.slice(giro), ...colegas.slice(0, giro)].slice(0, 10))}</section>` : '';
  /* a linha é da mostra: na coletiva entra a foto da mostra, dita assim, porque a obra pode ser de outro artista */
  const linha = m => `<li${m.img ? '' : ' class="sf"'}>${m.img ? `<a class="f" href="${M(m)}" tabindex="-1"><img src="${leveUrl(m, 'p')}" srcset="${leveUrl(m, 'p')} 1x, ${leveUrl(m, 'g')} 2x" alt="${so(m) ? '' : 'Foto da coletiva ' + esc(titCurto(m))}" loading="lazy">${so(m) ? '' : '<small>Foto da coletiva</small>'}</a>` : ''}<div><a href="${M(m)}"><h2>${esc(titCurto(m))}</h2></a>${m.d ? `<p>${esc(frases(m.d, 200))}</p>` : ''}</div><p class="o"><b>${casaDe(m)}</b><span>${esc(cidadeDe(m))}</span><span>${quandoCurto(m)}</span></p></li>`;
  const cidAgora = [...new Set(agora.map(cidadeDe))], junta = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0];
  const anda = historia ? '' : `<section class="az-w">${p.texto ? '' : `<p class="ab">${agora.length ? `Em cartaz ${emNo(cidAgora)}.` : `Já mostrou ${emNo(cidades)}.`}</p>`}<ol>${[...agora.sort((a, b) => !!so(b) - !!so(a) || !!b.img - !!a.img), ...foi].map(linha).join('')}</ol></section>`;
  const mdl = MODELOS.tem(k) && p.texto ? MODELOS.pagina({ k, nome: at.nome, site: SITE, br: BR, agora: agora.map(m => ({ t: titCurto(m), u: M(m), casa: comCidade(m), quando: quandoCurto(m) })) }, p) : null;
  const corpo = mdl ? mdl.corpo : `<div class="cz az">
<h1 class="nc${/[gjpqyç]/.test(at.nome) ? ' ds' : ''}" aria-label="${esc(at.nome)}">${esc(at.nome)}</h1>
<div class="cz-s">${!historia ? '' : `<div class="on"><h2>${agora.length ? 'Onde ver agora' : 'Agenda'}</h2>${onde}${AVISOS ? `<p><a href="#avise" data-k="${k}">Avise-me da próxima mostra</a></p>` : ''}</div>`}${lado.length || contato ? `<dl>${lado.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}${contato ? `<div class="i">${contato}</div>` : ''}</dl>` : ''}</div>
${historia}${p.texto && !historia ? `<section class="az-q"><h2 class="vh">Quem é</h2><p class="ab">${esc(p.texto)}</p>${quem}${fatos}</section>` : ''}
${anda}
${obras.length ? `<div class="pf" data-f="#FFFFFF" data-t="#0A0A0A">${series.map(x => `<section class="pf-s"><h2>${esc(x || 'Obras')}</h2>${filasObra(obras.filter(o => (o.serie || '') === x))}</section>`).join('\n')}</div>` : ''}
<div class="az-p"${historia ? ' data-f="#0A0A0A" data-t="#FFFFFF"' : ''}>
${historia ? `<section class="az-g"><h2 class="sc">Quem é</h2><div>${quem}${fatos}</div></section>` : p.texto ? '' : fatos}
${historia && tambem.length ? `<section class="az-t"><h2 class="sc">${agoraF.length ? 'Também em cartaz' : 'Em cartaz em'}</h2><div class="cz-n">${tambem.map(m => `<div>${texto(m)}</div>`).join('')}</div></section>` : ''}
${historia && resto.length && !(p.cv || []).length ? secao('Já mostrou em', trilhoMostras(vaiAo(resto).map(m => [so(m) ? m : { ...m, img: '' }, `${m.v}, ${m.cid && !m.v.includes(m.cid) ? m.cid + ', ' : ''}${anoGuia(m)}`]))) : ''}
${(p.cv || []).length ? `<section class="az-v"><h2 class="sc">Trajetória</h2><ol>${p.cv.map(([a, t, o]) => `<li><span>${esc(a)}</span><b>${noGuia(t)}</b><i>${lugar(o || '')}</i></li>`).join('')}</ol></section>` : ''}
${(p.colecoes || []).length ? `<section class="az-c"><h2 class="sc">Está nas coleções</h2><p>${p.colecoes.map(x => `<span>${lugar(x)}</span>`).join('')}</p></section>` : ''}
${naGaleria}
${cheio ? '' : `<p class="cz-f">Esta página é sua? <a href="${BR}/para-artistas/#portfolio" data-artista="${esc(at.nome)}">Mande obras e corrija os dados</a></p>`}
${(p.fontes || []).length && !cheio ? `<p class="az-f">Fontes: ${p.fontes.map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${esc(n)}</a>`).join(', ')}</p>` : ''}
</div>
</div>`;

  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Person', name: at.nome,
    url: `${SITE}/a/${k}.html`, jobTitle: 'Artista visual', ...(p.texto ? { description: p.texto } : {}),
    ...(ms.length ? { performerIn: ms.slice(0, 20).map(m => ({ '@type': 'ExhibitionEvent', name: m.t, ...(m.ini ? { startDate: m.ini } : {}), url: M(m), location: { '@type': 'Place', name: m.v, address: { '@type': 'PostalAddress', addressLocality: cidadeDe(m), addressCountry: 'BR' } } })) } : {})
  };

  /* só o nome numa coletiva é pouco para o Google: a página existe, mas só entra na busca quando tiver obra, texto ou mais de uma mostra. Artista que já tinha página em São Paulo continua como estava */
  const magra = ms.every(m => m.cid) && ms.length < 2 && !ms.some(so) && !p.texto && !obras.length && !galerias.length;
  return pagina({ titulo: `${at.nome}: obras e exposições | Vernissages`, noindex: magra, desc, canonical: `${SITE}/a/${k}.html`, corpo, jsonld, wide: true, foto: cart('a/' + k, { nome: at.nome, logo: 'Vernissages' }, ...agoraF, ...ms.filter(so)), scripts: mdl ? mdl.js : `<script src="${SITE}/casa.js"></script>${obras.length ? ZOOM_JS : ''}` });
}

/* ---------- acervo: filtros por situação, ano e espaço ---------- */
function paginaArquivo(expos) {
  const ord = [...expos].sort((a, b) => (b.ini || '').localeCompare(a.ini || ''));
  const porAno = {};
  ord.forEach(e => { const y = anoGuia(e); (porAno[y] = porAno[y] || []).push(e); });
  const anos = Object.keys(porAno).sort().reverse();
  const espacos = [...new Set(ord.flatMap(e => (e.juntas || [e]).map(x => x.v)))].sort((a, b) => a.localeCompare(b, 'pt'));
  const nAgora = ord.filter(e => estado(e).k !== 'off').length;

  const corpo = `
<h1 class="g">Acervo</h1>
<p class="lede">${expos.length - nAgora} exposições que já passaram, desde ${COMECO}. O que está em cartaz fica na <a href="${SITE}/">Agenda</a>.</p>
<input class="busca" id="q" type="search" placeholder="Buscar título, artista, espaço ou bairro" autocomplete="off">
<div class="chips" id="fy"${anos.length < 2 ? ' hidden' : ''}><span class="rot">Ano</span>
<button type="button" class="chip on" data-y="all">Todos</button>${anos.map(y => `<button type="button" class="chip" data-y="${y}">${y}</button>`).join('')}</div>
<div class="chips"><span class="rot">Espaço</span><select class="sel" id="fv" aria-label="Espaço"><option value="all">Todos os espaços</option>${espacos.map(v => `<option value="${esc(slug(v))}">${esc(v)}</option>`).join('')}</select></div>
<div class="cont" id="cont" aria-live="polite"></div>
${anos.map(y => `<section class="ano" data-y="${y}">${anos.length > 1 ? `<h2>${y}</h2>` : ''}
<ul class="lista">
${porAno[y].map(e => itemMostra(e)).join('\n')}
</ul></section>`).join('\n')}
<button type="button" class="mais" id="mais" hidden>Ver mais</button>`;

  const scripts = `<script>
(function(){
var st={y:'all',v:'all',q:''},lis=[].slice.call(document.querySelectorAll('ul.lista li')),secs=[].slice.call(document.querySelectorAll('section.ano'));
var lim=48;
function ap(mais){
  var n=0;lim=mais===true?lim+48:48;
  lis.forEach(function(li){
    /* sem busca, só o que já passou; buscando ou escolhendo um espaço, tudo */
    var ok=(st.q||st.v!=='all'||li.dataset.s==='off')&&(st.y==='all'||li.dataset.y===st.y)&&(st.v==='all'||li.dataset.v.split(' ').indexOf(st.v)>-1)&&(!st.q||li.dataset.b.indexOf(st.q)>-1);
    if(ok)n++;li.style.display=ok&&n<=lim?'':'none';
  });
  document.getElementById('mais').hidden=n<=lim;
  secs.forEach(function(s){var v=[].some.call(s.querySelectorAll('li'),function(li){return li.style.display!=='none'});s.style.display=v?'':'none';});
  document.getElementById('cont').innerHTML='<b>'+n+'</b> mostra'+(n===1?'':'s');
}
function chips(id,chave){document.getElementById(id).addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;[].forEach.call(this.querySelectorAll('.chip'),function(c){c.classList.toggle('on',c===b)});st[chave]=b.dataset[chave];ap();});}
chips('fy','y');
document.getElementById('mais').addEventListener('click',function(){ap(true)});
document.getElementById('fv').addEventListener('change',function(){st.v=this.value;ap();});
document.getElementById('q').addEventListener('input',function(){st.q=this.value.toLowerCase().trim();ap();});
ap();
})();
</script>`;

  return pagina({
    titulo: 'Acervo de exposições em São Paulo | Vernissages SP',
    desc: `Arquivo histórico com ${expos.length} exposições de galerias e museus de São Paulo: título, artistas, espaço, bairro e período.`,
    foto: cart('acervo', { nome: 'Acervo', vez: 1 }, ...vitrine), canonical: `${SITE}/arquivo.html`, corpo, wide: true, scripts, ogTipo: 'website'
  });
}

/* ---------- acervo do Brasil: tudo que entrou na agenda, de todas as cidades. Mora em vernissages.com.br/acervo/ ---------- */
function paginaAcervo(expos) {
  const ord = [...expos].sort((a, b) => !!b.img - !!a.img || (b.ini || b.fim || '').localeCompare(a.ini || a.fim || ''));
  const cont = {}; ord.forEach(m => { cont[cidadeDe(m)] = (cont[cidadeDe(m)] || 0) + 1; });
  const cids = Object.keys(cont), so1 = m => artistasDe(m).length === 1 && !m.col, foi = ord.filter(m => estado(m).k === 'off').length;
  const it = m => { const k = estado(m).k; return `<li data-s="${k === 'off' ? 'off' : 'on'}" data-y="${anoGuia(m)}" data-c="${slug(cidadeDe(m))}" data-b="${esc((m.t + ' ' + (m.a || '') + ' ' + m.v + ' ' + cidadeDe(m)).toLowerCase())}">
${m.img ? `<a class="thl" href="${linkMostra(m)}" tabindex="-1" aria-hidden="true">${rc(leveUrl(m, 'p'), 'th')}</a>` : ''}
<div class="tx"><a class="t" href="${linkMostra(m)}">${esc(titCurto(m))}</a>${quemMostra(m) ? `<div class="l2">${esc(quemMostra(m))}</div>` : ''}<div class="l3">${comCidade(m)}<br><span>${quandoCurto(m)}</span></div></div></li>`; };
  const cs = Object.entries(cont).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt')), capa = c => { const m = ord.find(x => x.img && so1(x) && (!c || cidadeDe(x) === c)) || ord.find(x => x.img && (!c || cidadeDe(x) === c)); return m ? ` data-o="${leveUrl(m, 'g')}" data-l="${esc(quemMostra(m) || titCurto(m))}"` : ''; };
  const corpo = `<style>
.wrap .av{--tt:clamp(34px,min(4.2vw,7.6svh),84px)}.av button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left;letter-spacing:inherit}.av :focus-visible{outline:2px solid currentColor;outline-offset:4px}
.av-f{font-weight:800;font-size:var(--tt);line-height:1.08;letter-spacing:-.036em;margin:clamp(14px,2.4vh,28px) 0 0;text-wrap:balance}.av-f button{text-decoration:underline;text-decoration-thickness:.07em;text-underline-offset:.13em}.av-f button::after{content:"";display:inline-block;width:.3em;height:.3em;border:solid;border-width:0 .085em .085em 0;transform:translateY(-.2em) rotate(45deg);margin:0 .14em 0 .3em;transition:transform .35s cubic-bezier(.2,.8,.2,1)}.av-f button[aria-expanded=true]::after{transform:translateY(.02em) rotate(225deg)}
.av-c{display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s cubic-bezier(.3,.1,.1,1);visibility:hidden}.av-c.on{grid-template-rows:1fr;visibility:visible}.av-c>div{overflow:hidden;min-height:0;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px}
.av-n{grid-column:1/10;columns:3;column-gap:24px;list-style:none;margin:0;padding:clamp(22px,4vh,44px) 0 8px}.av-n li{break-inside:avoid}.av-n button{display:block;width:100%;padding:.2em 0;font-weight:700;font-size:clamp(19px,min(1.75vw,3.3svh),32px);line-height:1.15;letter-spacing:-.028em;transition:opacity .2s}.av-n small{font-size:14px;font-weight:500;letter-spacing:0;margin-left:.5em;color:#6b6b6b}.av-n:hover button{opacity:.38}.av-n button:hover,.av-n button:focus-visible{opacity:1!important}.av-n button[aria-pressed=true] b{text-decoration:underline;text-decoration-thickness:.08em;text-underline-offset:.18em}.av-n b{font-weight:inherit}.av-n button:disabled{opacity:.25!important;cursor:default}
.av-o{grid-column:10/13;margin:0;padding-top:clamp(28px,4.6vh,50px);display:flex;flex-direction:column}.av-o div{position:relative;flex:1;min-height:0}.av-o img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:0 0;opacity:0;transition:opacity .35s}.av-o img.on{opacity:1}
.av-b{display:flex;align-items:baseline;flex-wrap:wrap;gap:12px 28px;margin:clamp(26px,4.6vh,52px) 0 clamp(28px,5vh,56px)}.av-b input{flex:1 1 300px;min-width:0;font:inherit;font-weight:700;font-size:clamp(20px,1.75vw,32px);letter-spacing:-.028em;line-height:1.2;border:0;border-bottom:3px solid;border-radius:0;background:none;padding:0 0 9px;color:inherit}.av-b input:focus{outline:0;box-shadow:0 3px 0}.av-b input::placeholder{color:#767676;opacity:1}.av-s{display:flex;gap:24px;font-weight:700;font-size:clamp(18px,1.4vw,24px);letter-spacing:-.014em}.av-s button{padding:6px 0;opacity:.6;transition:opacity .2s}.av-s button:hover{opacity:.85}.av-s button[aria-pressed=true]{opacity:1;box-shadow:inset 0 -3px}
@media(max-width:800px){.av-c>div{display:block}.av-o{display:none}.av-n{columns:2;column-gap:16px}.av-n button{padding:.32em 0}.av-n small{margin-left:.35em}.av-b{display:block}.av-b input{width:100%}.av-s{margin-top:14px}}
@media(prefers-reduced-motion:reduce){.av *{transition:none!important}}
</style><div class="av"><h1 class="g">Acervo</h1>
<p class="av-f" aria-live="polite"><span id="av-t">${ord.length} mostras em</span> <button type="button" id="av-q" aria-expanded="false" aria-controls="av-c">todas as cidades</button></p>
<div class="av-c" id="av-c"><div><ul class="av-n"><li><button type="button" data-c="all" aria-pressed="true"${capa('')}><b>Todas</b><small>${ord.length}</small></button></li>${cs.map(([c, n]) => `<li><button type="button" data-c="${slug(c)}" aria-pressed="false"${capa(c)}><b>${esc(c)}</b><small>${n}</small></button></li>`).join('')}</ul><figure class="av-o" aria-hidden="true"><div><img alt=""><img alt=""></div></figure></div></div>
<div class="av-b"><input id="q" type="search" placeholder="Título, artista ou espaço" aria-label="Título, artista ou espaço" autocomplete="off"><div class="av-s" id="fs" role="group" aria-label="Acervo"><button type="button" data-s="all" aria-pressed="true">Tudo</button><button type="button" data-s="on" aria-pressed="false">Em cartaz</button>${foi ? '<button type="button" data-s="off" aria-pressed="false">Já passou</button>' : ''}</div></div></div>
<ul class="lista">
${ord.map(it).join('\n')}
</ul>
<button type="button" class="mais" id="mais" hidden>Ver mais</button>`;
  const scripts = `<script>(function(){
var st={s:'all',c:'all',q:''},lim=48,D=document,$=function(i){return D.getElementById(i)},sem=function(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()},G=D.documentElement.lang.slice(0,2);
var X=G=='en'?['shows','show','in','in','all cities','Nothing found']:G=='es'?['muestras','muestra','en','en','todas las ciudades','Nada por aquí']:['mostras','mostra','em','no','todas as cidades','Nada por aqui'];
var L=[].map.call(D.querySelectorAll('ul.lista li'),function(li){return{e:li,d:li.dataset,b:sem(li.dataset.b)}}),ul=D.querySelector('ul.lista'),B=[].slice.call(D.querySelectorAll('.av-n button')),Q=$('av-q'),P=$('av-c');
/* sem filtro nenhum as cidades se revezam: São Paulo tem muito mais mostras e tomaria a tela */
var mix=(function(){var g={},o=[],r=[];L.forEach(function(x){if(!g[x.d.c]){g[x.d.c]=[];o.push(x.d.c)}g[x.d.c].push(x)});for(var i=0;r.length<L.length;i++)o.forEach(function(c){if(g[c][i])r.push(g[c][i])});return r})();mix.forEach(function(x){ul.appendChild(x.e)});
function ap(m){lim=m===true?lim+48:48;var n=0,k={all:0},p=sem(st.q.trim()).split(/\\s+/).filter(Boolean);
mix.forEach(function(x){var a=(st.s==='all'||x.d.s===st.s)&&p.every(function(w){return x.b.indexOf(w)>-1}),ok=a&&(st.c==='all'||x.d.c===st.c);if(a){k.all++;k[x.d.c]=(k[x.d.c]||0)+1}if(ok)n++;x.e.style.display=ok&&n<=lim?'':'none'});
B.forEach(function(b){var c=b.dataset.c,q=k[c]||0;b.lastChild.textContent=q||'';b.disabled=!q&&c!==st.c&&c!=='all';b.setAttribute('aria-pressed',c===st.c)});
var rio=st.c==='rio-de-janeiro',nome=st.c==='all'?X[4]:B.filter(function(b){return b.dataset.c===st.c})[0].firstChild.textContent;
$('mais').hidden=n<=lim;$('av-t').textContent=n?n+' '+X[n>1?0:1]+' '+X[rio?3:2]:X[5]+' '+X[rio?3:2];Q.textContent=nome}
/* a obra da cidade em que o mouse está */
var I=[].slice.call(D.querySelectorAll('.av-o img')),v=0;function obra(b){var u=b.dataset.o;if(!u||I[v].getAttribute('src')===u)return;var n=1-v,i=I[n];i.onload=function(){if(i.getAttribute('src')!==u)return;I[v].classList.remove('on');i.classList.add('on');v=n};i.classList.remove('on');i.src=u}
function abre(x){P.classList.toggle('on',x);Q.setAttribute('aria-expanded',x);if(x)obra(B.filter(function(b){return b.dataset.c===st.c})[0])}
Q.onclick=function(){abre(!P.classList.contains('on'))};
B.forEach(function(b){b.onpointerenter=function(e){if(e.pointerType==='mouse'&&!b.disabled)obra(b)};b.onfocus=function(){obra(b)};b.onclick=function(){st.c=b.dataset.c;ap();abre(false);Q.focus({preventScroll:true})}});
addEventListener('keydown',function(e){if(e.key==='Escape'&&P.classList.contains('on')){abre(false);Q.focus()}});D.addEventListener('click',function(e){if(P.classList.contains('on')&&!P.contains(e.target)&&!Q.contains(e.target))abre(false)});
$('fs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;[].forEach.call(this.children,function(c){c.setAttribute('aria-pressed',c===b)});st.s=b.dataset.s;ap()});
$('q').oninput=function(){st.q=this.value;ap()};$('mais').onclick=function(){ap(true)};ap()})();</script>`;
  return pagina({ titulo: 'Acervo de exposições no Brasil | Vernissages SP', desc: `${ord.length} exposições em galerias e museus de ${cids.length} cidades do Brasil: título, artista, espaço, cidade e período.`, foto: cart('acervo-brasil', { nome: 'Acervo', vez: 1 }, ...vitrine), canonical: `${SITE}/acervo.html`, corpo, wide: true, scripts, ogTipo: 'website' });
}

/* ---------- artistas: busca, índice A-Z e ordem por número de mostras ---------- */
const OBRA_MOUSE = `<script>(function(){var raiz=document.querySelector('#at,.cz-a');if(!raiz)return;
/* a obra acompanha o mouse, sempre do lado que tem espaço */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  var im=new Image(),cx=document.createElement('div'),alvo=null; cx.className='at-o'; cx.appendChild(im); im.alt=''; document.body.appendChild(cx);
  function poe(e){var w=cx.offsetWidth,h=cx.offsetHeight,g=document.createRange(),y=e.clientY-h/2; g.selectNodeContents(alvo); var r=g.getBoundingClientRect(),x=r.right+24; if(x+w>innerWidth-16)x=r.left-w-24; cx.style.transform='translate('+Math.max(16,x)+'px,'+Math.max(76,Math.min(innerHeight-h-16,y))+'px)';}
  raiz.addEventListener('pointerover',function(e){var a=e.target.closest('a[data-o]'); if(a===alvo)return; alvo=a; cx.classList.remove('on'); if(!a)return; im.onload=function(){if(alvo===a){poe(e);cx.classList.add('on');}}; im.src=a.dataset.o;});
  raiz.addEventListener('pointermove',function(e){if(alvo)poe(e);}); raiz.addEventListener('pointerleave',function(){alvo=null;cx.classList.remove('on');}); addEventListener('scroll',function(){alvo=null;cx.classList.remove('on');},{passive:true});
}
})();</script>`;
function paginaArtistas(artistas, acervo) {
  const ks = Object.keys(artistas).sort((a, b) => artistas[a].nome.localeCompare(artistas[b].nome, 'pt'));
  const letra = k => { const c = artistas[k].nome.normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
  const grupos = {};
  ks.forEach(k => (grupos[letra(k)] = grupos[letra(k)] || []).push(k));
  const letras = Object.keys(grupos).sort((a, b) => a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)), id = l => 'l-' + (l === '#' ? 'num' : l);
  const porId = Object.fromEntries(acervo.expos.map(e => [e.id, e])), agora = new Set(acervo.expos.filter(e => e.cid ? estado(e).k === 'on' : false).concat(emCartaz(acervo)).map(e => e.id));
  const on = k => artistas[k].mostras.some(m => agora.has(m)), nOn = ks.filter(on).length;
  /* obra que aparece ao passar o mouse: só de individual, para não mostrar trabalho de outra pessoa */
  const obra = k => { const m = artistas[k].mostras.map(x => porId[x]).filter(x => x && x.img && !x.col && artistasDe(x).length === 1).sort((a, b) => (b.ini || '').localeCompare(a.ini || ''))[0]; return m ? leveUrl(m, 'p') : ''; };
  const link = k => { const o = obra(k); return `<li${on(k) ? ' class="on"' : ''} data-b="${esc([artistas[k].nome, ...new Set(artistas[k].mostras.map(m => porId[m]).filter(Boolean).map(cidadeDe))].join(' | ').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())}"><a href="${urlArt(k)}"${o ? ` data-o="${esc(o)}"` : ''}>${esc(artistas[k].nome)}</a></li>`; };

  const corpo = `<div class="at" id="at">
<h1 class="g"><span class="at-v" id="vest">Artistas</span></h1>
<div class="at-f"><div class="at-m" id="ord"><button type="button" data-o="todos" aria-pressed="true">Todos <span>${ks.length}</span></button><button type="button" data-o="on" aria-pressed="false">Em cartaz agora <span>${nOn}</span></button></div>
<input class="busca" id="q" type="search" placeholder="Buscar artista ou cidade" aria-label="Buscar artista ou cidade" autocomplete="off"></div>
<nav class="at-z" id="az" aria-label="Ir para a letra">${letras.map(l => `<a href="#${id(l)}">${l}</a>`).join('')}</nav>
<p class="vh" id="cont" aria-live="polite"></p>
${letras.map(l => `<section id="${id(l)}"><h2>${l}</h2><ul>
${grupos[l].map(link).join('\n')}
</ul></section>`).join('\n')}
<p class="at-n" id="nada" hidden>Ninguém com esse nome por aqui ainda.</p>
</div>
<p class="cz-f">É artista? <a href="${BR}/para-artistas/">Tenha a sua página</a></p>`;

  const scripts = `<script>
(function(){
var q='',so=false,raiz=document.getElementById('at'),lis=[].slice.call(raiz.querySelectorAll('li')),secs=[].slice.call(raiz.querySelectorAll('section')),zs=[].slice.call(document.querySelectorAll('#az a'));
function ap(){
  var n=0; lis.forEach(function(l){var ok=(!q||l.dataset.b.indexOf(q)>-1)&&(!so||l.className==='on');l.hidden=!ok;if(ok)n++;});
  secs.forEach(function(s,i){var v=!!s.querySelector('li:not([hidden])');s.hidden=!v;zs[i].classList.toggle('no',!v);});
  document.getElementById('nada').hidden=n>0; document.getElementById('cont').textContent=n+(n===1?' artista':' artistas');
}
document.getElementById('q').addEventListener('input',function(){q=this.value.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim();ap();});
document.getElementById('ord').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;so=b.dataset.o==='on';[].forEach.call(this.children,function(c){c.setAttribute('aria-pressed',String(c===b))});ap();});
ap();
/* o título veste uma obra em cartaz, outra a cada dia. Obra dentro da letra é só no título de abertura (Lucas, 26/12/2026).
   Obra clara demais apagaria a letra, então fica o preto */
var V=document.getElementById('vest'),vez=0;
function veste(V,u,ok){var im=new Image(),id=++vez;im.onload=function(){if(id!==vez)return;var c=document.createElement('canvas'),x=c.getContext('2d'),s=0,d;c.width=12;c.height=4;x.drawImage(im,0,im.height*.4,im.width,im.width/4,0,0,12,4);try{d=x.getImageData(0,0,12,4).data}catch(e){return}for(var i=0;i<d.length;i+=4)s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;if(s/48>165)return ok&&ok();V.style.backgroundImage='url("'+u+'")';V.classList.add('on');};im.src=u;}
var com=[].slice.call(raiz.querySelectorAll('li.on a[data-o]')),k=com.length?Math.floor(Date.now()/864e5)*7%com.length:0,t=0;
function prox(){if(t++<8&&com.length)veste(V,com[(k+t*5)%com.length].dataset.o,prox);}prox();
})();
</script>` + OBRA_MOUSE;

  return pagina({
    titulo: 'Artistas em exposição no Brasil | Vernissages',
    desc: `${ks.length} artistas com mostras em galerias e museus do Brasil: onde ver agora e por onde cada um já passou.`,
    foto: cart('artistas', { nome: 'Artistas', vez: 2, logo: 'Vernissages' }, ...vitrine), canonical: `${SITE}/artistas.html`, corpo, wide: true, scripts, ogTipo: 'website'
  });
}

/* ---------- editais, chamadas, residências e prêmios ---------- */
const CAT_EDITAL = { fomento: 'Edital', residencia: 'Residência', premio: 'Prêmio', chamada: 'Chamada', bolsa: 'Bolsa' };
const PLURAL_EDITAL = { fomento: 'Editais', residencia: 'Residências', premio: 'Prêmios', chamada: 'Chamadas', bolsa: 'Bolsas' };
const ONDE_EDITAL = { sp: 'São Paulo', brasil: 'Brasil', exterior: 'Exterior' };

function estadoEdital(ed) {
  if (!ed.prazo) return { k: 'soon', txt: 'FLUXO CONTÍNUO', curto: 'contínuo', n: 9999 };
  if (ed.prazo < HOJE) return { k: 'off', txt: 'ENCERRADO', curto: dCurta(ed.prazo), n: -1 };
  const dias = difDias(HOJE, ed.prazo);
  if (dias === 0) return { k: 'soon', txt: 'ÚLTIMO DIA', curto: 'hoje', n: 0 };
  if (dias <= 7) return { k: 'soon', txt: `FALTAM ${dias} DIA${dias > 1 ? 'S' : ''}`, curto: dCurta(ed.prazo), n: dias };
  return { k: 'on', txt: 'ABERTO', curto: dCurta(ed.prazo), n: dias };
}

/* radar: o que a busca automática achou (sites de arte e Instagram). Fora do prazo some sozinho. */
/* links que não abrem mais ou que dizem que encerrou (links-editais.js confere todo dia) */
const MORTOS = (() => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'radar/links-mortos.json'), 'utf8')); } catch (_) { return {}; } })(), linkVivo = l => !(MORTOS[l] && MORTOS[l].fora);
function carregarRadar() {
  const out = [];
  for (const [arq, via] of [['radar/editais.json', 'sites'], ['radar/editais-ig.json', 'instagram'], ['radar/editais-perfis.json', 'instagram'], ['radar/editais-sites.json', 'site'], ['radar/editais-mapas.json', 'site'], ['radar/editais-apoio.json', 'plataforma'], ['radar/editais-resartis.json', 'plataforma']]) {
    try {
      const j = JSON.parse(fs.readFileSync(path.join(RAIZ, arq), 'utf8'));
      (j.itens || []).forEach(x => {
        if (!x || !x.t || !x.link || !linkVivo(x.link)) return;
        /* ruído: chamada já fechada, conversa, palestra e resultado não são oportunidade aberta */
        if (/inscri[çc][õo]es\s+(fechadas|encerradas)|\bencerrad[ao]s?\b|\bresultado\b|bate-papo|\bconversa\b|palestra|jardin|\bgarden|webinar|\bart fair\b|for galleries|\bexhibitors?\b|light festival|\bbooth\b|lan[çc]amento de livro|\bprecisa (daquela for[çc]a|de ajuda)\b|temos na equipe|one swipe away/i.test(x.t)) return;
        /* perfil de listas no Instagram: sem prazo é propaganda ou resposta a dúvida, não chamada */
        if (via === 'instagram' && !x.prazo && x.onde === 'exterior') return;
        /* residência só de teatro não é para o leitor daqui */
        if (/\bplaywrights?\b|theatre-makers/i.test(x.resumo || '') && !/visual art/i.test(x.resumo || '')) return;
        const vivo = x.prazo ? x.prazo >= HOJE : (x.pub ? difDias(x.pub, HOJE) <= 45 : (x.visto && difDias(x.visto, HOJE) <= 10));
        if (vivo) out.push({ ...x, via: x.via || via });
      });
    } catch (_) { /* arquivo ainda não existe */ }
  }
  /* a mesma chamada aparece em notícia, Instagram e página oficial: fica uma vez (por link e por título) */
  const chave = x => String(x.t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 48);
  /* e a mesma residência listada duas vezes pelo Res Artis (só muda o período): mesmos 3 últimos termos do endereço */
  const fim3 = x => { try { return new URL(x.link).pathname.split('/').filter(Boolean).pop().split('-').slice(-3).join('-'); } catch (_) { return ''; } };
  const vistos = new Set(), titulos = new Set(), enderecos = new Set();
  return out.filter(x => {
    const k = chave(x), e3 = /resartis\.org/.test(x.link) ? 'ra|' + fim3(x) : '';
    if (vistos.has(x.link) || titulos.has(k) || (e3 && enderecos.has(e3))) return false;
    vistos.add(x.link); titulos.add(k); if (e3) enderecos.add(e3); return true; })
    .sort((a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999') || (b.pub || '').localeCompare(a.pub || ''));
}

function paginaEditais(editais) {
  const radar = carregarRadar(); editais = editais.filter(e => linkVivo(e.link));
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const ondeDe = txt => /são paulo|sp\b/i.test(txt || '') ? 'sp' : /exterior|internacional|londres|lisboa|paris|berlim/i.test(txt || '') ? 'exterior' : 'brasil';

  /* o conferido à mão vale mais que o mesmo link achado pelo radar */
  const semBarra = l => String(l || '').replace(/\/$/, ''), conferidos = new Set(editais.flatMap(e => [e.link, ...(e.tb || [])]).map(semBarra));
  /* uma lista só: os editais conferidos à mão e os achados do radar, ordenados pelo prazo */
  const todos = [
    ...editais.map(e => {
      const cat = e.cat in CAT_EDITAL ? e.cat : 'chamada';
      return { conf: true, t: e.t, org: e.org || '', cat, onde: ondeDe(e.onde), prazo: e.prazo || '', link: e.link || '#', d: e.d || '', taxa: e.taxa || '', custo: e.custo || '', taxaTxt: e.custo === 'taxa' ? e.taxa : '', cidade: e.cidade || '', comeco: e.comeco || '',
        meta: [e.quem ? 'Quem pode: ' + e.quem : '', e.onde ? 'Abrangência: ' + e.onde : '', e.valor || '', e.taxa ? 'Inscrição ' + e.taxa : '', e.fonte ? 'Fonte: ' + e.fonte : ''].filter(Boolean).join(' · ') };
    }),
    ...radar.filter(r => !conferidos.has(semBarra(r.link))).map(r => {
      const cat = r.cat in CAT_EDITAL ? r.cat : 'chamada';
      return { conf: false, t: r.t, org: r.fonte || '', cidade: r.cidade || '', cat, onde: r.onde in ONDE_EDITAL ? r.onde : 'brasil', prazo: r.prazo || '', link: r.link, d: r.resumo || '', pub: r.pub, custo: r.custo || '', taxaTxt: r.taxaTxt || '', cita: r.cita || [],
        meta: r.via === 'site' ? 'Lido na página oficial de quem abriu a chamada' : r.via === 'plataforma' ? 'Listado por ' + String(r.fonte || '').split(' · ')[0] + '; o link leva à página do programa' : 'Achado automaticamente' + (r.via === 'instagram' ? ' no Instagram' : '') };
    })
  ].map(x => ({ ...x, st: estadoEdital({ prazo: x.prazo }) }));

  /* residência em que o artista paga (lido da página da chamada): não é edital, vai para uma seção própria, no fim */
  const pago = x => x.custo === 'taxa';
  const grupo = x => !x.prazo ? 4 : x.st.n < 0 ? 5 : x.st.n <= 7 ? 1 : x.st.n <= 30 ? 2 : 3;
  const TITULO = { 1: ['Fecham esta semana', 'corra'], 2: ['Fecham neste mês', 'até 30 dias'], 3: ['Mais adiante', 'com folga'], 4: ['Sem data de fim', 'fluxo contínuo ou prazo que não consegui ler'], 5: ['Encerrados', 'só para consulta'], 6: ['Residências em que o artista paga', 'hospedagem e ateliê cobrados de quem vai'] };
  todos.sort((a, b) => grupo(a) - grupo(b) || ((a.custo === 'taxa') - (b.custo === 'taxa')) || (a.prazo || '9999').localeCompare(b.prazo || '9999') || (b.conf - a.conf));

  const abertos = todos.filter(x => x.st.n >= 0 && !pago(x));
  const comTaxa = todos.filter(x => x.st.n >= 0 && pago(x));
  const fecham7 = abertos.filter(x => x.prazo && x.st.n <= 7).length;
  try { fs.writeFileSync(path.join(RAIZ, 'radar', 'resumo.json'), JSON.stringify({ abertos: abertos.length, fecham7, atualizado: HOJE })); } catch (_) {}
  /* o que fecha primeiro, para o card de editais do Instagram (editais-post.js): sem taxa, com prazo, ainda aberto */
  try {
    const prox = abertos.filter(x => x.prazo).sort((a, b) => a.prazo.localeCompare(b.prazo) || (b.conf - a.conf)).slice(0, 12)
      .map(x => ({ t: x.t, org: x.org || '', cat: CAT_EDITAL[x.cat], onde: ONDE_EDITAL[x.onde], prazo: x.prazo, dias: x.st.n, conf: !!x.conf, link: x.link }));
    fs.writeFileSync(path.join(RAIZ, 'radar', 'proximos.json'), JSON.stringify({ gerado: HOJE, itens: prox }, null, 1));
  } catch (_) {}

  const slug = x => 'e-' + String(x.t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  /* lembrete no calendário: evento de dia inteiro na data do prazo, com alarme 3 dias antes (.ics gerado no próprio link) */
  const ics = x => 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vernissages SP//Editais//PT', 'BEGIN:VEVENT', 'UID:' + slug(x) + '@vernissagessp.com.br', 'DTSTAMP:' + HOJE.replace(/-/g, '') + 'T120000Z', 'DTSTART;VALUE=DATE:' + x.prazo.replace(/-/g, ''), 'SUMMARY:Prazo: ' + String(x.t).replace(/[,;\n]/g, ' ').slice(0, 90), 'DESCRIPTION:' + x.link, 'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY', 'DESCRIPTION:Faltam 3 dias', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'));
  const data = x => x.prazo
    ? `<div class="e2d ${x.st.k}"><b>${+x.prazo.slice(8)}</b><i>${MES[+x.prazo.slice(5, 7) - 1]}${x.prazo.slice(0, 4) !== HOJE.slice(0, 4) ? ' ' + x.prazo.slice(2, 4) : ''}</i><span>${x.st.n === 0 ? 'último dia' : x.st.n > 0 ? 'faltam ' + x.st.n + (x.st.n > 1 ? ' dias' : ' dia') : 'encerrado'}</span></div>`
    : `<div class="e2d off"><b>?</b><span>ver no site</span></div>`;

  /* custo para o artista: 'taxa' (valor lido da página), 'livre' (edital, prêmio, bolsa, prazo conferido ou "com apoio") ou 'nd' (não informado) */
  const custoK = x => x.custo === 'taxa' ? 'taxa' : (x.conf || x.custo === 'apoio' || ['fomento', 'bolsa', 'premio'].includes(x.cat)) ? 'livre' : 'nd';
  /* título arrumado para ler: título TODO EM MAIÚSCULAS vira frase, sobra de separador no fim sai, espaço duplo some */
  const limpaT = t => {
    let s = String(t).replace(/\s+/g, ' ').replace(/[\s\-–—|·:]+$/, '').replace(/^[\s\-–—|·:]+/, '').trim();
    const letras = s.replace(/[^A-Za-zÀ-ÿ]/g, '');
    if (letras.length > 8 && letras.replace(/[^A-ZÀ-Ý]/g, '').length / letras.length > 0.6) {
      /* tudo em maiúsculas vira Title Case (preserva nome próprio: Brazil, Milan), com as palavrinhas em minúscula */
      const mini = /^(of|the|in|and|at|for|on|a|an|to|de|da|do|das|dos|e|em|na|no|para|com)$/;
      s = s.toLowerCase().replace(/[a-zà-ÿ0-9][a-zà-ÿ0-9'’]*/g, (w, i) => (i > 0 && mini.test(w)) ? w : w.charAt(0).toUpperCase() + w.slice(1));
    }
    return s.replace(/R\$ /g, 'R$\u00a0').replace(/ [—–] /g, ', ');
  };
  /* a mesma lista, em dados, para a home do vernissages.com.br (nacional.js leva para br/): nunca aponta para link que já saiu daqui */
  try { fs.writeFileSync(path.join(RAIZ, 'radar', 'abertos.json'), JSON.stringify(abertos.map(x => ({ t: limpaT(x.t), u: x.link, p: x.prazo, on: /viagem/i.test(x.cidade) ? 'Internacional' : x.cidade || x.org || '', br: x.onde === 'exterior' ? 0 : 1, g: x.conf && /gratuita/i.test(x.taxa) ? 1 : 0 })))); } catch (_) {}
  /* Duas peças, duas hierarquias. O leitor é de São Paulo: o que é do Brasil ganha card grande, com resumo (é onde ele
     age primeiro); o exterior vira um índice compacto, por prazo, que se varre em segundos. Encerrado não entra. */
  const etiqueta = x => x.custo === 'taxa' ? `<div class="cd-et taxa"><i></i><b>Com taxa</b> ${esc(x.taxaTxt)}</div>`
    : x.custo === 'parcial' ? `<div class="cd-et"><i></i><b>Financiada em parte</b> confira o valor</div>`
    : x.custo === 'apoio' ? `<div class="cd-et ok"><i></i><b>Com apoio</b> bolsa ou sem taxa</div>`
    : x.custo === 'indefinido' ? `<div class="cd-et nd"><i></i><b>Custo não informado</b></div>`
    : x.conf && x.taxa ? `<div class="cd-et ok"><i></i><b>Inscrição</b> ${esc(x.taxa)}</div>` : '';
  /* resumo só quando é texto de gente: raspagem de menu de site, aviso de javascript e o resumo genérico do Res Artis ficam de fora */
  const descOk = x => !!x.d && x.d.length > 50 && !/Pular para|Menu |javascript|navegador|Digite aqui|cookies|\| EN|Seu navegador|leva ao programa/i.test(x.d) && !x.d.trim().toLowerCase().startsWith(String(x.t).trim().toLowerCase().slice(0, 25));
  const quandoCurto = x => x.prazo ? `${+x.prazo.slice(8)} ${MES[+x.prazo.slice(5, 7) - 1]}${x.prazo.slice(0, 4) !== HOJE.slice(0, 4) ? ' ' + x.prazo.slice(2, 4) : ''}` : 'Sem data';
  const faltam = x => !x.prazo ? 'ver no site' : x.st.n === 0 ? 'último dia' : x.st.n === 1 ? 'falta 1 dia' : 'faltam ' + x.st.n + ' dias';
  const dados = (x, g, extra, cls) => `class="${cls}${x.prazo && x.st.n <= 7 ? ' urg' : ''}${extra ? ' mais' : ''}" id="${slug(x)}" data-c="${x.cat}" data-o="${x.onde}" data-g="${g}" data-p="${x.prazo ? 1 : 0}" data-v="${x.conf ? 1 : 0}" data-n="${x.prazo ? x.st.n : ''}" data-k="${custoK(x)}" data-b="${esc([x.t, x.org, CAT_EDITAL[x.cat], PLURAL_EDITAL[x.cat], ONDE_EDITAL[x.onde], lugarE(x), x.d].join(' ').toLowerCase())}"`;
  const emIngles = x => { const t = String(x.t); return !/[ãçõáéíóúâêô]/i.test(t) && (t.match(/\b(the|of|and|for|in|with|residency|open call|program|artist|artists|call)\b/gi) || []).length >= 2; };
  const orgDe = x => x.org ? String(x.org).split(' · ').pop().replace(/\s*\(.*$/, '') : '';
  const botoes = x => `<a class="cd-ab" href="${esc(x.link)}" target="_blank" rel="noopener">Abrir</a>${x.prazo ? `<a class="e2ics" href="${ics(x)}" download="prazo-${slug(x)}.ics">Lembrete</a>` : ''}`;
  /* uma linha só, para Brasil e exterior: prazo, o que é, condições. No Brasil o título é maior e tem resumo. */
  /* resumo cortado no meio da palavra volta até a última pausa; país vem em inglês nas listas de fora */
  const inteiro = d => { const t = String(d).trim(); if (/[.!?…]$/.test(t)) return t; const c = t.replace(/[^.;!?]*$/, '').replace(/[;\s]+$/, ''); return c.length > 40 ? c.replace(/([^.!?])$/, '$1.') : t.replace(/\s+\S*$/, '') + '…'; };
  /* onde é: primeiro a cidade conferida, depois o país do Res Artis, depois o que o texto da chamada disser */
  const PAIS = { Brazil: 'Brasil', Italy: 'Itália', Portugal: 'Portugal', Spain: 'Espanha', France: 'França', Germany: 'Alemanha', Serbia: 'Sérvia', Nepal: 'Nepal', Greece: 'Grécia', Colombia: 'Colômbia', 'United States': 'Estados Unidos', USA: 'Estados Unidos', 'United Kingdom': 'Reino Unido', Japan: 'Japão', Estonia: 'Estônia', Finland: 'Finlândia', Iceland: 'Islândia', Netherlands: 'Países Baixos', Mexico: 'México', India: 'Índia', Austria: 'Áustria', Switzerland: 'Suíça', Belgium: 'Bélgica', Croatia: 'Croácia', Turkey: 'Turquia', Morocco: 'Marrocos', Poland: 'Polônia', Hungary: 'Hungria', Ireland: 'Irlanda', Canada: 'Canadá', Norway: 'Noruega', Sweden: 'Suécia', Denmark: 'Dinamarca', Australia: 'Austrália', 'Dominican Republic': 'República Dominicana', 'Costa Rica': 'Costa Rica', China: 'China', Argentina: 'Argentina', Chile: 'Chile', Peru: 'Peru', Uruguay: 'Uruguai', Scotland: 'Escócia', Georgia: 'Geórgia', Romania: 'Romênia', Bulgaria: 'Bulgária', Lithuania: 'Lituânia', Latvia: 'Letônia', Slovenia: 'Eslovênia', 'Czech Republic': 'República Tcheca', 'South Korea': 'Coreia do Sul', Indonesia: 'Indonésia', Thailand: 'Tailândia', Vietnam: 'Vietnã', Senegal: 'Senegal', 'South Africa': 'África do Sul', Egypt: 'Egito', Israel: 'Israel', Cuba: 'Cuba', Ecuador: 'Equador', Bolivia: 'Bolívia', Global: 'On-line' };
  const CIDADE = [[/Berlin|Berlim|Kippenberger|Schwabach|Alemanha|alemã|German federal/i, 'Alemanha'], [/Hy[eè]res|Fran[cç]a|Provence|Prieur[eé]|Paris/i, 'França'], [/Merida|M[eé]xico|Yucat/i, 'México'], [/Tokyo|T[oó]quio/i, 'Japão'], [/Seoul|Korea/i, 'Coreia do Sul'], [/New York|Washington|Philadelphia|California|\bU\.?S\.?A?\b/, 'Estados Unidos'], [/London|Londres|\bUK\b/, 'Reino Unido'], [/Lisbo[an]|Porto\b/i, 'Portugal'], [/Venice|Veneza|Rom[ea]\b|Milan/i, 'Itália'], [/worldwide online|virtual exhibition|online exhibition/i, 'On-line']];
  const paisDe = x => { const s = `${x.t} ${x.d}`, k = Object.keys(PAIS).map(n => [s.search(new RegExp('\\b' + n + '\\b', 'i')), n]).filter(r => r[0] > -1).sort((a, b) => a[0] - b[0])[0]; return k ? PAIS[k[1]] : (CIDADE.find(([r]) => r.test(s + ' ' + x.org)) || [])[1] || ''; };
  const custoTxt = x => x.custo === 'taxa' ? (x.taxaTxt || 'Com taxa').replace(/^a partir/, 'A partir').replace(/, menciona bolsa/, ', cita bolsa') : x.custo === 'parcial' ? 'Financiada em parte' : x.custo === 'apoio' ? 'Com apoio' : x.conf && x.taxa ? 'Inscrição ' + x.taxa : '';
  const lugarE = x => { if (x.cidade) return x.cidade; const o = PAIS[orgDe(x)]; if (o) return o; if (x.onde !== 'exterior') return /Instagram/.test(x.org) || !orgDe(x) ? ONDE_EDITAL[x.onde] : orgDe(x).replace(/^FAAP MAB$/, 'São Paulo, SP'); const p = paisDe(x); if (!p) semLugar.push(x.t + ' ' + x.link); return p || 'Ver na chamada'; };
  const semLugar = [];
  const lembrete = x => x.prazo ? `<a class="e2ics" href="${ics(x)}" download="prazo-${slug(x)}.ics" aria-label="Lembrete no calendário: ${esc(limpaT(x.t))}">Lembrete</a>` : '';
  const item = g => (x, extra) => { const br = g === 'br'; return `<li ${dados(x, g, extra, 'ei')}${x.comeco ? ' data-s="1"' : ''}>
<div class="ei-p"><b>${quandoCurto(x)}</b><span>${faltam(x)}</span></div>
<div class="ei-t"><a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(limpaT(x.t))}</a>${br && x.comeco ? `<p class="co">${esc(x.comeco)}</p>` : ''}${(br || (x.conf && x.custo === 'taxa')) && descOk(x) ? `<p>${esc(inteiro(x.d).replace(/R\$ /g, 'R$\u00a0'))}</p>` : ''}</div>
<div class="ei-l">${esc(CAT_EDITAL[x.cat])}<span>${esc(lugarE(x))}</span></div>
<div class="ei-c">${esc(custoTxt(x))}${lembrete(x)}</div>
</li>`; };

  /* quem cobra do artista não disputa espaço com edital: vai para o fim, numa lista à parte */
  const ordena = (a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999') || (b.conf - a.conf);
  const vivos = todos.filter(x => x.st.n >= 0 || !x.prazo).sort(ordena);
  const comecar = vivos.filter(x => x.comeco && !pago(x));
  const noBrasil = vivos.filter(x => !pago(x) && x.onde !== 'exterior');
  const noExterior = vivos.filter(x => !pago(x) && x.onde === 'exterior');
  const cobram = vivos.filter(pago);
  const secao = (g, titulo, lista, fn, lim) => !lista.length ? '' :
    `<section class="e2g${g === 'br' ? ' on' : ''}" id="l-${g}" data-g="${g}"><h2>${titulo}</h2><ul class="e2 e2-${g}${g === 'br' ? ' e2b' : ''}">\n${lista.map((x, i) => fn(x, i >= lim)).join('\n')}\n</ul>${lista.length > lim ? `<button type="button" class="vmais" data-t="${lista.length}">Ver todos (${lista.length})</button>` : ''}</section>\n`;
  /* a primeira inscrição: o que separar quando o currículo ainda não tem exposição, e quem ajuda */
  const primeira = `<section class="e1" id="primeira"><h2>Antes de se inscrever.</h2><div class="e1-g">
<div><h3>Currículo sem exposição</h3><p>Escreva o que você já fez: curso, ateliê, feira, mural, zine, capa de disco. Quem está começando tem currículo curto mesmo.</p></div>
<div><h3>As fotos contam mais</h3><p>De cinco a oito trabalhos que conversem entre si. Obra inteira, luz de dia, fundo limpo. Em cada uma, título, ano, técnica e medida.</p></div>
<div><h3>O texto é seu</h3><p>O que você faz, com o quê e por quê, em dez linhas. Leia em voz alta. Onde travar, corte.</p></div>
</div><div class="e1-b g12"><div><h3>Travou na inscrição?</h3><p>Diga qual é o edital e mande o que você tem. A gente olha e aponta o que falta. Por enquanto é de graça. Aprovação ninguém promete.</p><a class="nv-k" href="${BR}/editais/#ajuda">Quero ajuda</a></div><div><h3>Falta portfólio?</h3><p>Uma página com o seu nome, com obras, texto e currículo. Dá para mandar o link na inscrição.</p><a class="nv-k" href="${BR}/para-artistas/">Ver como funciona</a></div></div></section>
`;
  const corpoLista = secao('br', 'No Brasil.', noBrasil, item('br'), 40) +
    secao('ex', 'Fora do Brasil.', noExterior, item('ex'), 12) +
    secao('tx', 'Aqui o artista paga.', cobram, item('tx'), 12) + primeira;
  const abas = [['br', 'No Brasil', noBrasil.length], ['ex', 'Fora do Brasil', noExterior.length], ['pe', 'Para quem nunca expôs', comecar.length], ['tx', 'Com taxa', cobram.length]].filter(a => a[2]);
  if (semLugar.length) console.log('editais sem lugar:\n  ' + semLugar.join('\n  '));

  const css = `<style>
.eh{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px clamp(24px,3.2vw,60px);align-items:end}.eh .g{margin-bottom:0}.eh p{margin:0 0 .35em;font-weight:500;font-size:clamp(21px,1.9vw,33px);line-height:1.15;letter-spacing:-.03em;text-wrap:pretty}
.ef{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px 40px;margin-top:clamp(40px,4.6vw,84px)}.ef .busca{order:2;width:min(100%,340px);margin:0;border:0;background:#F1F1F1;padding:12px 14px;font-size:17px;font-weight:500;line-height:1.2;letter-spacing:-.01em;text-transform:none}.ef .busca::placeholder{color:#6A6A6A}
.ef>div{display:flex;flex-wrap:wrap;gap:2px 24px;margin:0}.ef .chip{border:0;background:none;padding:8px 0;color:#6E6E6E;font-weight:500;font-size:17px;line-height:1.2;letter-spacing:-.01em;text-transform:none}.ef .chip.on,.ef .chip:hover{color:var(--ink);background:none}.ef .chip.on{text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1.5px}#cont{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.e2g{margin-top:clamp(64px,7vw,120px)}.e2g>h2{display:block;margin:0 0 clamp(24px,2.4vw,40px);font-weight:500;text-transform:none;font-size:clamp(24px,2vw,34px);line-height:1.1;letter-spacing:-.03em}
ul.e2{list-style:none;margin:0;padding:0;display:grid;gap:clamp(34px,3.2vw,56px)}ul.e2-ex,ul.e2-tx{gap:0}
li.ei{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,6fr) minmax(0,2fr) minmax(0,2fr);gap:0 clamp(20px,2.4vw,44px);align-items:baseline;scroll-margin-top:96px;font-size:17px;line-height:1.35;letter-spacing:-.01em}
.ei-p b{font-weight:500}.ei-p span{color:var(--mute);margin-left:.6em}.urg .ei-p span{color:var(--ink)}.ei-l span,.ei-c a{display:block}.ei-l span{color:var(--mute)}.ei-c a{width:max-content;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
.ei-t a{display:block;font-weight:700;text-wrap:pretty}.ei-t a:hover{text-decoration:underline;text-underline-offset:.12em;text-decoration-thickness:.05em}.e2b .ei-t a{font-size:clamp(26px,2.5vw,44px);line-height:1;letter-spacing:-.05em}.e2b .ei-p span{display:block;margin:0}.ei-t p{margin:12px 0 0;max-width:34em;font-size:clamp(17px,1.2vw,20px);line-height:1.4;text-wrap:pretty}
.e2-ex li.ei,.e2-tx li.ei{padding:9px 0;grid-template-columns:minmax(0,2fr) minmax(0,5.2fr) minmax(0,2.4fr) minmax(0,2.8fr)}.e2-ex .ei-l,.e2-tx .ei-l{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.e2-ex .ei-l span,.e2-tx .ei-l span{display:inline;margin-left:.6em}.e2-ex .ei-c,.e2-tx .ei-c{display:flex;justify-content:space-between;gap:14px}.e2-ex .ei-c a,.e2-tx .ei-c a{flex:none;margin-left:auto}
ul.e2 li.mais{display:none}.e2g.aberto li.mais,body.filtrando li.mais{display:grid}
.ei-t p.co{margin-top:12px;font-weight:700}.ei-t p.co+p{margin-top:4px}.e2-pe .ei-c{display:grid;gap:4px;justify-items:start}
.e1{margin-top:clamp(64px,7vw,120px)}.e1 h2{display:block;margin:0;font-weight:700;text-transform:none;font-size:clamp(38px,5.4vw,96px);line-height:.92;letter-spacing:-.065em}.e1-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px clamp(24px,3.4vw,64px);margin-top:clamp(28px,3vw,52px)}.e1 h3{margin:0 0 .5em;font-weight:700;font-size:clamp(20px,1.6vw,27px);line-height:1.1;letter-spacing:-.035em;text-transform:none}.e1 p{margin:0;font-size:clamp(17px,1.25vw,21px);line-height:1.4;letter-spacing:-.01em;text-wrap:pretty}
.e1-a{display:flex;align-items:center;justify-content:space-between;gap:24px clamp(24px,3.4vw,64px);margin-top:clamp(34px,3.4vw,60px)}.e1-a p{max-width:44em}.e1-a .ok{flex:none;padding:17px 26px;background:var(--ink);color:var(--paper);font-weight:700;font-size:18px;letter-spacing:-.02em}body.filtrando .e1{display:none}
.vmais{display:block;margin:clamp(40px,4vw,70px) 0 0;padding:15px 22px;background:var(--ink);color:var(--paper);font-weight:700;font-size:18px}body.filtrando .vmais{display:none}
.en{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:20px clamp(20px,2.4vw,40px);margin-top:clamp(80px,10vw,170px)}.en h2{display:block;margin:0;font-weight:500;text-transform:none;font-size:clamp(26px,2.6vw,42px);line-height:1.1;letter-spacing:-.025em}.en p{margin:0;max-width:38em;font-size:clamp(17px,1.25vw,20px);line-height:1.45;text-wrap:pretty}.en p+p{margin-top:1em}.en a{text-decoration:underline;text-underline-offset:3px}
/* a lista vem primeiro: uma aba por vez; na busca, todas */
.ed-n{margin:0;padding:22px 0;border-top:1px solid var(--ink);font-size:var(--nx);line-height:1.3;letter-spacing:-.014em;text-transform:none}.nv .ed-1.ed-1{margin-top:clamp(8px,1.6vw,28px)}.ed-1 .busca{width:100%;margin:20px 0 0;border:0;background:#F1F1F1;padding:13px 14px;font-size:17px;font-weight:500;line-height:1.2;letter-spacing:-.01em;text-transform:none}.ed-1 .busca::placeholder{color:#6A6A6A}
.ed-a{display:flex;flex-wrap:wrap;gap:4px clamp(20px,2.2vw,36px);margin:clamp(34px,3.6vw,60px) 0 18px}.ed-a button{border:0;background:none;padding:6px 0;color:#6E6E6E;font:inherit;font-weight:600;font-size:var(--nx);line-height:1.2;letter-spacing:-.02em;text-transform:none;cursor:pointer}.ed-a button:hover,.ed-a [aria-pressed=true]{color:var(--ink)}.ed-a [aria-pressed=true]{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.28em}.ed-a sup{font-size:.55em;font-weight:500;margin-left:.3em;vertical-align:.62em;line-height:0}.filtrando .ed-a button{color:#6E6E6E;text-decoration:none}
.e2g{display:none}.e2g.on{display:block}.e2g.e2g.e2g{margin-top:0}.e2g.e2g>h2{display:none}.filtrando .e2g.e2g>h2{display:block;margin:44px 0 16px;font-size:var(--nx);font-weight:600;letter-spacing:-.02em}
.e1-b{margin-top:clamp(44px,5vw,88px);border-top:1px solid var(--ink);padding-top:22px}.e1-b.g12>:first-child{grid-column:1/7}.e1-b p{max-width:32em}.e1-b .nv-k{margin-top:14px;font-size:17px}
/* régua nova: título grande, coluna 8, um fio por chamada */
.e2g.e2g>h2,.e1.e1 h2{font-weight:800;font-size:var(--nt);line-height:.98;letter-spacing:-.038em;text-wrap:balance;max-width:11em}.e2g.e2g,.e1.e1{margin-top:var(--np)}ul.e2.e2{gap:0}
li.ei.ei{grid-template-columns:repeat(12,minmax(0,1fr));gap:0 20px;padding:18px 0 22px;border-top:1px solid var(--ink);font-size:16px;line-height:1.4;letter-spacing:0}
li.ei .ei-t{grid-column:1/8;grid-row:1/3}li.ei .ei-p{grid-column:8/10;grid-row:1}li.ei .ei-l{grid-column:10/13;grid-row:1}li.ei .ei-c{grid-column:10/13;grid-row:2;display:flex;flex-wrap:wrap;gap:2px 20px;margin:4px 0 0}li.ei .ei-c a{margin:0}
.ei-p.ei-p b{font-weight:700}.ei-p.ei-p span,.ei-l.ei-l span{display:block;margin:0}.e2 .ei-t.ei-t>a{font-size:var(--nx);line-height:1.18;letter-spacing:-.02em}.ei-t.ei-t p{margin-top:8px;font-size:16px;line-height:1.42;max-width:62ch}
@media(max-width:800px){.eh{grid-template-columns:minmax(0,1fr)}.ef .busca{order:0;width:100%}.ef>div{gap:2px 20px}li.ei{grid-template-columns:minmax(0,1fr);gap:5px}.e2b .ei-p span{display:inline;margin-left:.6em}.ei-l span{display:inline;margin-left:.6em}.e2b .ei-t a{font-size:28px}.e2-ex .ei-t a,.e2-tx .ei-t a{font-size:20px;line-height:1.15;letter-spacing:-.03em}.e2-ex li.ei,.e2-tx li.ei{padding:15px 0;grid-template-columns:minmax(0,1fr)}.ei-c{display:flex;gap:20px}.e2-ex .ei-c,.e2-tx .ei-c{justify-content:flex-start;gap:20px}.e2-ex .ei-c a,.e2-tx .ei-c a{margin:0}.ei-t p{margin-top:8px}.en,.e1-g{grid-template-columns:minmax(0,1fr)}.e1-a{display:block}.e1-a .ok{display:block;margin-top:22px;text-align:center}.e2-pe .ei-c{display:flex;flex-wrap:wrap;gap:4px 20px}li.ei.ei{display:block;padding:16px 0 20px}li.ei .ei-p{margin-top:12px}li.ei .ei-p span,li.ei .ei-l span{display:inline!important;margin-left:.5em!important}li.ei .ei-c{margin-top:6px}ul.e2 li.ei.mais{display:none}.e2g.aberto li.ei.mais,body.filtrando li.ei.mais{display:block}}
</style>`;

  const corpo = `${css}
<div class="nv"><section class="g12 nv-1 ed-1"><h1>${abertos.length} chamadas abertas para artistas.</h1><div class="nv-x"><p>Na ordem do prazo, com o link de quem abriu.</p><input class="busca" id="q" type="search" placeholder="Buscar edital, cidade ou tipo" aria-label="Buscar edital, cidade ou tipo" autocomplete="off"></div></section></div>
<div class="ed-a" id="fc">${abas.map(([k, t, n], i) => `<button type="button" data-g="${k}" aria-pressed="${!i}">${t}<sup>${n}</sup></button>`).join('')}</div>
<div class="cont" id="cont" aria-live="polite"></div>
<p class="ed-n" id="nada" hidden>Nada com esse nome. Tente a cidade, o país ou o tipo.</p>
<noscript><style>.e2g.e2g{display:block}ul.e2 li.mais{display:grid}</style></noscript>
${todos.length ? corpoLista : '<p class="txt">Nenhuma oportunidade aberta no momento.</p>'}

<section class="en" id="outras"><h2>De onde vem</h2><div>
<p>Todo dia o guia lê as páginas de quem abre a chamada, sites de arte, as plataformas de cultura de prefeituras e estados, perfis do Instagram e duas listas: <a href="https://apoio.art/" target="_blank" rel="noopener">apoio.art</a> e <a href="https://www.resartis.org/open-calls/" target="_blank" rel="noopener">Res Artis</a>. A lista completa está em <a href="${SITE}/robo.html">Fontes e robô</a>.</p>
<p>O prazo vem do texto de cada fonte. Leia sempre o regulamento oficial, porque prorrogação é comum. Passou a data, a chamada sai sozinha.</p></div></section>`;

  const scripts = `<script>
(function(){
var aba='br',q='',S=[].slice.call(document.querySelectorAll('.e2g')),lis=[].slice.call(document.querySelectorAll('ul.e2 li')),B=[].slice.call(document.querySelectorAll('#fc button')),cont=document.getElementById('cont');
function limpo(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
lis.forEach(function(li){li.b=limpo(li.dataset.b)});
function ap(){
  var n=0,ps=q.split(/\s+/).filter(Boolean);document.body.classList.toggle('filtrando',!!q);
  lis.forEach(function(li){var ok=q?ps.every(function(p){return li.b.indexOf(p)>-1}):aba==='pe'?!!li.dataset.s:li.dataset.g===aba;li.style.display=ok?'':'none';if(ok)n++});
  S.forEach(function(s){s.classList.toggle('on',q?[].some.call(s.querySelectorAll('li'),function(li){return li.style.display!=='none'}):s.dataset.g===(aba==='pe'?'br':aba))});
  B.forEach(function(b){b.setAttribute('aria-pressed',!q&&b.dataset.g===aba)});
  document.getElementById('nada').hidden=!!n;cont.innerHTML=n+(n===1?' chamada aberta':' chamadas abertas');
}
document.getElementById('fc').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;aba=b.dataset.g;q='';document.getElementById('q').value='';ap()});
document.getElementById('q').addEventListener('input',function(){q=limpo(this.value.toLowerCase().trim());ap()});
[].forEach.call(document.querySelectorAll('.vmais'),function(b){b.addEventListener('click',function(){var s=b.closest('section');var a=s.classList.toggle('aberto');b.textContent=a?'Ver menos':'Ver todos ('+b.dataset.t+')'})});
/* link direto para uma chamada abre a aba dela */
function abreAlvo(){var t=location.hash&&document.getElementById(location.hash.slice(1));if(!t||!t.matches('li.ei'))return;aba=t.dataset.g;q='';ap();if(t.classList.contains('mais'))t.closest('section').classList.add('aberto');t.scrollIntoView()}
window.addEventListener('hashchange',abreAlvo);ap();abreAlvo();
})();
</script>`;

  return pagina({
    titulo: 'Editais, residências e chamadas para artistas | Vernissages SP',
    desc: `${abertos.length} editais, residências, prêmios e chamadas abertos para artistas visuais, curadores e coletivos, do prazo mais curto ao mais longo. Quem pode se inscrever e link oficial.`,
    foto: cart('editais', { logo: 'Vernissages', nome: 'Editais', sub: ['Prazos abertos para artistas'], preto: 1 }), canonical: `${SITE}/editais.html`, corpo, wide: true, scripts, ogTipo: 'website'
  });
}

/* ---------- em cartaz, em texto puro ----------
   A home monta a agenda com JavaScript, e buscador ou IA que não roda script via só o menu. Esta página
   leva a mesma agenda pronta no HTML. */
const emCartaz = acervo => { const atuais = new Set(acervo.atuais); return unir(acervo.expos.filter(e => atuais.has(e.id) && estado(e).k !== 'off')); };
function paginaCartaz(lista) {
  const on = lista.filter(e => estado(e).k === 'on').sort((a, b) => (a.fim || '9999').localeCompare(b.fim || '9999'));
  const logo = on.filter(e => e.fim && difDias(HOJE, e.fim) <= 14), resto = on.filter(e => !logo.includes(e));
  const soon = lista.filter(e => estado(e).k === 'soon').sort((a, b) => a.ini.localeCompare(b.ini));
  const bloco = (t, l) => l.length ? `<h2 class="sc">${t}</h2>\n<ul class="lista">\n${l.map(e => itemMostra(e)).join('\n')}\n</ul>` : '';
  const casas = new Set(on.map(e => e.v)).size;
  const corpo = `
<h1>Exposições em cartaz</h1>
<p class="lede"><b>${on.length}</b> exposições em cartaz hoje em <b>${casas}</b> museus, galerias e centros culturais de São Paulo, das que fecham primeiro às que ficam mais tempo.</p>
${bloco('Fecham em até 14 dias', logo)}
${bloco('Em cartaz', resto)}
${bloco('Abrem em breve', soon)}`;
  return pagina({
    titulo: 'Exposições em cartaz em São Paulo hoje | Vernissages SP',
    desc: `${on.length} exposições em cartaz em ${casas} museus, galerias e centros culturais de São Paulo: datas, endereço e artistas. Atualizado em ${dataLonga(HOJE)}.`,
    foto: cart('em-cartaz', { nome: 'Em cartaz', vez: 3 }, ...vitrine), canonical: `${SITE}/exposicoes-em-cartaz.html`, corpo, wide: true, ogTipo: 'website',
    jsonld: { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Exposições em cartaz em São Paulo', numberOfItems: on.length,
      itemListElement: [...logo, ...resto].map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.t, url: linkMostra(e) })) }
  });
}
/* llms.txt: a mesma agenda em Markdown, para assistentes de IA */
function textoIA(lista) {
  const on = lista.filter(e => estado(e).k === 'on').sort((a, b) => a.v.localeCompare(b.v, 'pt') || a.t.localeCompare(b.t, 'pt'));
  const linha = e => `- [${e.t}](${linkMostra(e)})${e.a && !e.t.includes(e.a) ? ', ' + e.a : ''}. ${(e.juntas || [e]).map(x => `${x.v}, ${String(x.addr).replace(' ~', '')}, ${x.bairro}`).join('; e ')}. ${e.fim ? `De ${dataLonga(e.ini)} a ${dataLonga(e.fim)}` : `Desde ${dataLonga(e.ini)}, encerramento não divulgado`}.`;
  return `# Vernissages SP\n\n> Guia gratuito das exposições de arte em cartaz em São Paulo, atualizado todo dia. Dados de ${dataLonga(HOJE)}.\n\nDatas conforme divulgação das casas; confirmar antes de visitar.\n\n## Páginas\n\n- [Exposições em cartaz](${SITE}/exposicoes-em-cartaz.html)\n- [Editais e chamadas para artistas](${SITE}/editais.html)\n- [Acervo de exposições](${SITE}/arquivo.html)\n- [Artistas](${SITE}/artistas.html)\n\n## Em cartaz (${on.length})\n\n${on.map(linha).join('\n')}\n`;
}

/* ---------- página da casa (uma por casa; cor em cores-casas.json) ---------- */
let temPagina = new Set();
const linkCasa = n => temPagina.has(n) ? `<a href="${SITE}/casa/${slug(n)}.html">${esc(n)}</a>` : esc(n);
/* no Google só entra casa que tem o que mostrar: página quase vazia atrapalha as outras */
const INFO = require('./casas-info.js');
const ARTISTAS_CASA = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'artistas-casas.json'), 'utf8')).casas || {}; } catch (e) { return {}; } })();
/* lugar da trajetória: casa do guia vira link da casa; museu de fora, link do site oficial (conferidos em 24/12/2026) */
const FORA = { 'Instituto Inhotim': 'https://www.inhotim.org.br/', 'Museu de Arte do Rio': 'https://museudeartedorio.org.br/', 'Museo Reina Sofía': 'https://www.museoreinasofia.es/', 'Museu Oscar Niemeyer': 'https://www.museuoscarniemeyer.org.br/', 'Aldrich Contemporary Art Museum': 'https://thealdrich.org/', 'Fundação Calouste Gulbenkian': 'https://gulbenkian.pt/', 'Night Gallery': 'https://nightgallery.ca/', 'Parque Lage': 'https://eavparquelage.rj.gov.br/', 'Denver Art Museum': 'https://www.denverartmuseum.org/', 'LUMA Arles': 'https://luma.org/arles', 'Centre Pompidou': 'https://www.centrepompidou.fr/', 'Guggenheim': 'https://www.guggenheim.org/', 'Tate': 'https://www.tate.org.uk/' };
const APELIDO = { 'Centro Cultural São Paulo': 'Centro Cultural São Paulo (CCSP)', 'Nara Roesler': 'Galeria Nara Roesler', 'Luisa Strina': 'Galeria Luisa Strina' };
function lugar(o) {
  const [n, ...r] = String(o).split(', '), resto = r.length ? ', ' + esc(r.join(', ')) : '', casa = temPagina.has(n) ? n : APELIDO[n];
  if (casa && temPagina.has(casa) && (!r.length || r[0] === 'São Paulo')) return `<a href="${SITE}/casa/${slug(casa)}.html">${esc(n)}</a>${resto}`;
  return FORA[n] ? `<a href="${FORA[n]}" rel="noopener">${esc(n)}</a>${resto}` : esc(o);
}
const casaCheia = (v, acervo) => acervo.expos.some(e => e.v === v.name) || !!(INFO[v.name] || {}).txt;
const CORES = (() => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'cores-casas.json'), 'utf8')); } catch (e) { return {}; } })();
const km = d => d >= .95 && d < 1.05 ? '1 km' : d < 1 ? `${Math.max(50, Math.round(d * 20) * 50)}\u00a0m` : `${d.toFixed(1).replace('.', ',')}\u00a0km`;
/* vizinhas com mostra em cartaz e foto, da mais perto para a mais longe */
function vizinhas(v, acervo, casas) {
  const atuais = new Set(acervo.atuais || []), dist = o => Math.hypot(o.lat - v.lat, (o.lng - v.lng) * Math.cos(v.lat * Math.PI / 180)) * 111;
  return casas.filter(o => o.name !== v.name && o.lat && v.lat).map(o => ({ o, d: dist(o), e: acervo.expos.find(e => e.v === o.name && e.img && atuais.has(e.id) && estado(e).k !== 'off') }))
    .filter(x => x.e && (!v.br || (x.o.br.c === v.br.c && x.d < 30))).sort((a, b) => a.d - b.d).slice(0, 4);
}
/* v.br: casa de fora de São Paulo (brasil.js). A página é a mesma; mudam a cidade, os links e o endereço */
function paginaCasa(v, acervo, casas) {
  const B = v.br, CID = B ? B.cid : 'São Paulo', arq = 'casa/' + (B ? B.id : slug(v.name));
  const minhas = acervo.expos.filter(e => e.v === v.name);
  const atuais = new Set(acervo.atuais || []);   // saiu da agenda sem data de fim: não se sabe, não aparece
  const on = minhas.filter(e => atuais.has(e.id) && estado(e).k !== 'off').sort((a, b) => (a.fim || '9999').localeCompare(b.fim || '9999'));
  const foi = minhas.filter(e => estado(e).k === 'off').sort((a, b) => (b.fim || '').localeCompare(a.fim || ''));
  const arts = [...new Set(minhas.flatMap(artistasDe))].sort((a, b) => a.localeCompare(b, 'pt'));
  /* a lista que a própria galeria publica; sem ela, quem já passou pela nossa agenda */
  const nomesCasa = (!B && ARTISTAS_CASA[v.name] || {}).n || arts;
  const quando = e => e.ql && !(e.ini > HOJE) && !(e.fim && !/^Até/.test(e.ql)) ? e.ql === 'Término não divulgado' ? 'Encerramento não divulgado' : e.ql : e.ini > HOJE ? `Abre em ${dataLonga(e.ini)}` : e.fim ? `Até ${dataLonga(e.fim)}` : 'Encerramento não divulgado';
  const tit = e => e.t.split(' — ')[0];
  /* nome do artista leva à página dele; se o nome já está no título da mostra, o link vira "Quem é" */
  const OUTRO = { 'jesus-rafael-soto': 'jesus-soto', 'jamac': 'jamac-jardim-miriam-arte-clube' };
  const lkArt = (n, i, l, ver) => { const k = OUTRO[slug(n)] || slug(n), o = ver && obraDe(k, acervo); return acervo.artistas[k] ? `<a href="${urlArt(k)}"${o ? ` data-o="${esc(o.img)}"` : ''}>${esc(n)}</a>` : esc(n); };
  const quem = e => { const t = artistasDe(e), a = t.filter(n => !tit(e).includes(n)); if (a.length > 5) return a.slice(0, 5).map(lkArt).join(', ') + ` e mais ${a.length - 5}`; if (a.length) return a.map(lkArt).join(', '); if (t.length === 1 && acervo.artistas[slug(t[0])] && temPagArt(slug(t[0]))) return `<a href="${SITE}/a/${slug(t[0])}.html">Quem é ${esc(t[0])}</a>`; return esc(e.t.split(' — ').slice(1).join(', ')); };
  /* serviço: o horário sai da tabela conferida; sem ela, da frase de horário da ficha */
  const frases = String(v.info || '').split(/(?<=[\p{L}\d)]{3})\.\s+/u).map(x => x.replace(/\.$/, '').trim()).filter(Boolean);
  const ehHora = x => /\d\s?h/.test(x) && /segunda|terça|quarta|quinta|sexta|sábado|domingo|diariamente|todos os dias/i.test(x);
  const horas = (!B && horarioTxt(v.name) || frases.filter(ehHora).join('; ')).split(/;\s*/).filter(Boolean)
    .map(x => { const m = x.match(/^([^\d,]+(?:,[^\d,]+)*),\s*(.+)$/); return m ? [m[1], m[2]] : [x, '']; });
  const sobre = frases.filter(x => !ehHora(x)).join('. ');
  /* quem é a casa: casas-info.js; sem ficha lá, a frase da agenda */
  const q = !B && INFO[v.name] || {}, conta = q.txt || (sobre ? sobre + '.' : '');
  const fatos = [q.ano && ['Desde', q.ano], q.fund && q.fund !== q.dir && ['Fundação', q.fund], q.dir && ['Direção', q.dir]].filter(Boolean);
  const irma = q.irma && temPagina.has(q.irma) ? `<p class="ir">${linkCasa(q.irma)}</p>` : '';
  const quemE = conta || fatos.length ? `<section class="cz-q"><h2 class="vh">Sobre a casa</h2>${conta ? `<div><p>${esc(conta)}</p>${irma}</div>` : ''}${fatos.length ? `<dl>${fatos.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}</section>` : '';
  const contato = icones(v, '') + (q.zap ? `<a href="https://wa.me/${q.zap}" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp">${ICO2.zap}</a>` : '') + (q.mail ? `<a href="mailto:${esc(q.mail)}" aria-label="E-mail" title="${esc(q.mail)}">${ICO2.mail}</a>` : '');
  const reais = n => String(n % 1 ? n.toFixed(2) : n).replace('.', ',');
  const ing = v.ing || {}, preco = ing.g ? 'Entrada gratuita' : ing.i ? `R$ ${reais(ing.i)}${ing.m ? `, meia R$ ${reais(ing.m)}` : ''}${ing.free ? `. Grátis: ${ing.free}` : ''}` : '';
  const est = !B && estadoCasa(v.name, HOJE, 720), recesso = est && est.s === 'recesso' && est.volta ? `Em recesso, volta em ${dataLonga(est.volta)}` : '';
  /* vizinhas com mostra em cartaz, da mais perto para a mais longe */
  const perto = vizinhas(v, acervo, casas).filter((x, i, l) => !B || l.length > 1);
  /* rota a pé pelas quatro, só quando a última ainda está a uma caminhada */
  const ponto = o => encodeURIComponent(`${o.name}, ${String(o.addr).replace(' ~', '')}, ${CID}`);
  const aPe = perto.length > 1 && perto[perto.length - 1].d < 2.2 ? `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${ponto(v)}&destination=${ponto(perto[perto.length - 1].o)}&waypoints=${perto.slice(0, -1).map(x => ponto(x.o)).join('%7C')}` : '';
  const url = linkMostra;
  /* artistas pela obra; quem não tem foto fica na lista de nomes. Não repete a foto que já está nesta página */
  const usadas = new Set(minhas.filter(e => e.img).map(e => e.img)), kDe = n => OUTRO[slug(n)] || slug(n);
  const comObra = nomesCasa.map(n => ({ n, k: kDe(n), o: obraDe(kDe(n), acervo, usadas) })).filter(x => x.o), mostraObra = comObra.length > 2 ? comObra : [];
  const soNome = nomesCasa.filter(n => !mostraObra.some(x => x.n === n));
  const maior = t => Math.max(6, ...t.split(/[\s-]+/).map(p => p.length));
  /* mostra que abre a página, quando a ordem por encerramento não serve (a Vermelho abria azul) */
  const ABRE = { 'Galeria Vermelho': 'Sequência ritmada' }, abre = e => ABRE[v.name] && e.t.startsWith(ABRE[v.name]) ? 0 : 1;
  const foto = on.filter(e => e.img).sort((a, b) => abre(a) - abre(b)), semFoto = on.filter(e => !e.img);
  /* pouca obra da casa: as vizinhas viram texto; sem texto sobre a casa, elas entram na coluna ao lado da foto */
  const leve = minhas.filter(e => e.img).length < 3, lado = foto.length === 1 && !conta;
  const texto = e => `<a href="${url(e)}"><h2 style="--l:${maior(tit(e))}">${esc(tit(e))}</h2></a>${quem(e) ? `<em>${quem(e)}</em>` : ''}<span class="q">${quando(e)}</span>`;
  const dc = id => CORES[id] ? ` data-f="${CORES[id].f}" data-t="${CORES[id].t}"` : '';
  const cena = (e, i) => `<section class="cz-c${i % 2 ? ' d' : ''}"${dc(e.id)}><a class="f" href="${url(e)}" tabindex="-1" aria-hidden="true">${i ? rc(leveUrl(e, 'g')) : rc(leveUrl(e, 'g')).replace('loading="lazy"', 'fetchpriority="high"')}</a><div class="tx">${texto(e)}${e.d ? `<p class="x">${esc(corta(e.d, 240))}</p>` : ''}${e.cred ? `<small class="c">${esc(e.cred)}</small>` : ''}</div></section>`;
  const trilho = trilhoMostras;
  const corpo = `<div class="cz">
<h1 aria-label="${esc(v.name)}">${esc(v.name)}</h1>
<div class="cz-s">
<div>${B ? [v.addr && endLink(v.name, v.addr, CID), v.b && esc(v.b), `<a href="${B.url}">${esc(CID)}</a>`].filter(Boolean).join(', ') : `${endLink(v.name, v.addr)}, ${esc(v.b)}`}<span class="i">${contato}</span>${q.tel ? `<a class="tl" href="tel:+55${q.tel.replace(/\D/g, '')}">${esc(q.tel)}</a>` : ''}</div>
<div><span class="p" id="czEstado" data-v="${esc(v.name)}">${esc(recesso)}</span>${preco ? `<span class="p">${esc(preco)}</span>` : ''}</div>
${horas.length ? `<dl>${horas.map(([d, h]) => h ? `<dt>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</dt><dd>${esc(h)}</dd>` : `<dt style="grid-column:1/-1">${esc(d)}</dt>`).join('')}</dl>` : ''}
${on.length ? '' : '<p class="so">Sem mostra em cartaz na agenda agora.</p>'}
</div>
${foto.length ? '' : `<div class="cz-u${semFoto.length ? '' : ' um'}">${semFoto.length ? `<div class="cz-n so">${semFoto.map(e => `<div>${texto(e)}${e.d ? `<p class="x">${esc(corta(e.d, 240))}</p>` : ''}</div>`).join('')}</div>` : ''}${quemE}</div>`}
${foto.length === 1 ? `<section class="cz-c u${lado ? ' cu' : ''}"${dc(foto[0].id)}><div class="tx">${conta ? `<p class="ab${conta.length > 210 ? ' l' : ''}">${esc(conta)}</p>${irma}` : ''}${fatos.length ? `<dl>${fatos.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}<div class="em">${texto(foto[0])}${!conta && foto[0].d ? `<p class="x">${esc(corta(foto[0].d, 240))}</p>` : ''}</div>${lado && leve ? pertinho(perto.slice(0, 3)) : ''}</div><a class="f" href="${url(foto[0])}" tabindex="-1" aria-hidden="true"><span class="qd">${rc(leveUrl(foto[0], 'g')).replace('loading="lazy"', 'fetchpriority="high"')}</span>${foto[0].cred ? `<small class="c">${esc(foto[0].cred)}</small>` : ''}</a></section>` : foto.length ? quemE + foto.map(cena).join('\n') : ''}
${foto.length ? '<div data-f="#0A0A0A" data-t="#FFFFFF">' : ''}
${semFoto.length && foto.length ? `<div class="cz-n">${semFoto.map(e => `<div>${texto(e)}</div>`).join('')}</div>` : ''}
${foto.length ? '' : '<div data-f="#0A0A0A" data-t="#FFFFFF">'}
${foi.length ? `<section class="cz-g"><h2>Já passou por aqui</h2><div>${foi.some(e => e.img) ? trilho(foi.filter(e => e.img).slice(0, 12).map(e => [e, anoGuia(e)])) : ''}${foi.some(e => !e.img) ? `<ul class="cz-l">${foi.filter(e => !e.img).slice(0, 12).map(e => `<li><a href="${url(e)}"><b>${esc(tit(e))}</b></a>${quemMostra(e) ? `<span>${esc(quemMostra(e))}</span>` : ''}</li>`).join('')}</ul>` : ''}</div></section>` : ''}
${nomesCasa.length > 1 ? `<section class="cz-g"><h2>Artistas</h2><div>${mostraObra.length ? filaArtistas(mostraObra) : ''}${soNome.length ? `<ul class="cz-a${soNome.length > 45 ? ' m' : ''}">${soNome.map(n => `<li>${lkArt(n, 0, 0, true)}</li>`).join('')}</ul>` : ''}</div></section>` : ''}
${leve ? (lado ? '' : pertinho(perto.slice(0, 3), 'l')) : perto.length ? `<section class="cz-p"><div class="h"><h2>Aqui perto</h2>${aPe ? `<a href="${aPe}" target="_blank" rel="noopener">Fazer a pé</a>` : ''}</div><div class="fx">${perto.map(x => `<a href="${url(x.e)}">${rc(leveUrl(x.e, 'p'))}<b>${km(x.d)}</b><span class="n">${esc(x.o.name)}</span><span>${esc(tit(x.e))}</span></a>`).join('')}</div></section>` : ''}
<p class="cz-f"><span>Trabalha aqui? <a data-act="form" data-casa="${esc(v.name)}" data-end="${esc([String(v.addr || '').replace(' ~', ''), v.b, B && CID].filter(Boolean).join(', '))}" href="${SITE}/#divulgue">Corrija ou mande a próxima mostra</a>${v.tipo === 'galeria' ? `</span><a href="${BR}/para-galerias/">O que a gente faz para galerias</a>` : '</span>'}</p>
</div>
</div>`;
  return pagina({ foto: cart(arq, { ...(B ? { logo: 'Vernissages' } : {}), nome: v.name, caixa: 'alta', sub: [B ? CID : v.b] }, ...on, ...foi), titulo: B ? `${v.name}, ${CID}: exposições em cartaz e endereço | Vernissages` : `${v.name}: exposições em cartaz, horário e endereço | Vernissages SP`, desc: corta(`${[v.name, v.b, CID].filter(Boolean).join(', ')}. ${on.length ? 'Em cartaz: ' + on.map(e => e.t).join('; ') + '.' : ''} ${B ? 'Endereço e histórico' : 'Endereço, horário e histórico'} de exposições.`, 165), canonical: `${SITE}/${arq}.html`, corpo, wide: true, noindex: B ? !minhas.length : !casaCheia(v, acervo), jsonld: Object.assign({ '@context': 'https://schema.org', '@type': v.tipo === 'galeria' ? 'ArtGallery' : 'Place', name: v.name, url: `${SITE}/${arq}.html`, address: { '@type': 'PostalAddress', streetAddress: String(v.addr).replace(' ~', ''), addressLocality: CID, addressRegion: B ? B.uf : 'SP', addressCountry: 'BR' } }, v.lat ? { geo: { '@type': 'GeoCoordinates', latitude: v.lat, longitude: v.lng } } : {}, conta ? { description: conta } : {}, q.tel ? { telephone: '+55 ' + q.tel } : {}, v.site || v.ig ? { sameAs: [v.site, v.ig && 'https://www.instagram.com/' + v.ig].filter(Boolean) } : {}), scripts: `${B ? '' : `<script src="${SITE}/horarios.js"></script>`}<script src="${SITE}/casa.js"></script>${soNome.length ? OBRA_MOUSE : ''}` });
}

/* ---------- sobre o nosso robô ----------
   Endereço que o robô de mostras manda junto quando visita o site de uma casa. Só afirmar aqui o que o
   sites-mostras.js faz de verdade. */
const UA_ROBO = 'Mozilla/5.0 (compatible; vernissages-sp/1.0; +https://vernissagessp.com.br/robo.html)';
function paginaRobo(DATA) {
  const email = (DATA.contato || {}).email || '';
  const assunto = encodeURIComponent('Robô do Vernissages SP');
  const l = (n, u) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`;
  const agenda = [['SP-Arte', 'https://www.sp-arte.com/exposicoes'], ['Mapa das Artes', 'https://www.mapadasartes.com.br/#!/saloes'], ['Dasartes', 'https://dasartes.com.br'], ['Arte Que Acontece', 'https://artequeacontece.com.br/eventos/categoria/sao-paulo/'], ['Ocula', 'https://ocula.com/cities/brazil/sao-paulo-art-galleries/exhibitions/'], ['ArteRef', 'https://arteref.com/galerias/o-mapa-de-galerias-em-sao-paulo/'], ['São Paulo Secreto', 'https://saopaulosecreto.com/galerias-de-arte-em-sao-paulo/'], ['Guia das Artes', 'https://www.guiadasartes.com.br/sao-paulo/sao-paulo/galerias-de-arte'], ['ABACT', 'https://abact.com.br'], ['AGAB', 'https://www.agab.com.br'], ['Latitude', 'https://latitudebrasil.org'], ['CNN Viagem &amp; Gastronomia', 'https://www.cnnbrasil.com.br/viagemegastronomia/']];
  const lista = x => `<ul class="rb-l">${x.map(([n, u]) => `<li>${l(n, esc(u))}</li>`).join('')}</ul>`;
  const faixa = (h, c) => `<section class="cs-l"><h2>${h}</h2><div>${c}</div></section>`;
  const corpo = `<div class="rb">
<h1>Nosso robô</h1>
<p class="ab">Todo dia de manhã, ele lê a página de exposições de museus e galerias de São Paulo para as datas do guia saírem certas.</p>
${faixa('Como funciona', `<div class="rb-c">
<div><h3>O que ele lê</h3><p>Só páginas públicas: título, artista, datas, foto de divulgação e a lista de artistas da galeria. No guia, a mostra sai com o nome e o endereço da casa, e a foto com o crédito.</p></div>
<div><h3>O que ele não faz</h3><p>Não entra em área com senha, não preenche formulário, não coleta dado de visitante. Segue o robots.txt e não contorna bloqueio.</p></div>
<div><h3>Como liberar</h3><p>Se o seu site barra robôs, peça a quem cuida dele para liberar <code>vernissages-sp</code>. Ele passa uma vez por dia. Ou mande a programação por e-mail.</p></div>
<div><h3>Corrigir ou sair</h3><p>Data errada, foto que não pode ser usada, não quer mais o robô? Escreva para <a href="mailto:${esc(email)}?subject=${assunto}">${esc(email)}</a>.</p></div>
</div>`)}
${faixa('Fontes da agenda', lista(agenda.map(([n, u]) => [n, u])))}
${faixa('Fontes de editais', lista(FONTES_EDITAIS.sites.map(([n, u]) => [esc(n), u])))}
${FONTES_EDITAIS.ig.length ? faixa('Editais no Instagram', lista(FONTES_EDITAIS.ig.map(([n, u]) => [esc(n), u]))) : ''}
<p class="rb-id">Para ler sem abrir a agenda: <a href="${SITE}/exposicoes-em-cartaz.html">lista de tudo o que está em cartaz</a></p>
<p class="rb-id">Identificação técnica: ${esc(UA_ROBO)}</p>
</div>`;
  return pagina({
    titulo: 'Sobre o nosso robô | Vernissages SP',
    desc: 'O que o robô do Vernissages SP lê nos sites de museus e galerias, como liberar o acesso, corrigir uma informação ou pedir para sair.',
    foto: cart('robo', { nome: 'Sobre o nosso robô', preto: 1 }), canonical: `${SITE}/robo.html`, corpo, wide: true, ogTipo: 'website'
  });
}

/* endereço que não existe: em vez do erro em inglês do GitHub, o que fecha primeiro */
function pagina404(acervo) {
  const l = emCartaz(acervo).filter(e => e.img && e.fim).sort((a, b) => a.fim.localeCompare(b.fim)).slice(0, 10);
  return pagina({
    titulo: 'Página não encontrada | Vernissages SP', desc: 'Esta página não existe ou mudou de endereço.', canonical: `${SITE}/404.html`, noindex: true, wide: true, ogTipo: 'website',
    corpo: `<article class="mx nf"><h1>Esta página saiu de cartaz</h1><p>O endereço mudou ou nunca existiu. <a href="${SITE}/">Veja a agenda</a></p>${secao('Fecham primeiro', trilhoMostras(l.map(e => [e, quandoCurto(e)])))}</article>`
  });
}

/* ---------- páginas aposentadas ----------
   "Este fim de semana" e "Monta seu sábado" saíram do site. Os endereços continuam existindo (link da
   bio, WhatsApp, buscadores) e levam para a home, sem entrar no sitemap. */
const paginaLeva = (u, l, t) => `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t)} | Vernissages SP</title>
<link rel="canonical" href="${u}"><script>location.replace(${JSON.stringify(u)}+location.search+location.hash)</script><meta http-equiv="refresh" content="0; url=${u}">
</head><body data-mudou><p style="font:500 18px/1.4 sans-serif;padding:24px"><a href="${u}">${esc(t)}</a></p></body></html>
`;
function paginaRedireciona() {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vernissages SP</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}/"><meta http-equiv="refresh" content="0;url=/"><script>location.replace('/')</script></head><body><p><a href="/">Ir para a agenda do Vernissages SP</a></p></body></html>\n`;
}

/* ---------- execução ---------- */
function main() {
  const DATA = carregarDados();
  const acervo = carregarAcervo();
  temPagina = new Set(DATA.venues.map(v => v.name));
  const res = mesclarAcervo(acervo, DATA);
  /* foto que foi apagada do repositório (convite, régua de patrocínio) não fica pendurada no acervo */
  /* foto achada depois pelo radar retroativo (radar-retro.js): entra quando a mostra não tem a própria */
  const RETRO = (() => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'fotos-acervo.json'), 'utf8')); } catch (e) { return {}; } })();
  acervo.expos.forEach(e => { const f = RETRO[e.id]; if (f && f.img && !e.img) { e.img = f.img; e.cred = f.cred; } });
  acervo.expos.forEach(e => { if (/^\/?img\//.test(e.img || '') && !fs.existsSync(path.join(RAIZ, e.img))) { e.img = ''; e.cred = ''; } });

  fs.mkdirSync(path.join(RAIZ, 'm'), { recursive: true });
  fs.mkdirSync(path.join(RAIZ, 'a'), { recursive: true });

  montaJuntas(acervo.expos);
  const porId = { ...JUNTAS };
  acervo.expos.forEach(e => porId[e.id] = e);
  Object.defineProperty(porId, '#artistas', { value: acervo.artistas }); Object.defineProperty(porId, '#expos', { value: acervo.expos });

  acervo.atuais = DATA.expos.flatMap(e => [slug(e.t) + '--' + slug(e.v), ...(e.junto ? [e.junto] : [])]);
  { const s = new Date(HOJE + 'T12:00:00Z'); s.setUTCDate(s.getUTCDate() - (s.getUTCDay() + 6) % 7); const seg = s.toISOString().slice(0, 10);
    vitrine = (DATA.destaques || []).filter(d => d.d <= seg).map(d => emCartaz(acervo).find(e => (e.juntas || [e]).some(x => `${x.t}|${x.v}` === d.k))).filter(e => e && e.img).slice(0, 24); cart('home', { vez: 0, nome: 'Vernissages SP', caixa: 'alta', obra: 1 }, ...vitrine); }
  /* artista tem uma página só, com o Brasil inteiro. Ela é montada aqui e mora em vernissages.com.br/artistas/ (nacional.js) */
  const todos = Object.fromEntries(Object.entries(acervo.artistas).map(([k, a]) => [k, { nome: a.nome, mostras: a.mostras.map(i => (porId[i] || {}).junto || i) }])), fora = require('./brasil.js').mostras(), nacional = { ...acervo, artistas: todos, expos: [...unir(acervo.expos), ...fora] };
  fora.forEach(e => { porId[e.id] = e; artistasDe(e).forEach(n => { const k = slug(n); (todos[k] = todos[k] || { nome: n, mostras: [] }).mostras.push(e.id); }); });
  for (const [k, a] of Object.entries(todos)) { a.mostras = [...new Set(a.mostras)]; const p = PORTFOLIOS[k] || {}, i = INFO_ART[k] || {}; if (a.mostras.length === 1 && !i.texto && !p.texto && !(p.obras || []).length && !(p.cenas || []).length) UMA[k] = porId[a.mostras[0]]; }
  unir(acervo.expos).forEach(e => fs.writeFileSync(path.join(RAIZ, 'm', e.id + '.html'), paginaExpo(e, acervo, DATA.venues)));
  /* os endereços de antes, um por casa, levam para a página única, em cada língua */
  acervo.expos.filter(e => e.junto).forEach(e => ['', 'en/', 'es/'].forEach(L => { fs.mkdirSync(path.join(RAIZ, L, 'm'), { recursive: true }); fs.writeFileSync(path.join(RAIZ, L, 'm', e.id + '.html'), paginaLeva(`${SITE}/${L}m/${e.junto}.html`, L.slice(0, 2) || 'pt-BR', e.t)); }));
  const porIdBR = { ...porId }; Object.defineProperty(porIdBR, '#artistas', { value: todos }); Object.defineProperty(porIdBR, '#expos', { value: nacional.expos });
  Object.keys(todos).forEach(k => { const f = path.join(RAIZ, 'a', k + '.html'); if (UMA[k]) fs.rmSync(f, { force: true }); else fs.writeFileSync(f, paginaArtista(k, todos[k], porIdBR)); });
  /* endereços antigos de quem ficou sem página: nacional.js transforma cada um num atalho para a mostra */
  fs.writeFileSync(path.join(RAIZ, 'radar', 'artistas-uma.json'), JSON.stringify(Object.fromEntries(Object.entries(UMA).map(([k, e]) => [k, [todos[k].nome, linkMostra(e)]]))));

  /* lista que o aviso por e-mail consulta: mostras em cartaz e futuras de cada artista */
  { const ag = {}; Object.keys(todos).forEach(k => { ag[k] = { n: todos[k].nome, m: todos[k].mostras.map(i => porId[i]).filter(e => e && estado(e).k !== 'off').map(e => ({ id: e.id, t: titCurto(e), v: e.v, c: cidadeDe(e), ini: e.ini || '', fim: e.fim || '', u: linkMostra(e) })) }; });
    fs.mkdirSync(path.join(RAIZ, 'br'), { recursive: true }); fs.writeFileSync(path.join(RAIZ, 'br', 'agenda.json'), JSON.stringify(ag)); }
  /* nomes para "ache o seu nome": artistas e casas do Brasil todo, com o endereço da página de cada um */
  { const no = n => /^(coletiva|outros|varios|vários|artistas)$/i.test(n), hoje1 = e => e && estado(e).k === 'on', at = new Set(acervo.atuais);
    const a = Object.entries(todos).filter(([, x]) => !no(x.nome)).map(([k, x]) => [x.nome, urlArt(k), (BASE_ART[k] || {}).nasc || (INFO_ART[k] || {}).nasc || '', x.mostras.length]);
    const g = [...DATA.venues.map(v => [v.name, `${SITE}/casa/${slug(v.name)}.html`, 'São Paulo', acervo.expos.filter(e => e.v === v.name && at.has(e.id) && hoje1(e)).length]), ...require('./brasil.js').casas().map(v => [v.name, `${SITE}/casa/${v.br.id}.html`, v.br.cid, fora.filter(e => e.casa === v.br.id && hoje1(e)).length])];
    fs.writeFileSync(path.join(RAIZ, 'br', 'nomes.json'), JSON.stringify({ a, g })); }
  fs.writeFileSync(path.join(RAIZ, 'arquivo.html'), paginaArquivo(unir(acervo.expos)));
  fs.writeFileSync(path.join(RAIZ, 'acervo.html'), paginaAcervo(nacional.expos));
  fs.writeFileSync(path.join(RAIZ, 'artistas.html'), paginaArtistas(todos, nacional));
  fs.writeFileSync(path.join(RAIZ, 'editais.html'), paginaEditais(DATA.editais || []));
  fs.writeFileSync(path.join(RAIZ, 'para-artistas.html'), paginaParaArtistas(acervo));
  fs.writeFileSync(path.join(RAIZ, 'para-galerias.html'), paginaParaGalerias(acervo, DATA.venues));
  fs.writeFileSync(path.join(RAIZ, 'robo.html'), paginaRobo(DATA));
  { const v = require('./privacidade.js'); fs.writeFileSync(path.join(RAIZ, 'privacidade.html'), pagina({ titulo: 'Privacidade e termos | Vernissages SP', desc: 'O que o Vernissages guarda, de onde vem o que está publicado e como corrigir ou tirar uma página do ar.', foto: cart('privacidade', { nome: 'Privacidade e termos', preto: 1 }), canonical: `${SITE}/privacidade.html`, corpo: v.corpo(), scripts: v.JS, wide: true, ogTipo: 'website' })); }
  fs.writeFileSync(path.join(RAIZ, '404.html'), pagina404(acervo));
  fs.writeFileSync(path.join(RAIZ, 'exposicoes-em-cartaz.html'), paginaCartaz(emCartaz(acervo)));
  fs.writeFileSync(path.join(RAIZ, 'llms.txt'), textoIA(emCartaz(acervo)));
  fs.mkdirSync(path.join(RAIZ, 'casa'), { recursive: true });
  DATA.venues.forEach(v => fs.writeFileSync(path.join(RAIZ, 'casa', slug(v.name) + '.html'), paginaCasa(v, acervo, DATA.venues)));
  /* casas de fora: mesma página, montada aqui e entregue ao vernissages.com.br pelo nacional.js */
  { const L = require('./brasil.js').casas(), so = { ...nacional, expos: fora, atuais: fora.map(e => e.id) }, tp = temPagina; temPagina = new Set(); L.forEach(v => fs.writeFileSync(path.join(RAIZ, 'casa', v.br.id + '.html'), paginaCasa(v, { ...so, expos: fora.filter(e => e.casa === v.br.id || !L.some(o => o.name === v.name && o.br.id !== v.br.id && o.br.id === e.casa)) }, L)));
    fora.forEach(e => fs.writeFileSync(path.join(RAIZ, 'm', e.arq + '.html'), paginaExpo(e, { ...nacional, atuais: so.atuais }, L))); temPagina = tp; }
  /* páginas gerais com o nome na língua da página (traduzir.js troca o endereço da imagem) */
  for (const [l, t] of [['en', { acervo: 'Archive', artistas: 'Artists', 'em-cartaz': 'On view', editais: ['Open calls', 'Deadlines open to artists'], robo: 'Our bot', privacidade: 'Privacy and terms', 'para-galerias': 'Someone almost bought it.', 'para-artistas': 'The show ends. The page stays.' }], ['es', { acervo: 'Archivo', artistas: 'Artistas', 'em-cartaz': 'En cartel', editais: ['Convocatorias', 'Plazos abiertos para artistas'], robo: 'Nuestro robot', privacidade: 'Privacidad y términos', 'para-galerias': 'Alguien casi compró.', 'para-artistas': 'La muestra termina. La página queda.' }]])
    for (const [id, n] of Object.entries(t)) { const base = cartaoDe(id); if (base) cartao(l + '/' + id, { ...base, nome: [].concat(n)[0], ...(base.sub ? { sub: Array.isArray(n) ? [n[1]] : [] } : {}) }); }
  gravarCartoes();
  delete acervo.atuais;
  fs.writeFileSync(path.join(RAIZ, 'fim-de-semana.html'), paginaRedireciona());
  fs.writeFileSync(path.join(RAIZ, 'monta-meu-sabado.html'), paginaRedireciona());
  fs.writeFileSync(path.join(RAIZ, 'acervo.json'), JSON.stringify(acervo, null, 1));

  const urls = [`${SITE}/`, `${SITE}/exposicoes-em-cartaz.html`, `${SITE}/arquivo.html`, `${SITE}/robo.html`]
    .concat(DATA.venues.filter(v => casaCheia(v, acervo)).map(v => `${SITE}/casa/${slug(v.name)}.html`))
    .concat(unir(acervo.expos).map(linkMostra));
  fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `<url><loc>${u}</loc><lastmod>${HOJE}</lastmod></url>`).join('\n') + `\n</urlset>\n`);
  fs.writeFileSync(path.join(RAIZ, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

  console.log(`acervo: ${acervo.expos.length} mostras (${res.novas} novas, ${res.atualizadas} atualizadas) · ${Object.keys(todos).length} artistas (${Object.keys(acervo.artistas).length} em São Paulo) · ${urls.length} URLs no sitemap`);
}

main();
