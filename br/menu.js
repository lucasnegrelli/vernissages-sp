/* Menu geral dos dois sites (menu.css).
   Computador: o mouse em Cidades abre a lista de todas, com quantas mostras cada uma tem; descendo a página, a barra encolhe.
   Celular: o botão Menu abre a lista em tela cheia, montada a partir do próprio topo. */
(function () {
  var mg = document.querySelector('.mg'); if (!mg) return;
  var d = document, L = /^(en|es)/.exec(d.documentElement.lang), l = L ? L[1] : 'pt', px = L ? l + '/' : '', BR = 'https://vernissages.com.br/', nac = /(^|\.)vernissages\.com\.br$/.test(location.hostname);
  var TX = { pt: 'Fechar', en: 'Close', es: 'Cerrar' }, lista = null, pede = null;
  function carrega() { return pede || (pede = fetch((nac ? '/' : BR) + 'cidades.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (x) { lista = x; return x; }).catch(function () { pede = null; return null; })); }
  function links() { return lista.map(function (c) { var a = d.createElement('a'), n = d.createElement('small'); a.href = c.f ? c.f + px : BR + px + c.s + '/'; a.textContent = c.n; n.textContent = c.q; a.appendChild(n); if (location.href.indexOf(a.href) === 0 && (!c.f || !px || location.pathname.indexOf('/' + px) === 0)) a.setAttribute('aria-current', 'true'); return a; }); }

  /* computador: painel de cidades */
  var P = null, t = 0, dono = null;
  function abreC(a) {
    clearTimeout(t); t = setTimeout(function () { carrega().then(function (x) { if (!x) return;
      if (!P) { P = d.createElement('div'); P.className = 'cids'; P.id = 'cids'; links().forEach(function (n) { P.appendChild(n); }); d.body.appendChild(P); P.addEventListener('mouseenter', function () { clearTimeout(t); }); P.addEventListener('mouseleave', fechaC); P.addEventListener('focusout', function (e) { if (!P.contains(e.relatedTarget) && e.relatedTarget !== dono) some(); }); }
      dono = a; P.style.top = Math.round(a.closest('.mg,.barra-fixa').getBoundingClientRect().bottom) + 'px'; void P.offsetWidth; P.classList.add('on'); a.setAttribute('aria-expanded', 'true'); }); }, P && P.classList.contains('on') ? 0 : 90);
  }
  function some() { clearTimeout(t); if (P) P.classList.remove('on'); if (dono) dono.setAttribute('aria-expanded', 'false'); }
  function fechaC() { clearTimeout(t); t = setTimeout(some, 180); }
  [].forEach.call(d.querySelectorAll('[data-cids]'), function (a) {
    a.setAttribute('aria-expanded', 'false'); var toque = false;
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') abreC(a); }); a.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') fechaC(); });
    a.addEventListener('pointerdown', function (e) { toque = e.pointerType !== 'mouse'; });
    a.addEventListener('click', function (e) { if (toque && innerWidth > 960) { e.preventDefault(); if (P && P.classList.contains('on')) some(); else abreC(a); } });
    a.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); abreC(a); setTimeout(function () { if (P) P.querySelector('a').focus(); }, 260); } });
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && P && P.classList.contains('on')) { var x = dono; some(); if (x) x.focus(); } });
  d.addEventListener('pointerdown', function (e) { if (P && P.classList.contains('on') && !P.contains(e.target) && !(dono && dono.contains(e.target))) some(); });
  var y0 = 0; addEventListener('scroll', function () { var y = Math.max(0, scrollY); if (Math.abs(y - y0) < 6) return; mg.classList.toggle('desce', y > y0 && y > 160); if (P && P.classList.contains('on')) some(); y0 = y; }, { passive: true });
  if (window.requestIdleCallback) requestIdleCallback(carrega, { timeout: 4000 }); else setTimeout(carrega, 2000);

  /* celular: tela cheia */
  var D;
  function clona(q) { return [].map.call(mg.querySelectorAll(q), function (a) { var x = a.cloneNode(true); x.removeAttribute('class'); x.removeAttribute('aria-expanded'); return x; }); }
  function abre() {
    if (!D) {
      D = d.createElement('dialog'); D.className = 'mn'; D.setAttribute('aria-label', 'Menu'); D.setAttribute('data-lenis-prevent', '');
      var x = d.createElement('button'), a = d.createElement('div'), b = d.createElement('div'), li = mg.querySelector('.lg'); x.type = 'button'; x.className = 'mx'; x.textContent = TX[l]; a.className = 'g'; b.className = 'p';
      clona('.m1 nav a').forEach(function (n) { a.appendChild(n); if (!n.hasAttribute('data-cids')) return; var c = null;
        n.addEventListener('click', function (e) { if (!lista) return; e.preventDefault(); e.stopPropagation(); if (!c) { c = d.createElement('div'); c.className = 'c'; links().forEach(function (k) { c.appendChild(k); }); n.after(c); } else c.hidden = !c.hidden; }); });
      clona('.m2 nav a').forEach(function (n) { b.appendChild(n); });
      if (li) { li = li.cloneNode(true); li.className = 'lg'; b.appendChild(li); }
      D.appendChild(x); D.appendChild(a); D.appendChild(b); d.body.appendChild(D);
      D.addEventListener('click', function (e) { if (e.target.closest('a,button')) D.close(); });
    }
    D.showModal();
  }
  [].forEach.call(d.querySelectorAll('.mb'), function (b) { b.addEventListener('click', abre); });
})();

