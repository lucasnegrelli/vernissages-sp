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
const SITE = 'https://vernissagessp.com.br';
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
  if (e.fim && e.fim < HOJE) return { k: 'off', txt: 'ENCERRADA' };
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
/* foto leve (miniaturas.js), se já existir; a original segue no og:image */
const leveUrl = (e, d) => { const m = /^\/?img\/([^\/]+)$/.exec(String(e.img || '')); return m && fs.existsSync(path.join(RAIZ, 'img', d, m[1] + '.webp')) ? `${SITE}/img/${d}/${m[1]}.webp` : imgUrl(e); };
const imgUrl = e => e && e.img ? `${SITE}/${String(e.img).replace(/^\//, '')}` : '';

/* uma linha de mostra (acervo, páginas de artista e de espaço) */
function itemMostra(m, extra) {
  const st = estado(m);
  const arts = artistasDe(m);
  const periodo = m.fim ? `${dCurta(m.ini)} → ${dCurta(m.fim)}` : `desde ${dCurta(m.ini)}`;
  return `<li class="${st.k}" data-s="${st.k}" data-y="${anoGuia(m)}" data-v="${esc(slug(m.v))}" data-b="${esc((m.t + ' ' + (m.a || '') + ' ' + m.v + ' ' + (m.bairro || '')).toLowerCase())}">
${m.img ? `<a class="thl" href="${SITE}/m/${m.id}.html">${rc(leveUrl(m, 'p'), 'th')}</a>` : ''}
<div class="tx">
<a class="t" href="${SITE}/m/${m.id}.html">${esc(titCurto(m))}</a>
${quemMostra(m) ? `<div class="l2">${esc(quemMostra(m))}</div>` : ''}
<div class="l3">${linkCasa(m.v)}<br>${quandoCurto(m)}${extra || ''}</div>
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
const rotaUrl = (nome, addr) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(nome + ', ' + String(addr).replace(' ~', '') + ', São Paulo')}`;
const endLink = (nome, addr) => `<a class="end" href="${rotaUrl(nome, addr)}" target="_blank" rel="noopener" title="Como chegar">${esc(String(addr).replace(' ~', ''))}</a>`;
const icones = (x, cls) => (x.site ? `<a class="${cls}" href="${esc(x.site)}" target="_blank" rel="noopener" aria-label="Site" title="Site">${ICO.site}</a>` : '') + (x.ig ? `<a class="${cls}" href="https://instagram.com/${esc(x.ig)}" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram">${ICO.ig}</a>` : '');

/* título sem o " — Artista", que vai na linha de baixo */
const titCurto = e => e.t.split(' — ')[0];
const quemMostra = e => { const a = artistasDe(e).filter(n => !titCurto(e).includes(n) && !/^coletiva$/i.test(n)); return a.length > 5 ? a.slice(0, 5).join(', ') + ` e mais ${a.length - 5}` : a.join(', ') || e.t.split(' — ').slice(1).filter(x => !/^(coletiva|individual)$/i.test(x)).join(', '); };
const trilhoMostras = l => `<div class="cz-r">${l.map(([e, sub]) => `<a href="${SITE}/m/${e.id}.html">${e.img ? rc(leveUrl(e, 'p')) : ''}<b>${esc(titCurto(e))}</b>${quemMostra(e) ? `<em>${esc(quemMostra(e))}</em>` : ''}<span>${esc(sub)}</span></a>`).join('')}</div>`;
/* em cartaz primeiro, com foto primeiro, depois as que já fecharam */
/* texto curto que termina em fim de frase, sem reticências quando dá */
const frases = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const c = s.slice(0, n + 1), i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('.') === n ? n : -1); return i > 60 ? c.slice(0, i + 1) : corta(s, n); };
const vaiAo = l => [...l].sort((a, b) => (estado(a).k === 'off') - (estado(b).k === 'off') || !a.img - !b.img || (b.ini || '').localeCompare(a.ini || ''));
const quandoCurto = e => e.ini > HOJE ? `Abre em ${dataLonga(e.ini)}` : estado(e).k === 'off' ? anoGuia(e) : e.fim ? `Até ${dataLonga(e.fim)}` : 'Em cartaz';
const secao = (t, c) => `<section class="cz-g"><h2>${t}</h2>${c}</section>`;
const horasDl = v => { const h = (horarioTxt(v) || '').split(/;\s*/).filter(Boolean).map(x => { const m = x.match(/^([^\d,]+(?:,[^\d,]+)*),\s*(.+)$/); return m ? [m[1], m[2]] : [x, '']; });
  return h.length ? `<dl>${h.map(([d, x]) => `<dt>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</dt><dd>${esc(x)}</dd>`).join('')}</dl>` : ''; };

/* segundo ato da página da mostra: a casa, em preto de ponta a ponta. O nome é o título e leva à página dela;
   embaixo, as outras mostras de lá ou, se não houver, quem é a casa. */
const atoDaCasa = (e, outras, acervo, casas) => {
  const f = INFO[e.v] || {}, v = casas.find(x => x.name === e.v), perto = outras.length < 2 && v ? vizinhas(v, acervo, casas) : [], abertas = outras.filter(x => estado(x).k !== 'off').length;
  const rot = !outras.length ? '' : abertas ? 'Outras exposições na casa' : 'Já passou por aqui';
  const nome = temPagina.has(e.v) ? `<a href="${SITE}/casa/${slug(e.v)}.html">${esc(e.v)}</a>` : esc(e.v);
  return `<section class="mc">
<h2 style="--l:${Math.max(4, e.v.length)}">${nome}</h2>
<div class="mc-i"><p>${rot || esc(f.txt || '')}</p>${temPagina.has(e.v) ? `<a class="mc-v" href="${SITE}/casa/${slug(e.v)}.html">Ver a casa</a>` : ''}</div>
${outras.length ? trilhoMostras(outras.map(x => [x, quandoCurto(x)])) : ''}
${perto.length ? `<h3>Aqui perto</h3>${trilhoMostras(perto.map(x => [x.e, `${x.o.name}, a ${km(x.d)}`]))}` : ''}
</section>`;
};

/* ---------- páginas de exposição ---------- */
function paginaExpo(e, acervo, casas) {
  const st = estado(e);
  const arts = artistasDe(e);
  const periodo = e.fim
    ? `${dataLonga(e.ini)} a ${dataLonga(e.fim)}`
    : `a partir de ${dataLonga(e.ini)}`;
  const desc = corta(`${[e.t, ...arts.filter(n => !e.t.includes(n))].join(', ')}. ${e.v}, ${e.bairro}, São Paulo. ${periodo[0].toUpperCase() + periodo.slice(1)}.${e.d ? ' ' + e.d : ''}`, 165);
  const img = imgUrl(e);
  const outras = vaiAo(acervo.expos.filter(x => x.v === e.v && x.id !== e.id)).slice(0, 10);
  const deles = vaiAo(acervo.expos.filter(x => x.id !== e.id && x.v !== e.v && artistasDe(x).some(n => arts.includes(n)))).slice(0, 10);
  const t = titCurto(e), sit = situacao(e).split(' · ').pop(), resto = !arts.length && quemMostra(e), xara = arts.length === 1 && t.includes(arts[0]);   // mostra com o nome do artista: não repete embaixo
  const quando = e.ini > HOJE ? `Abre em ${dataLonga(e.ini)}` : st.k === 'off' ? `Encerrada em ${dataLonga(e.fim)}` : e.fim ? `Até ${dataLonga(e.fim)}` : 'Em cartaz';
  const nota = e.ini > HOJE ? (e.fim ? `Até ${dataLonga(e.fim)}` : '') : `Abriu em ${dataLonga(e.ini)}${st.k === 'off' ? '' : `, ${sit}`}`;

  const corpo = `
<article class="mx${img ? '' : ' so'}">
<h1${t.length > 34 ? ' class="l"' : ''}>${xara ? esc(t).replace(esc(arts[0]), m => `<a href="${SITE}/a/${slug(arts[0])}.html">${m}</a>`) : esc(t)}</h1>
${arts.length && !xara ? `<p class="mx-a${arts.length > 6 ? ' m' : ''}">${arts.map(n => `<a href="${SITE}/a/${slug(n)}.html">${esc(n)}</a>`).join(', ')}</p>` : resto ? `<p class="mx-a">${esc(resto)}</p>` : ''}
<div class="mx-g">
${img ? `<figure>${rc(leveUrl(e, 'g')).replace('loading="lazy"', 'fetchpriority="high"')}${e.cred ? `<figcaption>${esc(e.cred)}</figcaption>` : ''}</figure>` : ''}
<div class="mx-t">
<p class="q">${quando}<small>${esc(nota)}</small></p>
${e.d ? `<p class="d">${esc(e.d)}</p>` : ''}
<div class="mx-c"><p class="n">${linkCasa(e.v)}</p>
<p>${endLink(e.v, e.addr)}, ${esc(e.bairro)}<span class="i">${icones(e, '')}</span></p>
${st.k === 'off' ? '' : horasDl(e.v)}</div>
</div>
</div>
${deles.length ? secao(arts.length > 1 ? 'Dos mesmos artistas' : 'Do mesmo artista', trilhoMostras(deles.map(x => [x, `${x.v}, ${anoGuia(x)}`]))) : ''}
${atoDaCasa(e, outras, acervo, casas)}
</article>`;

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'ExhibitionEvent',
    name: e.t,
    startDate: e.ini,
    ...(e.fim ? { endDate: e.fim } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    description: e.d || desc,
    url: `${SITE}/m/${e.id}.html`,
    ...(img ? { image: img } : {}),
    location: {
      '@type': 'Place', name: e.v,
      address: { '@type': 'PostalAddress', streetAddress: String(e.addr).replace(' ~', ''), addressLocality: 'São Paulo', addressRegion: 'SP', addressCountry: 'BR' }
    },
    ...(arts.length ? { performer: arts.map(n => ({ '@type': 'Person', name: n })) } : {})
  };

  return pagina({
    titulo: `${corta(e.t, 58)} — ${e.v} | Vernissages SP`,
    desc, canonical: `${SITE}/m/${e.id}.html`, corpo, jsonld, wide: true, foto: fotoOg(e)
  });
}

