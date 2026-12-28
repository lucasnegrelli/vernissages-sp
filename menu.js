/* Menu geral dos dois sites (menu.css). No celular, o botão Menu abre a lista em tela cheia, montada a partir do próprio topo.
   No nacional, o primeiro item é a última cidade em que a pessoa esteve: quem veio de São Paulo volta para São Paulo com um clique.
   Guarda só o nome e o endereço da cidade, no aparelho da pessoa. */
(function () {
  var mg = document.querySelector('.mg'); if (!mg) return;
  var L = /^(en|es)/.exec(document.documentElement.lang), l = L ? L[1] : 'pt', px = L ? l + '/' : '', SP = 'https://vernissagessp.com.br/', BR = /(^|\.)vernissages\.com\.br$|^localhost$/.test(location.hostname);
  var c = mg.querySelector('[data-cidade]'), de = ''; try { de = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
  if (BR && c) try {
    if (c.hasAttribute('data-aqui')) localStorage.setItem('vCidade', c.textContent.trim() + '|' + c.getAttribute('href'));
    else {
      if (de === 'vernissagessp.com.br') localStorage.setItem('vCidade', 'São Paulo|' + SP);
      var g = (localStorage.getItem('vCidade') || '').split('|'); if (g[1]) { c.textContent = g[0]; c.setAttribute('href', g[1] === SP ? SP + px : g[1]); }
    }
  } catch (e) {}
  var D, TX = { pt: 'Fechar', en: 'Close', es: 'Cerrar' };
  function clona(q) { return [].map.call(mg.querySelectorAll(q), function (a) { var x = a.cloneNode(true); x.removeAttribute('class'); return x; }); }
  function abre() {
    if (!D) {
      D = document.createElement('dialog'); D.className = 'mn'; D.setAttribute('aria-label', 'Menu'); D.setAttribute('data-lenis-prevent', '');
      var x = document.createElement('button'), a = document.createElement('div'), b = document.createElement('div'), li = mg.querySelector('.lg'); x.type = 'button'; x.className = 'mx'; x.textContent = TX[l]; a.className = 'g'; b.className = 'p';
      clona('.m1 nav a').forEach(function (n) { a.appendChild(n); }); clona('.m2 nav a').forEach(function (n) { b.appendChild(n); });
      if (li) { li = li.cloneNode(true); li.className = 'lg'; b.appendChild(li); }
      D.appendChild(x); D.appendChild(a); D.appendChild(b); document.body.appendChild(D);
      D.addEventListener('click', function (e) { if (e.target.closest('a,button')) D.close(); });
    }
    D.showModal();
  }
  [].forEach.call(document.querySelectorAll('.mb'), function (b) { b.addEventListener('click', abre); });
})();