/* contador de visitas (Abacus, anônimo), um para cada domínio. Cada navegador conta uma vez por domínio, em qualquer página dele;
   o número só aparece onde houver #visits. Prévia local, robô e quem se tirou da conta (skipgc) não somam. */
(function () {
  var c = { 'vernissagessp.com.br': ['vernissages-sp-lucas', 'vspSeen'], 'vernissages.com.br': ['vernissages-br-lucas', 'vbrSeen'] }[location.hostname.replace(/^www\./, '')];
  if (!c || navigator.webdriver) return;
  var v = document.getElementById('visits'), ja = false, fora = false;
  try { ja = !!localStorage.getItem(c[1]); fora = localStorage.getItem('skipgc') === 't'; } catch (e) { ja = true; }
  if ((ja || fora) && !v) return;
  fetch('https://abacus.jasoncameron.dev/' + (ja || fora ? 'get/' : 'hit/') + c[0] + '/visitas').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !(j.value > 0)) return;
    if (!ja && !fora) try { localStorage.setItem(c[1], '1'); } catch (e) { }
    if (v && j.value > 1) { v.querySelector('b').textContent = Number(j.value).toLocaleString(document.documentElement.lang || 'pt-BR'); v.style.display = 'block'; }
  }).catch(function () { });
})();

/* nome do rodapé: o contorno das letras se desenha a partir de onde o mouse entrou. No toque, uma vez só, quando aparece na tela */
(function () {
  var d = document, a = d.querySelector('.wrap footer .fg a'), N = 'http://www.w3.org/2000/svg', g, larg = 0;
  if (!a || !d.querySelector('.wrap .mc')) return;   /* só na página de mostra (Lucas, 28/12/2026) */
  function monta() {
    var W = a.clientWidth; if (g && W === larg) return; if (g) g.remove(); larg = W;
    var o = a.getBoundingClientRect(), st = getComputedStyle(a), f = parseFloat(st.fontSize), c = d.createElement('canvas').getContext('2d');
    c.font = '800 100px Switzer'; var m = c.measureText('H'), base = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 200;
    g = d.createElementNS(N, 'svg'); g.setAttribute('class', 'tr'); g.setAttribute('aria-hidden', 'true'); g.style.setProperty('--c', f * 4.6 + 'px');
    [].forEach.call(a.querySelectorAll('span'), function (s) {
      var n = s.firstChild, r = d.createRange(); if (!n) return;
      for (var i = 0; i < n.length; i++) { if (n.data[i] === ' ') continue; r.setStart(n, i); r.setEnd(n, i + 1); var b = r.getBoundingClientRect(), t = d.createElementNS(N, 'text');
        t.setAttribute('x', b.left - o.left); t.setAttribute('y', b.top + b.height / 2 - o.top + base * f); t.textContent = n.data[i].toUpperCase(); t._x = b.left + b.width / 2; g.appendChild(t); }
    });
    g.style.fontSize = f + 'px'; g.style.letterSpacing = '0'; a.appendChild(g); g.getBoundingClientRect();
  }
  function liga(x) { monta(); [].forEach.call(g.children, function (t) { t.style.setProperty('--d', (Math.abs(t._x - x) / innerWidth * .55).toFixed(3) + 's'); }); g.getBoundingClientRect(); g.classList.add('on'); }
  function desliga() { if (g) g.classList.remove('on'); }
  a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') liga(e.clientX); }); a.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') desliga(); });
  a.addEventListener('focus', function () { if (a.matches(':focus-visible')) liga(0); }); a.addEventListener('blur', desliga);
  if (matchMedia('(hover:none)').matches && 'IntersectionObserver' in window) { var io = new IntersectionObserver(function (l) { if (!l[0].isIntersecting) return; io.disconnect(); setTimeout(function () { liga(0); setTimeout(desliga, 3200); }, 250); }, { threshold: .9 }); io.observe(a); }
})();