/* ---------- páginas de artista ---------- */
/* ---------- portfólio do artista: grátis (bio curta, até 3 obras) e completo (portfolios.json) ---------- */
const PORTFOLIOS = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'portfolios.json'), 'utf8')); } catch (e) { return {}; } })();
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
var b=[].slice.call(document.querySelectorAll('.pf-z')),d,i=0; if(!b.length||!window.HTMLDialogElement)return;
function vai(n){ i=(n+b.length)%b.length; var im=b[i].querySelector('img'); d.querySelector('img').src=im.src; d.querySelector('img').alt=im.alt; d.querySelector('p').innerHTML=b[i].parentNode.querySelector('figcaption').innerHTML; }
function monta(){ d=document.createElement('dialog'); d.className='pf-d'; d.setAttribute('aria-label','Obra ampliada');
d.innerHTML='<img alt=""><p></p><div><button type="button" data-n="-1" aria-label="Obra anterior">←</button><button type="button" data-n="1" aria-label="Próxima obra">→</button><button type="button" aria-label="Fechar">×</button></div>'; document.body.appendChild(d);
d.addEventListener('click',function(e){ var t=e.target.closest('button'); if(t&&t.dataset.n)vai(i+Number(t.dataset.n)); else d.close(); });
d.addEventListener('keydown',function(e){ if(e.key==='ArrowRight')vai(i+1); if(e.key==='ArrowLeft')vai(i-1); });
var x=0; d.addEventListener('touchstart',function(e){x=e.touches[0].clientX},{passive:true}); d.addEventListener('touchend',function(e){var k=e.changedTouches[0].clientX-x; if(Math.abs(k)>50)vai(i+(k<0?1:-1));}); }
b.forEach(function(q,n){ q.addEventListener('click',function(){ if(!d)monta(); vai(n); d.showModal(); }); });
})();
</script>`;
const VITRINE = ['barrao', 'carmezia-emiliano', 'juliana-dos-santos', 'rebeca-carapia', 'vik-muniz', 'sara-ramo', 'alice-shintani', 'andre-vargas'];
function paginaParaArtistas(acervo) {
  const nArt = Object.keys(acervo.artistas).length;
  /* páginas de verdade, montadas pelo guia: individual em cartaz, com foto */
  const ver = VITRINE.map(k => { const m = (acervo.artistas[k] || { mostras: [] }).mostras.map(x => acervo.expos.find(e => e.id === x)).filter(e => e && e.img && artistasDe(e).length === 1 && estado(e).k !== 'off')[0]; return m && [k, m]; }).filter(Boolean).slice(0, 6);
  const lin = [['Exposições da agenda', 'Entram sozinhas', 'Entram sozinhas'], ['Quem é', 'Uma frase sua e dados corrigidos', 'Texto completo, com a sua revisão'], ['Obras fora de exposição', `${OBRAS_GRATIS}`, `Até ${OBRAS_COMPLETO}, separadas por série`], ['Ficha de cada obra', 'Título e ano', 'Título, ano, técnica e medida'], ['Trajetória e coleções', 'O que já é público', 'O currículo que você mandar'], ['Site, Instagram e e-mail', 'Não', 'Sim, no alto da página'], ['Comissão sobre venda', 'Nenhuma', 'Nenhuma']];
  /* uma página de verdade, aberta por dentro */
  const dk = VITRINE.find(k => ver.some(v => v[0] === k) && (INFO_ART[k] || {}).marcos) , dem = dk && { i: INFO_ART[dk], n: acervo.artistas[dk].nome, m: ver.find(v => v[0] === dk)[1] };
  const partes = dem ? [['A obra de perto', 'A página toma a cor da obra. A foto abre inteira e vai entrando nos detalhes enquanto a pessoa lê, sem nada escrito por cima.', esc(titCurto(dem.m))],
    ['Onde ver agora', 'Endereço com rota e data de encerramento. Sai do ar sozinho quando a mostra acaba.', `${linkCasa(dem.m.v)}, ${quandoCurto(dem.m).toLowerCase()}`],
    ['Quem é', 'O trabalho explicado em português claro, para quem nunca ouviu falar de você.', esc(dem.i.texto)],
    ['Para conhecer', 'As obras e os projetos que explicam o resto.', dem.i.marcos.map(x => esc(x[0])).join(', ')],
    ['Trajetória', 'Individuais, bienais, residências e coleções, do mais novo ao mais antigo.', dem.i.cv.slice(0, 3).map(x => `${esc(x[1])}, ${esc(x[0])}`).join('<br>')]] : [];
  const nCartaz = acervo.expos.filter(e => estado(e).k !== 'off').length;
  const corpo = `<div class="pa">
<h1>Sua obra além<br>da exposição</h1>
<div class="pa-i"><p class="ab">A mostra acaba em dois meses. A página fica. Um lugar só para as suas obras, o seu texto e a sua trajetória, no guia que as pessoas abrem para escolher o que ver.</p><p class="pa-a"><a class="ok" href="${SITE}/para-artistas.html#portfolio">Pedir minha página</a></p></div>
${dem ? `<section class="pa-d"><a class="f" href="${SITE}/a/${dk}.html">${rc(leveUrl(dem.m, 'g'))}<span><b>${esc(dem.n)}</b> Abrir a página</span></a><div><h2>Uma página por dentro</h2><dl>${partes.map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}</dd><dd class="e">${c}</dd></div>`).join('')}</dl></div></section>` : ''}
<section class="pa-c"><h2>Quem chega até ela</h2><ol><li><b>Quem está vendo a agenda</b>São ${nCartaz} mostras em cartaz. Seu nome, em cada mostra sua, leva para a sua página.</li><li><b>Quem procura seu nome</b>A página entra na lista que o guia envia ao Google e ao Bing, com o texto pronto para busca. A posição, ninguém promete.</li><li><b>Quem gostou da obra</b>Curador, colecionador ou visitante encontra onde ver, quem representa você e como falar com você.</li></ol></section>
<section class="pa-t"><table><thead><tr><td></td><th scope="col">Grátis</th><th scope="col">Completa</th></tr></thead><tbody>
${lin.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('\n')}
</tbody></table>
<p>A completa está abrindo aos poucos. Você recebe as condições antes de qualquer cobrança e decide depois.</p></section>
<section class="pa-c"><h2>O que separar</h2><dl><dt>Imagens</dt><dd>Obra inteira, sem moldura de celular nem texto por cima, com pelo menos 2.000 pixels no lado maior. Um link do Drive ou do WeTransfer resolve.</dd><dt>Ficha</dt><dd>Título, ano, técnica e medida de cada obra, e o nome de quem fotografou.</dd><dt>Sobre você</dt><dd>Cidade, formação e três linhas sobre o que você faz, do jeito que contaria para um amigo. O texto final a gente escreve junto.</dd><dt>Trajetória</dt><dd>Seu currículo como estiver, em PDF ou no corpo do e-mail. A gente organiza.</dd></dl></section>
<section class="pa-c"><h2>Como funciona</h2><ol><li><b>Você pede</b>Preenche o formulário com nome, uma exposição que já fez e o link das imagens.</li><li><b>A gente confere</b>Confirma pelo Instagram ou e-mail que é você mesmo, escreve e monta a página.</li><li><b>Você aprova</b>Vê tudo antes. Só vai para o ar com o seu ok, e dá para trocar ou tirar depois.</li></ol></section>
${ver.length ? `<section class="pa-v"><h2>Já estão no guia</h2><div class="cz-r">${ver.filter(v => v[0] !== dk).map(([k, m]) => `<a href="${SITE}/a/${k}.html">${rc(leveUrl(m, 'p'))}<b>${esc(acervo.artistas[k].nome)}</b><span>${esc(m.v)}</span></a>`).join('')}</div><p>Páginas montadas pelo guia com informação pública de galerias, museus e bienais.</p></section>` : ''}
<section class="pa-c"><h2>Antes de pedir</h2><dl><dt>Quem pode ter</dt><dd>Quem já expôs, em qualquer espaço: museu, galeria, ateliê aberto ou mostra independente. Quem cuida da obra de um artista também pode pedir.</dd><dt>Já estou no guia</dt><dd>Talvez: são ${nArt} artistas. <a href="${SITE}/artistas.html">Procure seu nome</a> e complete a página que já existe.</dd><dt>De quem são as imagens</dt><dd>Suas. A autorização vale só para o Vernissages, e a foto sai com o crédito que você mandar.</dd><dt>Tenho galeria</dt><dd>Ela aparece na página, com link. Se você preferir, o contato é o dela.</dd><dt>Pagar dá destaque na agenda?</dt><dd>Não. A agenda não se compra.</dd></dl></section>
<section class="pf-p"><h2>Pronto para ter a sua?</h2><p><a href="${SITE}/para-artistas.html#portfolio">Pedir minha página</a></p></section>
</div>`;
  return pagina({ titulo: 'Portfólio para artistas | Vernissages SP', desc: 'Tenha uma página com suas obras, bio e currículo no guia de exposições de São Paulo. Versão grátis e versão completa.', canonical: `${SITE}/para-artistas.html`, corpo, wide: true, ogTipo: 'website' });
}

/* página do artista: mesma casca da casa (nome de margem a margem que vira o logo), começa branca, a cor vem da obra e o fim é preto.
   Primeiro onde ver, depois a sala da obra, quem é, trabalhos para conhecer, trajetória e coleções. Nada de vizinhança: isso é da casa. */