/* rolagem com peso em todas as páginas dos dois sites: regra do Lucas, nunca tirar. Só na roda do mouse; no toque e no trackpad fica a do aparelho.
   A página de cidade já tem a dela (Lenis), então aqui não entra. */
(function () {
  if (window.Lenis || matchMedia('(prefers-reduced-motion:reduce)').matches || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var d = document, h = d.documentElement, al = 0, at = 0, rod = 0, ult = 0, mac = /Mac/.test(navigator.platform), rd = false, uw = -1e4;
  /* A rodinha anda em degraus de 120; o trackpad manda valores quebrados e já vem com peso do aparelho. Quem decide é o começo do gesto:
     misturar os dois no mesmo gesto fazia a página ir e voltar (Silvinho, 30/12/2026). No Mac o navegador só separa os dois no Firefox. */
  function roda(e) {
    var m = e.deltaMode, w = Math.abs(e.wheelDeltaY || 0), novo = e.timeStamp - uw > 200, deg = m > 0 || (!mac && !e.deltaX && w >= 120 && w % 120 === 0);
    uw = e.timeStamp; if (novo) rd = deg; else if (!deg) rd = false;
    return rd && e.cancelable;
  }
  function poe(y) { scrollTo({ top: y, behavior: 'instant' }); }
  function anda(z) {
    if (!rod) return; if (Math.abs(scrollY - Math.round(at)) > 5) { rod = 0; return; } /* outra coisa rolou a página */
    var t = Math.max(0, Math.min(50, z - ult)); ult = Math.max(ult, z); at += (al - at) * (1 - Math.exp(-t / 115)); if (Math.abs(al - at) < .6) at = al; poe(at);
    if (at !== al) requestAnimationFrame(anda); else rod = 0;
  }
  function vai(y) { al = Math.max(0, Math.min(h.scrollHeight - innerHeight, y)); if (!rod) { rod = 1; at = scrollY; ult = performance.now(); requestAnimationFrame(anda); } }
  function para() { rod = 0; }
  /* lista ou janela que rola por conta própria continua rolando sozinha */
  function dentro(e) { for (var x = e.target; x && x !== d.body && x !== h; x = x.parentElement) { if (x.scrollHeight > x.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(x).overflowY)) return true; } return false; }
  addEventListener('wheel', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey) return; if (!roda(e)) { para(); return; }
    var q = e.deltaMode === 1 ? e.deltaY * 36 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    if (d.querySelector('dialog[open]') || getComputedStyle(d.body).overflowY === 'hidden' || getComputedStyle(h).overflowY === 'hidden' || dentro(e)) { para(); return; }
    e.preventDefault(); vai((rod ? al : scrollY) + q);
  }, { passive: false });
  addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return; var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || a.target || a.dataset.act || a.hash.length < 2 || a.pathname !== location.pathname || a.host !== location.host) return;
    var q; try { q = d.getElementById(decodeURIComponent(a.hash.slice(1))); } catch (_) { return; } if (!q || !q.getClientRects().length) return;
    e.preventDefault(); if (location.hash !== a.hash) history.pushState(null, '', a.hash); para(); vai(q.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(q).scrollMarginTop) || 0));
  });
  addEventListener('keydown', para); addEventListener('mousedown', para);
})();