function paginaArtista(k, at, porId) {
  const ms = at.mostras.map(id => porId[id]).filter(Boolean)
    .sort((a, b) => (b.ini || '').localeCompare(a.ini || ''));
  const espacos = [...new Set(ms.map(m => m.v))];
  const desc = corta(((INFO_ART[k] || {}).texto ? INFO_ART[k].texto + ' ' : '') + `${at.nome} em São Paulo: ${ms.length} exposição(ões) registrada(s)${espacos.length ? ' em ' + espacos.slice(0, 3).join(', ') : ''}. Histórico de mostras, datas e galerias.`, 165);
  const agora = ms.filter(m => estado(m).k !== 'off');

  /* galeria que publica o nome na própria lista de artistas (artistas-casas.json); sedes da mesma galeria contam uma vez */
  const vistas = new Set(), gal = Object.entries(ARTISTAS_CASA).filter(([, c]) => c.n.some(n => slug(n) === k) && !vistas.has(c.u) && vistas.add(c.u)).map(([n]) => n);
  const foi = ms.filter(m => estado(m).k === 'off');
  /* foto grande só de individual: na coletiva a obra da foto pode ser de outra pessoa */
  const so = m => m.img && artistasDe(m).length === 1, agoraF = agora.filter(so), agoraT = agora.filter(m => !so(m));
  const p = { ...(INFO_ART[k] || {}), ...(PORTFOLIOS[k] || {}) }, completo = p.plano === 'completo', cheio = p.plano;
  const galerias = [...new Set([...(p.gal || []), ...gal])], M = m => `${SITE}/m/${m.id}.html`;
  const onde = agora.length ? agora.map(m => `<p><b>${linkCasa(m.v)}</b>${endLink(m.v, m.addr)}<span>${quandoCurto(m)}</span></p>`).join('') : '<p>Sem mostra em cartaz na agenda agora.</p>';
  const lado = [p.nasc && ['Nasceu em', esc(p.nasc)], p.vive && ['Vive em', esc(p.vive)], galerias.length && [galerias.length > 1 ? 'Galerias' : 'Galeria', galerias.map(linkCasa).join('<br>')]].filter(Boolean);
  const contato = icones({ site: p.site, ig: String(p.ig || '').replace('@', '') }, '') + (p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : '');
  const texto = m => `<a href="${M(m)}"><h2 style="--l:${Math.max(...titCurto(m).split(/\s+/).map(x => x.length))}">${esc(titCurto(m))}</h2></a><span class="q">${linkCasa(m.v)}<br>${quandoCurto(m)}</span>${m.d ? `<p class="x">${esc(frases(m.d, 240))}</p>` : ''}${so(m) && m.cred ? `<small class="c">${esc(m.cred)}</small>` : ''}`;
  const cor = m => CORES[m.id] ? ` data-f="${CORES[m.id].f}" data-t="${CORES[m.id].t}"` : ' data-f="#FFFFFF" data-t="#0A0A0A"';
  /* a sala: a obra fica parada e entra nos detalhes enquanto a pessoa lê quem é o artista. Nada por cima dela. */
  const sala = m => `<section class="az-i"${cor(m)}><div class="pal"><img src="${leveUrl(m, 'g')}" alt="${esc(titCurto(m))}" fetchpriority="high"></div><div class="pas"><div class="p1">${texto(m)}</div><div data-z="${p.foco[0]}"><p class="ab">${esc(p.texto)}</p></div>${p.sobre.map((x, i) => `<div data-z="${p.foco[i + 1] || ''}"><p>${esc(x)}</p></div>`).join('')}</div></section>`;
  const cena = (m, i) => `<section class="cz-c${i % 2 ? ' d' : ''}"${cor(m)}><a class="f" href="${M(m)}" tabindex="-1" aria-hidden="true">${i ? rc(leveUrl(m, 'g')) : rc(leveUrl(m, 'g')).replace('loading="lazy"', 'fetchpriority="high"')}</a><div class="tx">${texto(m)}</div></section>`;
  /* sem nada em cartaz com foto, a última individual abre a página */
  const passada = agoraF.length ? null : foi.find(so), cenas = passada ? [passada] : agoraF, resto = foi.filter(m => m !== passada);
  /* título da trajetória que está no guia abre a mostra */
  const noGuia = t => { const m = ms.find(x => slug(titCurto(x)) === slug(t)); return m ? `<a href="${M(m)}">${esc(t)}</a>` : esc(t); };
  const temSala = !!(cenas.length && (p.foco || []).length && (p.sobre || []).length);
  const obras = (p.obras || []).slice(0, completo ? OBRAS_COMPLETO : OBRAS_GRATIS), series = [...new Set(obras.map(o => o.serie || ''))];
  const corpo = `<div class="cz az">
<h1 class="nc" aria-label="${esc(at.nome)}">${esc(at.nome)}</h1>
<div class="cz-s">${!cenas.length && agora.length ? '' : `<div class="on"><h2>${agora.length ? 'Onde ver agora' : 'Agenda'}</h2>${onde}</div>`}${lado.length || contato ? `<dl>${lado.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}${contato ? `<div class="i">${contato}</div>` : ''}</dl>` : ''}</div>
${cenas.map((m, i) => !i && temSala ? sala(m) : cena(m, i)).join('\n')}
${p.texto && !temSala ? `<section class="cz-q"><h2 class="vh">Quem é</h2><div><p>${esc(p.texto)}</p></div></section>` : ''}
${(p.sobre || []).length && !temSala ? `<div class="az-b">${p.sobre.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
${obras.length ? `<div class="pf" data-f="#FFFFFF" data-t="#0A0A0A">${series.map(x => `<section class="pf-s"><h2>${esc(x || 'Obras')}</h2>${filasObra(obras.filter(o => (o.serie || '') === x))}</section>`).join('\n')}</div>` : ''}
<div class="az-p"${cenas.length ? ' data-f="#0A0A0A" data-t="#FFFFFF"' : ''}>
${(p.fatos || []).length ? `<dl class="az-d">${p.fatos.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
${(p.marcos || []).length ? `<section class="az-w"><h2 class="sc">Para conhecer</h2><div>${p.marcos.map(([t, a, x]) => `<div><h3>${esc(t)}</h3><div class="k">${a ? `<b>${esc(a)}</b>` : ''}<p>${esc(x)}</p></div></div>`).join('')}</div></section>` : ''}
${agoraT.length ? `<section class="az-t"><h2 class="sc">${agoraF.length ? 'Também em' : 'Em cartaz em'}</h2><div class="cz-n">${agoraT.map(m => `<div>${texto(m)}</div>`).join('')}</div></section>` : ''}
${resto.length && !(p.cv || []).length ? secao('Já mostrou em', trilhoMostras(vaiAo(resto).map(m => [so(m) ? m : { ...m, img: '' }, `${m.v}, ${anoGuia(m)}`]))) : ''}
${(p.cv || []).length ? `<section class="az-v"><h2 class="sc">Trajetória</h2><ol>${p.cv.map(([a, t, o]) => `<li><span>${esc(a)}</span><b>${noGuia(t)}</b><i>${esc(o || '')}</i></li>`).join('')}</ol></section>` : ''}
${(p.colecoes || []).length ? `<section class="az-c"><h2 class="sc">Está nas coleções</h2><p>${p.colecoes.map(x => `<span>${esc(x)}</span>`).join('')}</p></section>` : ''}
${cheio ? '' : `<p class="cz-f">Esta página é sua? <a href="${SITE}/para-artistas.html#portfolio" data-artista="${esc(at.nome)}">Mande obras e corrija os dados</a></p>`}
${(p.fontes || []).length && !cheio ? `<p class="az-f">Fontes: ${p.fontes.map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${esc(n)}</a>`).join(', ')}</p>` : ''}
</div>
</div>`;

  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Person', name: at.nome,
    url: `${SITE}/a/${k}.html`, jobTitle: 'Artista visual', ...(p.texto ? { description: p.texto } : {}),
    ...(ms.length ? { performerIn: ms.slice(0, 20).map(m => ({ '@type': 'ExhibitionEvent', name: m.t, startDate: m.ini, url: `${SITE}/m/${m.id}.html` })) } : {})
  };

  return pagina({ titulo: `${at.nome} — exposições em São Paulo | Vernissages SP`, desc, canonical: `${SITE}/a/${k}.html`, corpo, jsonld, wide: true, foto: fotoOg(...ms.filter(so)), scripts: `<script src="${SITE}/casa.js"></script>${obras.length ? ZOOM_JS : ''}` });
}

/* ---------- acervo: filtros por situação, ano e espaço ---------- */
function paginaArquivo(expos) {
  const ord = [...expos].sort((a, b) => (b.ini || '').localeCompare(a.ini || ''));
  const porAno = {};
  ord.forEach(e => { const y = anoGuia(e); (porAno[y] = porAno[y] || []).push(e); });
  const anos = Object.keys(porAno).sort().reverse();
  const espacos = [...new Set(ord.map(e => e.v))].sort((a, b) => a.localeCompare(b, 'pt'));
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
    var ok=(st.q||st.v!=='all'||li.dataset.s==='off')&&(st.y==='all'||li.dataset.y===st.y)&&(st.v==='all'||li.dataset.v===st.v)&&(!st.q||li.dataset.b.indexOf(st.q)>-1);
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
    canonical: `${SITE}/arquivo.html`, corpo, wide: true, scripts, ogTipo: 'website'
  });
}

/* ---------- artistas: busca, índice A-Z e ordem por número de mostras ---------- */
function paginaArtistas(artistas, acervo) {
  const ks = Object.keys(artistas).sort((a, b) => artistas[a].nome.localeCompare(artistas[b].nome, 'pt'));
  const letra = k => { const c = artistas[k].nome.normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
  const grupos = {};
  ks.forEach(k => (grupos[letra(k)] = grupos[letra(k)] || []).push(k));
  const letras = Object.keys(grupos).sort((a, b) => a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)), id = l => 'l-' + (l === '#' ? 'num' : l);
  const porId = Object.fromEntries(acervo.expos.map(e => [e.id, e])), agora = new Set(emCartaz(acervo).map(e => e.id));
  const on = k => artistas[k].mostras.some(m => agora.has(m)), nOn = ks.filter(on).length;
  /* obra que aparece ao passar o mouse: só de individual, para não mostrar trabalho de outra pessoa */
  const obra = k => { const m = artistas[k].mostras.map(x => porId[x]).filter(x => x && x.img && artistasDe(x).length === 1).sort((a, b) => (b.ini || '').localeCompare(a.ini || ''))[0]; return m ? leveUrl(m, 'p') : ''; };
  const link = k => { const o = obra(k); return `<li${on(k) ? ' class="on"' : ''} data-b="${esc(artistas[k].nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())}"><a href="${SITE}/a/${k}.html"${o ? ` data-o="${esc(o)}"` : ''}>${esc(artistas[k].nome)}</a></li>`; };

  const corpo = `<div class="at" id="at">
<h1 class="g">Artistas</h1>
<div class="at-f"><div class="at-m" id="ord"><button type="button" data-o="todos" aria-pressed="true">Todos <span>${ks.length}</span></button><button type="button" data-o="on" aria-pressed="false">Em cartaz agora <span>${nOn}</span></button></div>
<input class="busca" id="q" type="search" placeholder="Buscar artista" aria-label="Buscar artista" autocomplete="off"></div>
<nav class="at-z" id="az" aria-label="Ir para a letra">${letras.map(l => `<a href="#${id(l)}">${l}</a>`).join('')}</nav>
<p class="vh" id="cont" aria-live="polite"></p>
${letras.map(l => `<section id="${id(l)}"><h2>${l}</h2><ul>
${grupos[l].map(link).join('\n')}
</ul></section>`).join('\n')}
<p class="at-n" id="nada" hidden>Ninguém com esse nome por aqui ainda.</p>
</div>
<p class="cz-f">É artista? <a href="${SITE}/para-artistas.html">Tenha a sua página</a></p>`;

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
/* a obra acompanha o mouse, sempre do lado que tem espaço */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  var im=new Image(),cx=document.createElement('div'),alvo=null; cx.className='at-o'; cx.appendChild(im); im.alt=''; document.body.appendChild(cx);
  function poe(e){var w=cx.offsetWidth,h=cx.offsetHeight,g=document.createRange(),y=e.clientY-h/2; g.selectNodeContents(alvo); var r=g.getBoundingClientRect(),x=r.right+24; if(x+w>innerWidth-16)x=r.left-w-24; cx.style.transform='translate('+Math.max(16,x)+'px,'+Math.max(76,Math.min(innerHeight-h-16,y))+'px)';}
  raiz.addEventListener('pointerover',function(e){var a=e.target.closest('a[data-o]'); if(a===alvo)return; alvo=a; cx.classList.remove('on'); if(!a)return; im.onload=function(){if(alvo===a){poe(e);cx.classList.add('on');}}; im.src=a.dataset.o;});
  raiz.addEventListener('pointermove',function(e){if(alvo)poe(e);}); raiz.addEventListener('pointerleave',function(){alvo=null;cx.classList.remove('on');}); addEventListener('scroll',function(){alvo=null;cx.classList.remove('on');},{passive:true});
}
ap();
})();
</script>`;

  return pagina({
    titulo: 'Artistas com exposições em São Paulo | Vernissages SP',
    desc: `Índice de ${ks.length} artistas com mostras em galerias e museus de São Paulo, com histórico de exposições.`,
    canonical: `${SITE}/artistas.html`, corpo, wide: true, scripts, ogTipo: 'website'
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
function carregarRadar() {
  const out = [];
  for (const [arq, via] of [['radar/editais.json', 'sites'], ['radar/editais-ig.json', 'instagram'], ['radar/editais-perfis.json', 'instagram'], ['radar/editais-sites.json', 'site'], ['radar/editais-apoio.json', 'plataforma'], ['radar/editais-resartis.json', 'plataforma']]) {
    try {
      const j = JSON.parse(fs.readFileSync(path.join(RAIZ, arq), 'utf8'));
      (j.itens || []).forEach(x => {
        if (!x || !x.t || !x.link) return;
        /* ruído: chamada já fechada, conversa, palestra e resultado não são oportunidade aberta */
        if (/inscri[çc][õo]es\s+(fechadas|encerradas)|\bencerrad[ao]s?\b|\bresultado\b|bate-papo|\bconversa\b|palestra|jardin|\bgarden|webinar|\bart fair\b|for galleries|\bexhibitors?\b|light festival|\bbooth\b|lan[çc]amento de livro/i.test(x.t)) return;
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
  const radar = carregarRadar();
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const ondeDe = txt => /são paulo|sp\b/i.test(txt || '') ? 'sp' : /exterior|internacional|londres|lisboa|paris|berlim/i.test(txt || '') ? 'exterior' : 'brasil';

  /* o conferido à mão vale mais que o mesmo link achado pelo radar */
  const semBarra = l => String(l || '').replace(/\/$/, ''), conferidos = new Set(editais.map(e => semBarra(e.link)));
  /* uma lista só: os editais conferidos à mão e os achados do radar, ordenados pelo prazo */
  const todos = [
    ...editais.map(e => {
      const cat = e.cat in CAT_EDITAL ? e.cat : 'chamada';
      return { conf: true, t: e.t, org: e.org || '', cat, onde: ondeDe(e.onde), prazo: e.prazo || '', link: e.link || '#', d: e.d || '', taxa: e.taxa || '',
        meta: [e.quem ? 'Quem pode: ' + e.quem : '', e.onde ? 'Abrangência: ' + e.onde : '', e.valor || '', e.taxa ? 'Inscrição ' + e.taxa : '', e.fonte ? 'Fonte: ' + e.fonte : ''].filter(Boolean).join(' · ') };
    }),
    ...radar.filter(r => !conferidos.has(semBarra(r.link))).map(r => {
      const cat = r.cat in CAT_EDITAL ? r.cat : 'chamada';
      return { conf: false, t: r.t, org: r.fonte || '', cat, onde: r.onde in ONDE_EDITAL ? r.onde : 'brasil', prazo: r.prazo || '', link: r.link, d: r.resumo || '', pub: r.pub, custo: r.custo || '', taxaTxt: r.taxaTxt || '', cita: r.cita || [],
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
    return s;
  };
  /* Duas peças, duas hierarquias. O leitor é de São Paulo: o que é do Brasil ganha card grande, com resumo (é onde ele
     age primeiro); o exterior vira um índice compacto, por prazo, que se varre em segundos. Encerrado não entra. */
  const etiqueta = x => x.custo === 'taxa' ? `<div class="cd-et taxa"><i></i><b>Com taxa</b> ${esc(x.taxaTxt)}</div>`
    : x.custo === 'parcial' ? `<div class="cd-et"><i></i><b>Financiada em parte</b> confira o valor</div>`
    : x.custo === 'apoio' ? `<div class="cd-et ok"><i></i><b>Com apoio</b> bolsa ou sem taxa</div>`
    : x.custo === 'indefinido' ? `<div class="cd-et nd"><i></i><b>Custo não informado</b></div>`
    : x.conf && x.taxa ? `<div class="cd-et ok"><i></i><b>Inscrição</b> ${esc(x.taxa)}</div>` : '';
  /* resumo só quando é texto de gente: raspagem de menu de site, aviso de javascript e o resumo genérico do Res Artis ficam de fora */
  const descOk = x => !!x.d && x.d.length > 50 && !/Pular para|Menu |javascript|navegador|Digite aqui|cookies|\| EN|Seu navegador|leva ao programa/i.test(x.d) && !x.d.trim().toLowerCase().startsWith(String(x.t).trim().toLowerCase().slice(0, 25));
  const citaHtml = x => x.cita && x.cita.length ? `<div class="cd-in">A página cita: ${esc(x.cita.join(', '))}</div>` : '';
  const quandoCurto = x => x.prazo ? `${+x.prazo.slice(8)} ${MES[+x.prazo.slice(5, 7) - 1]}${x.prazo.slice(0, 4) !== HOJE.slice(0, 4) ? ' ' + x.prazo.slice(2, 4) : ''}` : 'Sem data';
  const faltam = x => !x.prazo ? 'ver no site' : x.st.n === 0 ? 'último dia' : x.st.n === 1 ? 'falta 1 dia' : 'faltam ' + x.st.n + ' dias';
  const dados = (x, g, extra, cls) => `class="${cls}${x.prazo && x.st.n <= 7 ? ' urg' : ''}${extra ? ' mais' : ''}" id="${slug(x)}" data-c="${x.cat}" data-o="${x.onde}" data-g="${g}" data-p="${x.prazo ? 1 : 0}" data-v="${x.conf ? 1 : 0}" data-n="${x.prazo ? x.st.n : ''}" data-k="${custoK(x)}" data-b="${esc([x.t, x.org, CAT_EDITAL[x.cat], ONDE_EDITAL[x.onde], x.d].join(' ').toLowerCase())}"`;
  const emIngles = x => { const t = String(x.t); return !/[ãçõáéíóúâêô]/i.test(t) && (t.match(/\b(the|of|and|for|in|with|residency|open call|program|artist|artists|call)\b/gi) || []).length >= 2; };
  const orgDe = x => x.org ? String(x.org).split(' · ').pop().replace(/\s*\(.*$/, '') : '';
  const botoes = x => `<a class="cd-ab" href="${esc(x.link)}" target="_blank" rel="noopener">Abrir</a>${x.prazo ? `<a class="e2ics" href="${ics(x)}" download="prazo-${slug(x)}.ics">Lembrete</a>` : ''}`;
  const cartao = (x, extra) => `<li ${dados(x, 'br', extra, 'bc')}>
<div class="bc-q"><b>${quandoCurto(x)}</b><span>${faltam(x)}</span></div>
<a class="bc-t" href="${esc(x.link)}" target="_blank" rel="noopener">${esc(limpaT(x.t))}</a>
${descOk(x) ? `<p class="bc-d">${esc(x.d)}</p>` : ''}
<div class="cd-k">${CAT_EDITAL[x.cat]} · ${ONDE_EDITAL[x.onde]}${orgDe(x) ? ' · ' + esc(orgDe(x)) : ''}${x.conf ? ' · prazo conferido' : ''}${emIngles(x) ? ' · em inglês' : ''}</div>
${etiqueta(x)}
${citaHtml(x)}
<div class="cd-foot">${botoes(x)}</div>
</li>`;
  const linha = (x, extra) => `<li ${dados(x, 'ex', extra, 'rw')}>
<div class="rw-q"><b>${quandoCurto(x)}</b><span>${faltam(x)}</span></div>
<a class="rw-t" href="${esc(x.link)}" target="_blank" rel="noopener">${esc(limpaT(x.t))}</a>
<div class="rw-k">${CAT_EDITAL[x.cat]}${emIngles(x) ? ' · em inglês' : ''}<br>${esc(orgDe(x) || ONDE_EDITAL[x.onde])}</div>
<div class="rw-c">${etiqueta(x) || '<span class="rw-nd">sem informação de custo</span>'}${citaHtml(x)}</div>
<div class="rw-a">${botoes(x)}</div>
</li>`;

  const ordena = (a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999') || ((a.custo === 'taxa') - (b.custo === 'taxa')) || (b.conf - a.conf);
  const vivos = todos.filter(x => x.st.n >= 0 || !x.prazo);
  const noBrasil = vivos.filter(x => x.onde !== 'exterior').sort(ordena);
  const noExterior = vivos.filter(x => x.onde === 'exterior').sort(ordena);
  const secao = (g, titulo, sub, lista, fn, lim) => !lista.length ? '' :
    `<section class="bloco e2g" data-g="${g}"><h2>${titulo}<small>${sub}</small></h2><ul class="e2 e2-${g}">\n${lista.map((x, i) => fn(x, i >= lim)).join('\n')}\n</ul>${lista.length > lim ? `<button type="button" class="vmais" data-t="${lista.length}">Ver todos (${lista.length})</button>` : ''}</section>\n`;
  const corpoLista = secao('br', 'No Brasil', `${noBrasil.length} abertas, do prazo mais curto ao mais longo`, noBrasil, cartao, 9) +
    secao('ex', 'No exterior', `${noExterior.length} abertas, em índice`, noExterior, linha, 14);


  /* linha do tempo dos próximos 60 dias: cada chamada com prazo (e sem taxa) é uma marca; clicar leva à entrada */
  /* "Semana a semana": as próximas 6 semanas (segunda a domingo), cada coluna com as chamadas que fecham nela.
     Substitui o histograma de quadrados: aqui dá para LER o que fecha, e clicar. Residência com taxa fica de fora. */
  const SEM = 6;
  const seg0 = (() => { const d = new Date(HOJE + 'T12:00:00Z'); const w = (d.getUTCDay() + 6) % 7; return new Date(d.getTime() - w * 864e5); })();
  const iso = d => d.toISOString().slice(0, 10);
  const marcas = todos.filter(x => x.prazo && x.st.n >= 0 && !pago(x));
  const semanas = Array.from({ length: SEM }, (_, i) => {
    const ini = new Date(seg0.getTime() + i * 7 * 864e5), fim = new Date(ini.getTime() + 6 * 864e5);
    const itens = marcas.filter(x => x.prazo >= iso(ini) && x.prazo <= iso(fim)).sort((p, q) => p.prazo.localeCompare(q.prazo));
    const rot = i === 0 ? 'Esta semana' : i === 1 ? 'Semana que vem' : +iso(ini).slice(8) + ' a ' + +iso(fim).slice(8) + ' ' + MES[+iso(fim).slice(5, 7) - 1];
    return { rot, ini: iso(ini), fim: iso(fim), itens };
  });
  const tl = semanas.map(s => {
    const mostra = s.itens.slice(0, 6), resto = s.itens.length - mostra.length;
    return '<div class="sm"><h3>' + esc(s.rot) + '<b>' + s.itens.length + '</b></h3>' +
      (mostra.length ? '<ul>' + mostra.map(x => '<li><a href="#' + slug(x) + '"><i class="' + (x.st.n <= 3 ? 'urg' : '') + '">' + (+x.prazo.slice(8)) + '</i><span>' + esc(limpaT(x.t)) + '</span></a></li>').join('') + '</ul>' : '<p class="vz">nada fecha</p>') +
      (resto > 0 ? '<p class="mais">+ ' + resto + ' nesta semana, na lista abaixo</p>' : '') + '</div>';
  }).join('');
  const eixo = '';
  const maisPerto = abertos.find(x => x.prazo);

  const css = `<style>
.e2h{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0;align-items:stretch;border-top:2px solid var(--ink);margin:0 0 clamp(22px,2.6vw,40px)}
.e2h .voz{font-family:var(--serif);font-style:italic;font-size:clamp(26px,3.1vw,48px);line-height:1.06;margin:0;padding:clamp(16px,2vw,28px) clamp(18px,3vw,48px) clamp(16px,2vw,28px) 0}
.e2prox{border-left:1px solid var(--ink);padding:clamp(16px,2vw,28px) 0 clamp(16px,2vw,28px) clamp(18px,3vw,48px);display:flex;flex-direction:column;justify-content:space-between;gap:14px}
.e2prox small{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--mute)}
.e2prox b{display:block;font-weight:800;font-size:clamp(64px,8vw,128px);line-height:.8;letter-spacing:-.07em;color:var(--terra)}
.e2prox b em{font-style:normal;font-size:.28em;letter-spacing:.12em;text-transform:uppercase;margin-left:.5em;color:var(--ink)}
.e2prox-a{font-weight:800;font-size:12px;letter-spacing:.12em;text-transform:uppercase}.e2prox-a:hover{color:var(--terra)}
.e2prox span{display:block;font-family:var(--serif);font-size:clamp(20px,1.9vw,28px);line-height:1.1}
.e2l{border-top:2px solid var(--ink);margin:0 0 clamp(18px,2.4vw,30px);padding:14px 0 0}
.e2l>.nota{margin:0 0 12px;font-size:12px;color:var(--mute);letter-spacing:.04em}
.e2w{display:grid;grid-template-columns:repeat(${SEM},minmax(0,1fr));gap:0;border-top:1px solid var(--ink)}
.sm{padding:12px 14px 16px 0;border-right:1px solid rgba(14,14,14,.18);min-width:0}.sm+.sm{padding-left:14px}.sm:last-child{border-right:0}
.sm h3{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;display:flex;justify-content:space-between;margin-bottom:10px}.sm h3 b{color:var(--terra)}
.sm ul{list-style:none}.sm li{border-top:1px solid rgba(14,14,14,.14)}
.sm a{display:grid;grid-template-columns:26px minmax(0,1fr);gap:8px;padding:7px 0;font-size:13px;line-height:1.18}.sm a span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.sm a i{font-style:normal;font-weight:800;font-size:15px;letter-spacing:-.03em}.sm a i.urg{color:var(--terra)}
.sm a:hover span{color:var(--terra)}
.sm .vz,.sm .mais{font-size:12px;color:var(--mute);margin-top:6px}
@media(max-width:1000px){.e2w{grid-template-columns:repeat(3,minmax(0,1fr))}.sm{border-bottom:1px solid rgba(14,14,14,.18)}}
@media(max-width:620px){.e2w{grid-template-columns:1fr}.sm,.sm+.sm{padding-left:0;border-right:0}}
.e2ics{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border-bottom:1.5px solid var(--ink);margin-left:14px;white-space:nowrap}.e2ics:hover{color:var(--terra);border-color:var(--terra)}
.e2f{position:sticky;top:0;z-index:5;background:var(--paper);padding:10px 0 4px;margin-bottom:6px;border-bottom:1.5px solid rgba(14,14,14,.18)}
.e2f .busca{font-size:clamp(15px,1.5vw,20px);margin:0 0 10px;padding-bottom:6px}.e2f .chip{padding:5px 10px;font-size:11px}.e2f .chips{gap:6px;margin-bottom:6px}
.e2f .chips{margin-bottom:8px}
ul.e2{list-style:none}
ul.e2-br{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:clamp(24px,3vw,52px);row-gap:clamp(36px,4vw,64px)}
li.bc{position:relative;display:flex;flex-direction:column;border:1.5px solid var(--ink);background:#ffffff;padding:22px 22px 18px;scroll-margin-top:90px;overflow:hidden;isolation:isolate;transform-style:preserve-3d;transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s,border-color .25s,background .25s;--mx:50%;--my:0%;--rx:0deg;--ry:0deg;--lift:0px}
li.bc::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(420px circle at var(--mx) var(--my),rgba(201,111,74,.20),transparent 62%);opacity:0;transition:opacity .3s}
li.bc::after{content:'';position:absolute;left:0;top:0;height:4px;width:0;background:var(--terra);transition:width .45s cubic-bezier(.2,.7,.2,1)}
li.bc.urg{border-color:var(--terra)}
li.bc:hover,li.bc:focus-within{transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(-5px);box-shadow:7px 9px 0 var(--ink);background:#ffffff}
li.bc.urg:hover,li.bc.urg:focus-within{box-shadow:7px 9px 0 var(--terra)}
li.bc:hover::before,li.bc:focus-within::before{opacity:1}
li.bc:hover::after,li.bc:focus-within::after{width:100%}
li.bc:target{border-color:var(--terra);box-shadow:7px 9px 0 var(--terra)}
li.bc .bc-t{background:linear-gradient(var(--ink),var(--ink)) 0 100%/0 2px no-repeat;transition:background-size .4s}
li.bc:hover .bc-t{background-size:100% 2px}
li.rw{transition:background .25s,padding .25s;position:relative}
li.rw::before{content:'';position:absolute;left:-14px;top:0;bottom:0;width:4px;background:var(--terra);transform:scaleY(0);transform-origin:top;transition:transform .3s}
li.rw:hover{background:rgba(255,255,255,.55)}li.rw:hover::before{transform:scaleY(1)}li.rw:hover .rw-t{color:var(--terra)}
html.js .rv{opacity:0;transform:translateY(18px)}html.js .rv.in{opacity:1;transform:none;transition:opacity .6s ease,transform .6s cubic-bezier(.2,.7,.2,1)}
html.js li.bc.rv.in{transition:opacity .6s ease,transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s,border-color .25s,background .25s}
@media(prefers-reduced-motion:reduce){html.js .rv{opacity:1;transform:none}li.bc,li.bc:hover{transition:none;transform:none}li.bc::after,li.bc .bc-t{transition:none}}
.bc-q,.rw-q{display:flex;align-items:baseline;gap:12px;font-variant-numeric:tabular-nums}
.bc-q b{font-weight:800;font-size:19px;letter-spacing:.04em;text-transform:uppercase}
.bc-q span,.rw-q span{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.urg .bc-q b,.urg .bc-q span,.urg .rw-q b,.urg .rw-q span{color:var(--terra)}
.bc-t{font-family:var(--serif);font-size:clamp(30px,2.7vw,40px);line-height:1.02;letter-spacing:-.015em;margin-top:20px;height:3.06em;text-wrap:pretty;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.bc-t:hover,.rw-t:hover{color:var(--terra)}
.bc-d{margin-top:16px;font-size:15px;line-height:1.38;max-width:46ch;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.cd-k{margin-top:16px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;font-weight:700;color:var(--mute);line-height:1.45}
.cd-et{margin-top:12px;font-size:12.5px;line-height:1.3;display:flex;gap:7px;align-items:baseline;flex-wrap:wrap}
.cd-et i{display:inline-block;width:8px;height:8px;background:var(--mute);flex:none;transform:translateY(-1px)}
.cd-et b{font-weight:800;letter-spacing:.05em;text-transform:uppercase;font-size:11px}
.cd-et.taxa b{color:var(--terra)}.cd-et.taxa i{background:var(--terra)}.cd-et.ok i{background:var(--ink)}.cd-et.nd{color:var(--mute)}
.cd-foot{margin-top:auto;padding-top:22px;display:flex;gap:18px;align-items:baseline}
.cd-ab{font-weight:800;font-size:12px;letter-spacing:.12em;text-transform:uppercase}.cd-ab::after{content:" →"}.cd-ab:hover,.e2ics:hover{color:var(--terra)}
.e2ics{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mute);border:0}
.cd-in{margin-top:6px;font-size:11.5px;color:var(--mute);line-height:1.3}
ul.e2-ex{border-top:3px solid var(--ink)}
li.rw{display:grid;grid-template-columns:112px minmax(0,1.7fr) minmax(0,1fr) minmax(0,1fr) 170px;gap:clamp(14px,2vw,32px);align-items:baseline;border-bottom:1px solid rgba(14,14,14,.22);padding:14px 0 13px;scroll-margin-top:90px}
.rw-q{flex-direction:column;gap:3px}.rw-q b{font-weight:800;font-size:14px;letter-spacing:.05em;text-transform:uppercase}
.rw-t{font-family:var(--serif);font-size:25px;line-height:1.06;letter-spacing:-.01em;min-height:2.12em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rw-k{font-size:11px;letter-spacing:.09em;text-transform:uppercase;font-weight:700;color:var(--mute);line-height:1.45}
.rw-c .cd-et{margin:0}.rw-nd{font-size:11.5px;color:var(--mute)}
.rw-a{display:flex;gap:14px;justify-content:flex-end;align-items:baseline;white-space:nowrap}
li.mais{display:none}.e2g.aberto li.mais,body.filtrando li.mais{display:grid}.e2g.aberto li.bc.mais,body.filtrando li.bc.mais{display:flex}
.vmais{display:block;margin:34px auto 0;border:1.5px solid var(--ink);padding:9px 18px;font-weight:800;font-size:12px;letter-spacing:.12em;text-transform:uppercase;background:transparent;cursor:pointer}.vmais:hover{background:var(--ink);color:var(--paper)}
body.filtrando .vmais{display:none}
.e2g{margin-bottom:clamp(40px,5vw,84px)}
.e2g>h2{display:flex;align-items:baseline;gap:16px;flex-wrap:wrap;margin-bottom:clamp(18px,2vw,30px)}
@media(max-width:1180px){ul.e2-br{grid-template-columns:repeat(2,minmax(0,1fr))}li.rw{grid-template-columns:96px minmax(0,1.6fr) minmax(0,1fr) 130px}.rw-c{display:none}}
@media(max-width:760px){ul.e2-br{grid-template-columns:1fr}li.rw{grid-template-columns:1fr;gap:6px}.rw-q{flex-direction:row;gap:12px}.rw-a{justify-content:flex-start}.e2h{grid-template-columns:1fr}.e2prox{text-align:left}.e2prox span{margin-left:0}.e2f{position:static}}
.e2g h2 small{margin-left:12px}
.e2g[data-g="1"] h2{color:var(--terra)}
.e2n{margin:34px 0 8px;border-top:2px solid var(--ink);padding-top:14px}
@media(max-width:1180px){ul.e2{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:820px){ul.e2{grid-template-columns:repeat(2,minmax(0,1fr))}.e2h{grid-template-columns:1fr}.e2prox{text-align:left}.e2prox span{margin-left:0}.e2f{position:static}}
@media(max-width:520px){ul.e2{grid-template-columns:1fr}ul.e2 li.cd{min-height:0}}
</style>`;

  const corpo = `${css}
<p class="kick">Para artistas, curadores e coletivos</p>
<h1 class="g">Editais</h1>
<div class="e2h">
<p class="voz">O que está aberto para artista agora, com o prazo que vence primeiro no começo. Residência que cobra do artista leva a etiqueta COM TAXA.</p>
${maisPerto ? `<div class="e2prox"><small>Fecha primeiro</small><b${maisPerto.st.n === 0 ? ' style="font-size:clamp(48px,6vw,96px)"' : ''}>${maisPerto.st.n === 0 ? 'HOJE' : maisPerto.st.n + '<em>' + (maisPerto.st.n === 1 ? 'dia' : 'dias') + '</em>'}</b><span>${esc(limpaT(maisPerto.t))}</span><a class="e2prox-a" href="#${slug(maisPerto)}">Ir para a chamada →</a></div>` : ''}
</div>
${marcas.length ? `<div class="e2l" aria-label="Prazos semana a semana"><p class="nota">Semana a semana: o que fecha em cada uma. Clique para ir até a chamada.</p><div class="e2w">${tl}</div></div>` : ''}
<div class="e2f">
<input class="busca" id="q" type="search" placeholder="Buscar edital, organizador ou tipo" autocomplete="off">
<div class="chips" id="fc"><span class="rot">Tipo</span>
<button type="button" class="chip on" data-c="all">Todos</button>${Object.keys(CAT_EDITAL).map(c => `<button type="button" class="chip" data-c="${c}">${PLURAL_EDITAL[c]}</button>`).join('')}</div>
<div class="chips" id="fa"><span class="rot">Atalhos</span><button type="button" class="chip" data-t="sete">Fecha em 7 dias</button><button type="button" class="chip" data-t="br">Só no Brasil</button><button type="button" class="chip" data-t="livre">Sem custo para o artista</button><button type="button" class="chip" data-t="taxa">Com taxa</button><button type="button" class="chip" data-t="conf">Prazo conferido</button></div>
</div>
<div class="cont" id="cont" aria-live="polite"></div>
${todos.length ? corpoLista : '<p class="txt">Nenhuma oportunidade aberta no momento.</p>'}

<section class="e2n" id="outras"><h2 style="margin-top:0">De onde vem</h2>
<p class="nota">Todo dia o radar lê as páginas de quem abre a chamada (Pivô, Tomie Ohtake, FAAP, Funarte), sites de arte (Dasartes, Prêmio PIPA, seLecT, ArteBrasileiros, Arte Que Acontece, Sesc SP), perfis do Instagram que divulgam oportunidades e duas listas abertas: apoio.art e Res Artis. O prazo vem do texto de cada fonte e a categoria é um palpite por palavra-chave. Leia sempre o regulamento oficial, porque prorrogação é comum. Passou o prazo, o item sai sozinho.</p>
<div class="chips">
<a class="chip" href="https://apoio.art/" target="_blank" rel="noopener">apoio.art · fomento alemão e francês</a>
<a class="chip" href="https://www.resartis.org/open-calls/" target="_blank" rel="noopener">Res Artis · rede mundial de residências</a>
</div>
</section>
<div class="btns">
<a class="btn cheio" href="${SITE}/">Ver agenda de aberturas</a>
<a class="btn" href="${SITE}/arquivo.html">Acervo de exposições</a>
</div>`;

  const scripts = `<script>
(function(){
var st={c:'all',q:'',sete:false,br:false,k:'all',conf:false},lis=[].slice.call(document.querySelectorAll('ul.e2 li'));
function ap(){
  var n=0,filtrando=st.c!=='all'||st.q||st.sete||st.br||st.k!=='all'||st.conf;
  document.body.classList.toggle('filtrando',!!filtrando);
  lis.forEach(function(li){
    var d=li.dataset,ok=(st.c==='all'||d.c===st.c)&&(!st.q||d.b.indexOf(st.q)>-1)&&(!st.sete||(d.n!==''&&+d.n<=7))&&(!st.br||d.o!=='exterior')&&(st.k==='all'||d.k===st.k)&&(!st.conf||d.v==='1');
    li.style.display=ok?'':'none';if(ok)n++;
  });
  [].forEach.call(document.querySelectorAll('section.e2g'),function(s){var v=[].some.call(s.querySelectorAll('li'),function(li){return li.style.display!=='none'});s.style.display=v?'':'none';});
  document.getElementById('cont').innerHTML='<b>'+n+'</b> oportunidade'+(n===1?'':'s');
}
document.getElementById('fc').addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;[].forEach.call(this.querySelectorAll('.chip'),function(c){c.classList.toggle('on',c===b)});st.c=b.dataset.c;ap();});
document.getElementById('fa').addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;var k=b.dataset.t,on=!b.classList.contains('on');
  if(k==='livre'||k==='taxa'){[].forEach.call(this.querySelectorAll('[data-t=livre],[data-t=taxa]'),function(c){c.classList.remove('on')});st.k=on?k:'all';}
  else st[k]=on;
  b.classList.toggle('on',on);ap();});
document.getElementById('q').addEventListener('input',function(){st.q=this.value.toLowerCase().trim();ap();});
[].forEach.call(document.querySelectorAll('.vmais'),function(b){b.addEventListener('click',function(){var s=b.closest('section');var a=s.classList.toggle('aberto');b.textContent=a?'Ver menos':'Ver todos ('+b.dataset.t+')';});});
function abreAlvo(){var t=location.hash&&document.getElementById(location.hash.slice(1));if(t&&t.classList.contains('mais')){t.closest('section').classList.add('aberto');t.scrollIntoView();}}
window.addEventListener('hashchange',abreAlvo);abreAlvo();
document.documentElement.classList.add('js');
var fino=window.matchMedia('(hover:hover) and (pointer:fine)').matches,calmo=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
if(fino&&!calmo){[].forEach.call(document.querySelectorAll('li.bc'),function(c){
  c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    c.style.setProperty('--mx',(x*100)+'%');c.style.setProperty('--my',(y*100)+'%');
    c.style.setProperty('--ry',((x-.5)*5)+'deg');c.style.setProperty('--rx',((.5-y)*4)+'deg');});
  c.addEventListener('pointerleave',function(){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg');});});}
var rvs=[].slice.call(document.querySelectorAll('li.bc,li.rw'));rvs.forEach(function(el){el.classList.add('rv');});
if('IntersectionObserver' in window&&!calmo){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){var el=en.target,i=rvs.indexOf(el);el.style.transitionDelay=((i%3)*70)+'ms';el.classList.add('in');io.unobserve(el);}});},{rootMargin:'0px 0px -6% 0px'});rvs.forEach(function(el){io.observe(el);});}else{rvs.forEach(function(el){el.classList.add('in');});}
ap();
})();
</script>`;

  return pagina({
    titulo: 'Editais, residências e chamadas para artistas em São Paulo | Vernissages SP',
    desc: `${abertos.length} editais, residências, prêmios e chamadas abertos para artistas visuais, curadores e coletivos, do prazo mais curto ao mais longo. Quem pode se inscrever e link oficial.`,
    canonical: `${SITE}/editais.html`, corpo, wide: true, scripts, ogTipo: 'website'
  });
}

/* ---------- em cartaz, em texto puro ----------
   A home monta a agenda com JavaScript, e buscador ou IA que não roda script via só o menu. Esta página
   leva a mesma agenda pronta no HTML. */
const emCartaz = acervo => { const atuais = new Set(acervo.atuais); return acervo.expos.filter(e => atuais.has(e.id) && estado(e).k !== 'off'); };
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
    canonical: `${SITE}/exposicoes-em-cartaz.html`, corpo, wide: true, ogTipo: 'website',
    jsonld: { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Exposições em cartaz em São Paulo', numberOfItems: on.length,
      itemListElement: [...logo, ...resto].map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.t, url: `${SITE}/m/${e.id}.html` })) }
  });
}
/* llms.txt: a mesma agenda em Markdown, para assistentes de IA */
function textoIA(lista) {
  const on = lista.filter(e => estado(e).k === 'on').sort((a, b) => a.v.localeCompare(b.v, 'pt') || a.t.localeCompare(b.t, 'pt'));
  const linha = e => `- [${e.t}](${SITE}/m/${e.id}.html)${e.a && !e.t.includes(e.a) ? ', ' + e.a : ''}. ${e.v}, ${String(e.addr).replace(' ~', '')}, ${e.bairro}. ${e.fim ? `De ${dataLonga(e.ini)} a ${dataLonga(e.fim)}` : `Desde ${dataLonga(e.ini)}, encerramento não divulgado`}.`;
  return `# Vernissages SP\n\n> Guia gratuito das exposições de arte em cartaz em São Paulo, atualizado todo dia. Dados de ${dataLonga(HOJE)}.\n\nDatas conforme divulgação das casas; confirmar antes de visitar.\n\n## Páginas\n\n- [Exposições em cartaz](${SITE}/exposicoes-em-cartaz.html)\n- [Editais e chamadas para artistas](${SITE}/editais.html)\n- [Acervo de exposições](${SITE}/arquivo.html)\n- [Artistas](${SITE}/artistas.html)\n\n## Em cartaz (${on.length})\n\n${on.map(linha).join('\n')}\n`;
}

/* ---------- página da casa (uma por casa; cor em cores-casas.json) ---------- */
let temPagina = new Set();
const linkCasa = n => temPagina.has(n) ? `<a href="${SITE}/casa/${slug(n)}.html">${esc(n)}</a>` : esc(n);
/* no Google só entra casa que tem o que mostrar: página quase vazia atrapalha as outras */
const INFO = require('./casas-info.js');
const ARTISTAS_CASA = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'artistas-casas.json'), 'utf8')).casas || {}; } catch (e) { return {}; } })();
const casaCheia = (v, acervo) => acervo.expos.some(e => e.v === v.name) || !!(INFO[v.name] || {}).txt;
const CORES = (() => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'cores-casas.json'), 'utf8')); } catch (e) { return {}; } })();
const km = d => d >= .95 && d < 1.05 ? '1 km' : d < 1 ? `${Math.max(50, Math.round(d * 20) * 50)}\u00a0m` : `${d.toFixed(1).replace('.', ',')}\u00a0km`;
/* vizinhas com mostra em cartaz e foto, da mais perto para a mais longe */
function vizinhas(v, acervo, casas) {
  const atuais = new Set(acervo.atuais || []), dist = o => Math.hypot(o.lat - v.lat, (o.lng - v.lng) * .917) * 111;
  return casas.filter(o => o.name !== v.name && o.lat && v.lat).map(o => ({ o, d: dist(o), e: acervo.expos.find(e => e.v === o.name && e.img && atuais.has(e.id) && estado(e).k !== 'off') }))
    .filter(x => x.e).sort((a, b) => a.d - b.d).slice(0, 4);
}
function paginaCasa(v, acervo, casas) {
  const minhas = acervo.expos.filter(e => e.v === v.name);
  const atuais = new Set(acervo.atuais || []);   // saiu da agenda sem data de fim: não se sabe, não aparece
  const on = minhas.filter(e => atuais.has(e.id) && estado(e).k !== 'off').sort((a, b) => (a.fim || '9999').localeCompare(b.fim || '9999'));
  const foi = minhas.filter(e => estado(e).k === 'off').sort((a, b) => (b.fim || '').localeCompare(a.fim || ''));
  const arts = [...new Set(minhas.flatMap(artistasDe))].sort((a, b) => a.localeCompare(b, 'pt'));
  /* a lista que a própria galeria publica; sem ela, quem já passou pela nossa agenda */
  const nomesCasa = (ARTISTAS_CASA[v.name] || {}).n || arts;
  const quando = e => e.ini > HOJE ? `Abre em ${dataLonga(e.ini)}` : e.fim ? `Até ${dataLonga(e.fim)}` : 'Encerramento não divulgado';
  const tit = e => e.t.split(' — ')[0];
  /* nome do artista leva à página dele; se o nome já está no título da mostra, o link vira "Quem é" */
  const OUTRO = { 'jesus-rafael-soto': 'jesus-soto', 'jamac': 'jamac-jardim-miriam-arte-clube' };
  const lkArt = n => { const k = OUTRO[slug(n)] || slug(n); return acervo.artistas[k] ? `<a href="${SITE}/a/${k}.html">${esc(n)}</a>` : esc(n); };
  const quem = e => { const t = artistasDe(e), a = t.filter(n => !tit(e).includes(n)); if (a.length > 5) return a.slice(0, 5).map(lkArt).join(', ') + ` e mais ${a.length - 5}`; if (a.length) return a.map(lkArt).join(', '); if (t.length === 1 && acervo.artistas[slug(t[0])]) return `<a href="${SITE}/a/${slug(t[0])}.html">Quem é ${esc(t[0])}</a>`; return esc(e.t.split(' — ').slice(1).join(', ')); };
  /* serviço: o horário sai da tabela conferida; sem ela, da frase de horário da ficha */
  const frases = String(v.info || '').split(/(?<=[\p{L}\d)]{3})\.\s+/u).map(x => x.replace(/\.$/, '').trim()).filter(Boolean);
  const ehHora = x => /\d\s?h/.test(x) && /segunda|terça|quarta|quinta|sexta|sábado|domingo|diariamente|todos os dias/i.test(x);
  const horas = (horarioTxt(v.name) || frases.filter(ehHora).join('; ')).split(/;\s*/).filter(Boolean)
    .map(x => { const m = x.match(/^([^\d,]+(?:,[^\d,]+)*),\s*(.+)$/); return m ? [m[1], m[2]] : [x, '']; });
  const sobre = frases.filter(x => !ehHora(x)).join('. ');
  /* quem é a casa: casas-info.js; sem ficha lá, a frase da agenda */
  const q = INFO[v.name] || {}, conta = q.txt || (sobre ? sobre + '.' : '');
  const fatos = [q.ano && ['Desde', q.ano], q.fund && q.fund !== q.dir && ['Fundação', q.fund], q.dir && ['Direção', q.dir]].filter(Boolean);
  const irma = q.irma && temPagina.has(q.irma) ? `<p class="ir">${linkCasa(q.irma)}</p>` : '';
  const quemE = conta || fatos.length ? `<section class="cz-q"><h2 class="vh">Sobre a casa</h2>${conta ? `<div><p>${esc(conta)}</p>${irma}</div>` : ''}${fatos.length ? `<dl>${fatos.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}</section>` : '';
  const contato = icones(v, '') + (q.zap ? `<a href="https://wa.me/${q.zap}" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp">${ICO2.zap}</a>` : '') + (q.mail ? `<a href="mailto:${esc(q.mail)}" aria-label="E-mail" title="${esc(q.mail)}">${ICO2.mail}</a>` : '');
  const reais = n => String(n % 1 ? n.toFixed(2) : n).replace('.', ',');
  const ing = v.ing || {}, preco = ing.g ? 'Entrada gratuita' : ing.i ? `R$ ${reais(ing.i)}${ing.m ? `, meia R$ ${reais(ing.m)}` : ''}${ing.free ? `. Grátis: ${ing.free}` : ''}` : '';
  const est = estadoCasa(v.name, HOJE, 720), recesso = est && est.s === 'recesso' && est.volta ? `Em recesso, volta em ${dataLonga(est.volta)}` : '';
  /* vizinhas com mostra em cartaz, da mais perto para a mais longe */
  const perto = vizinhas(v, acervo, casas);
  /* rota a pé pelas quatro, só quando a última ainda está a uma caminhada */
  const ponto = o => encodeURIComponent(`${o.name}, ${String(o.addr).replace(' ~', '')}, São Paulo`);
  const aPe = perto.length > 1 && perto[perto.length - 1].d < 2.2 ? `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${ponto(v)}&destination=${ponto(perto[perto.length - 1].o)}&waypoints=${perto.slice(0, -1).map(x => ponto(x.o)).join('%7C')}` : '';
  const url = e => `${SITE}/m/${e.id}.html`;
  const maior = t => Math.max(6, ...t.split(/[\s-]+/).map(p => p.length));
  /* mostra que abre a página, quando a ordem por encerramento não serve (a Vermelho abria azul) */
  const ABRE = { 'Galeria Vermelho': 'Sequência ritmada' }, abre = e => ABRE[v.name] && e.t.startsWith(ABRE[v.name]) ? 0 : 1;
  const foto = on.filter(e => e.img).sort((a, b) => abre(a) - abre(b)), semFoto = on.filter(e => !e.img);
  const texto = e => `<a href="${url(e)}"><h2 style="--l:${maior(tit(e))}">${esc(tit(e))}</h2></a>${quem(e) ? `<em>${quem(e)}</em>` : ''}<span class="q">${quando(e)}</span>`;
  const dc = id => CORES[id] ? ` data-f="${CORES[id].f}" data-t="${CORES[id].t}"` : '';
  const cena = (e, i) => `<section class="cz-c${i % 2 ? ' d' : ''}"${dc(e.id)}><a class="f" href="${url(e)}" tabindex="-1" aria-hidden="true">${i ? rc(leveUrl(e, 'g')) : rc(leveUrl(e, 'g')).replace('loading="lazy"', 'fetchpriority="high"')}</a><div class="tx">${texto(e)}${e.d ? `<p class="x">${esc(corta(e.d, 240))}</p>` : ''}${e.cred ? `<small class="c">${esc(e.cred)}</small>` : ''}</div></section>`;
  const trilho = trilhoMostras;
  const corpo = `<div class="cz">
<h1 aria-label="${esc(v.name)}">${esc(v.name)}</h1>
<div class="cz-s">
<div>${endLink(v.name, v.addr)}, ${esc(v.b)}<span class="i">${contato}</span>${q.tel ? `<a class="tl" href="tel:+55${q.tel.replace(/\D/g, '')}">${esc(q.tel)}</a>` : ''}</div>
<div><span class="p" id="czEstado" data-v="${esc(v.name)}">${esc(recesso)}</span>${preco ? `<span class="p">${esc(preco)}</span>` : ''}</div>
${horas.length ? `<dl>${horas.map(([d, h]) => h ? `<dt>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</dt><dd>${esc(h)}</dd>` : `<dt style="grid-column:1/-1">${esc(d)}</dt>`).join('')}</dl>` : ''}
${on.length ? '' : '<p class="so">Sem mostra em cartaz na agenda agora.</p>'}
</div>
${on.length ? '' : quemE}
${foto.map(cena).join('\n')}
${foto.length ? '<div data-f="#0A0A0A" data-t="#FFFFFF">' : ''}
${semFoto.length ? `<div class="cz-n${foto.length ? '' : ' so'}">${semFoto.map(e => `<div>${texto(e)}</div>`).join('')}</div>` : ''}
${on.length ? quemE : ''}
${foto.length ? '' : '<div data-f="#0A0A0A" data-t="#FFFFFF">'}
${foi.length ? `<section class="cz-g"><h2>Já passou por aqui</h2>${trilho([...foi.filter(e => e.img), ...foi.filter(e => !e.img)].slice(0, 12).map(e => [e, anoGuia(e)]))}</section>` : ''}
${nomesCasa.length > 1 ? `<section class="cz-g"><h2>Artistas</h2><ul class="cz-a${nomesCasa.length > 45 ? ' m' : ''}">${nomesCasa.map(n => `<li>${lkArt(n)}</li>`).join('')}</ul></section>` : ''}
${perto.length ? `<section class="cz-p"><div class="h"><h2>Aqui perto</h2>${aPe ? `<a href="${aPe}" target="_blank" rel="noopener">Fazer a pé</a>` : ''}</div><div class="fx">${perto.map(x => `<a href="${url(x.e)}">${rc(leveUrl(x.e, 'p'))}<b>${km(x.d)}</b><span class="n">${esc(x.o.name)}</span><span>${esc(tit(x.e))}</span></a>`).join('')}</div></section>` : ''}
<p class="cz-f">Trabalha aqui? <a data-act="form" data-casa="${esc(v.name)}" data-end="${esc([String(v.addr || '').replace(' ~', ''), v.b].filter(Boolean).join(', '))}" href="${SITE}/#divulgue">Corrija ou mande a próxima mostra</a></p>
</div>
</div>`;
  return pagina({ foto: fotoOg(...on, ...foi), titulo: `${v.name}: exposições em cartaz, horário e endereço | Vernissages SP`, desc: corta(`${v.name}, ${v.b}, São Paulo. ${on.length ? 'Em cartaz: ' + on.map(e => e.t).join('; ') + '.' : ''} Endereço, horário e histórico de exposições.`, 165), canonical: `${SITE}/casa/${slug(v.name)}.html`, corpo, wide: true, noindex: !casaCheia(v, acervo), jsonld: Object.assign({ '@context': 'https://schema.org', '@type': v.tipo === 'galeria' ? 'ArtGallery' : 'Place', name: v.name, url: `${SITE}/casa/${slug(v.name)}.html`, address: { '@type': 'PostalAddress', streetAddress: String(v.addr).replace(' ~', ''), addressLocality: 'São Paulo', addressRegion: 'SP', addressCountry: 'BR' } }, v.lat ? { geo: { '@type': 'GeoCoordinates', latitude: v.lat, longitude: v.lng } } : {}, conta ? { description: conta } : {}, q.tel ? { telephone: '+55 ' + q.tel } : {}, v.site || v.ig ? { sameAs: [v.site, v.ig && 'https://www.instagram.com/' + v.ig].filter(Boolean) } : {}), scripts: `<script src="${SITE}/horarios.js"></script><script src="${SITE}/casa.js"></script>` });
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
    canonical: `${SITE}/robo.html`, corpo, wide: true, ogTipo: 'website'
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

  const porId = {};
  acervo.expos.forEach(e => porId[e.id] = e);

  acervo.atuais = DATA.expos.map(e => slug(e.t) + '--' + slug(e.v));
  acervo.expos.forEach(e => fs.writeFileSync(path.join(RAIZ, 'm', e.id + '.html'), paginaExpo(e, acervo, DATA.venues)));
  Object.keys(acervo.artistas).forEach(k => fs.writeFileSync(path.join(RAIZ, 'a', k + '.html'), paginaArtista(k, acervo.artistas[k], porId)));

  fs.writeFileSync(path.join(RAIZ, 'arquivo.html'), paginaArquivo(acervo.expos));
  fs.writeFileSync(path.join(RAIZ, 'artistas.html'), paginaArtistas(acervo.artistas, acervo));
  fs.writeFileSync(path.join(RAIZ, 'editais.html'), paginaEditais(DATA.editais || []));
  fs.writeFileSync(path.join(RAIZ, 'para-artistas.html'), paginaParaArtistas(acervo));
  fs.writeFileSync(path.join(RAIZ, 'robo.html'), paginaRobo(DATA));
  fs.writeFileSync(path.join(RAIZ, '404.html'), pagina404(acervo));
  fs.writeFileSync(path.join(RAIZ, 'exposicoes-em-cartaz.html'), paginaCartaz(emCartaz(acervo)));
  fs.writeFileSync(path.join(RAIZ, 'llms.txt'), textoIA(emCartaz(acervo)));
  fs.mkdirSync(path.join(RAIZ, 'casa'), { recursive: true });
  DATA.venues.forEach(v => fs.writeFileSync(path.join(RAIZ, 'casa', slug(v.name) + '.html'), paginaCasa(v, acervo, DATA.venues)));
  delete acervo.atuais;
  fs.writeFileSync(path.join(RAIZ, 'fim-de-semana.html'), paginaRedireciona());
  fs.writeFileSync(path.join(RAIZ, 'monta-meu-sabado.html'), paginaRedireciona());
  fs.writeFileSync(path.join(RAIZ, 'acervo.json'), JSON.stringify(acervo, null, 1));

  const urls = [`${SITE}/`, `${SITE}/exposicoes-em-cartaz.html`, `${SITE}/arquivo.html`, `${SITE}/artistas.html`, `${SITE}/editais.html`, `${SITE}/para-artistas.html`, `${SITE}/robo.html`]
    .concat(DATA.venues.filter(v => casaCheia(v, acervo)).map(v => `${SITE}/casa/${slug(v.name)}.html`))
    .concat(acervo.expos.map(e => `${SITE}/m/${e.id}.html`))
    .concat(Object.keys(acervo.artistas).map(k => `${SITE}/a/${k}.html`));
  fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `<url><loc>${u}</loc><lastmod>${HOJE}</lastmod></url>`).join('\n') + `\n</urlset>\n`);
  fs.writeFileSync(path.join(RAIZ, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

  console.log(`acervo: ${acervo.expos.length} mostras (${res.novas} novas, ${res.atualizadas} atualizadas) · ${Object.keys(acervo.artistas).length} artistas · ${urls.length} URLs no sitemap`);
}

main();
