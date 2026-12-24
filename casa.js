/* Página da casa: o nome ocupa a tela e a página assume a cor da obra (cores-casas.json), mudando a cada mostra. */
(function () {
  var cz = document.querySelector('.cz'); if (!cz) return;
  var raiz = document.documentElement.style;

  /* ---------- o nome vira o logo ----------
     1) encolhe parado embaixo da barra, na mesma velocidade em que a página sobe; 2) sobe para o lugar do logo, empurrando-o.
     Onde o navegador liga animação à rolagem (ScrollTimeline) ela roda fora do script; nos outros, quadro a quadro. */
  (function () {
    var h1 = cz.querySelector('h1'), barra = document.querySelector('.topo'), logo = barra && barra.querySelector('.logo'), nav = barra && barra.querySelector('nav'); if (!h1 || !logo || !h1._cap) return;
    var nm = document.createElement('div'), dentro = document.createElement('i'), lg = document.createElement('a'), corpo = document.body, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
    nm.className = 'cz-nm' + (h1.classList.contains('nc') ? ' nc' : ''); nm.setAttribute('aria-hidden', 'true'); nm.appendChild(dentro); corpo.appendChild(nm);
    lg.className = 'cz-lg'; lg.href = logo.href; lg.tabIndex = -1; lg.setAttribute('aria-hidden', 'true'); lg.innerHTML = '<i></i>'; lg.firstChild.textContent = logo.textContent; corpo.appendChild(lg);
    var g = null, anim = [], pediu = 0;
    function monta() {
      anim.forEach(function (a) { a.cancel(); }); anim = []; logo.style.transform = '';
      var f = parseFloat(getComputedStyle(h1).fontSize), r = h1.getBoundingClientRect(), hb = barra.offsetHeight, n = h1.children.length, w = 0;
      dentro.innerHTML = h1.innerHTML; nm.style.fontSize = f + 'px';
      [].forEach.call(h1.children, function (s) { w = Math.max(w, s.getBoundingClientRect().width); });
      var X = r.left, T = r.top + scrollY, cap = h1._cap, alto = (n - 1) * .8 * f + (cap[1] - cap[0]) * f;
      var cabe = nav.getBoundingClientRect().left - X - 16, k = Math.min(cabe / w, (n === 1 ? parseFloat(getComputedStyle(logo).fontSize) * .73 : hb * .62) / alto, .9);
      /* conta pela tinta: o alto da letra fica parado sob a barra enquanto encolhe */
      var Y = T + cap[0] * f, D1 = Math.max(1, alto * (1 - k)), D2 = Math.max(1, Y - (hb - alto * k) / 2);
      g = { X: X, Y: Y, c: cap[0] * f, k: k, D1: D1, D: D1 + D2, sobe: D2 };
      nm.style.setProperty('--sai', (hb / k) + 'px'); lg.style.cssText = 'padding-left:' + X + 'px;height:' + hb + 'px;width:' + (X + Math.max(w * k, logo.offsetWidth) + 6) + 'px';
      lg.firstChild.style.fontSize = getComputedStyle(logo).fontSize; h1.style.opacity = 0;
      if (window.ScrollTimeline && !calmo) try {
        var op = { timeline: new ScrollTimeline({ source: document.documentElement, axis: 'block' }), rangeStart: '0px', rangeEnd: g.D + 'px', fill: 'both', easing: 'linear' }, m = D1 / g.D;
        anim = [nm.animate([{ transform: pose(0) }, { transform: pose(D1), offset: m }, { transform: pose(g.D) }], op), logo.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(0px)', offset: m }, { transform: 'translateY(' + -hb + 'px)' }], op)];
      } catch (e) { anim.forEach(function (a) { a.cancel(); }); anim = []; }
      g.hb = hb; anda();
    }
    function pose(y) { var a = Math.min(1, Math.max(0, y / g.D1)), b = Math.min(1, Math.max(0, (y - g.D1) / g.sobe)); var z = 1 - (1 - g.k) * a; return 'translate(' + g.X + 'px,' + (g.Y - g.sobe * b - g.c * z) + 'px) scale(' + z + ')'; }
    function anda() {
      pediu = 0; var y = Math.max(0, scrollY), fim = y >= g.D - 1;
      corpo.classList.toggle('cz-fx', fim); if (!fim) corpo.classList.remove('cz-vs');
      if (calmo) { h1.style.opacity = ''; nm.style.opacity = fim ? 1 : 0; nm.style.transform = pose(g.D); logo.style.transform = fim ? 'translateY(' + -g.hb + 'px)' : ''; }
      else if (!anim.length) { nm.style.transform = pose(y); logo.style.transform = 'translateY(' + -g.hb * Math.min(1, Math.max(0, (y - g.D1) / g.sobe)) + 'px)'; }
    }
    monta(); addEventListener('scroll', function () { if (!pediu) pediu = requestAnimationFrame(anda); }, { passive: true });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { monta(); }); ro.observe(h1); ro.observe(nav); }
    /* mouse: aparece o Vernissages SP; toque: o primeiro mostra, o segundo leva à agenda; teclado: aparece com o foco */
    var volta = 0, mostra = function (s) { corpo.classList.toggle('cz-vs', s && corpo.classList.contains('cz-fx')); };
    lg.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') mostra(true); }); lg.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') mostra(false); });
    lg.addEventListener('click', function (e) { if (corpo.classList.contains('cz-vs')) return; e.preventDefault(); mostra(true); clearTimeout(volta); volta = setTimeout(function () { mostra(false); }, 2600); });
    logo.addEventListener('focus', function () { mostra(true); }); logo.addEventListener('blur', function () { mostra(false); });
  })();

  /* obra em pé ou quadrada: o texto encosta nela em vez de ficar do outro lado da tela */
  [].forEach.call(cz.querySelectorAll('.cz-c img'), function (im) { function ve() { if (im.naturalWidth && im.naturalWidth / im.naturalHeight < 1.15) im.closest('.cz-c').classList.add('v'); } if (im.complete) ve(); else im.addEventListener('load', ve); });

  /* aqui perto: faixa de ponta a ponta, cada obra inteira, todas na mesma altura (a largura segue a proporção) */
  [].forEach.call(cz.querySelectorAll('.fx a'), function (a) { var im = a.querySelector('img'), r = a.querySelector('.rc'); if (!im || !r) return; function ve() { var ar = parseFloat(getComputedStyle(r).getPropertyValue('--ar')) || im.naturalWidth / im.naturalHeight; if (ar) a.style.flexGrow = ar; } new MutationObserver(ve).observe(r, { attributes: true }); if (im.complete && im.naturalWidth) ve(); else im.addEventListener('load', ve); });

  /* ---------- a sala do artista: a obra parada, entrando nos detalhes a cada parágrafo ---------- */
  (function () {
    var sala = cz.querySelector('.az-i'); if (!sala) return;
    var pal = sala.querySelector('.pal'), im = pal.querySelector('img'), passos = [].slice.call(sala.querySelectorAll('.pas>div')), ativo = -1, fila = 0;
    function poe(n) {
      var W = pal.clientWidth, H = pal.clientHeight, nw = im.naturalWidth, nh = im.naturalHeight; if (!nw) return;
      var q = (passos[n].getAttribute('data-z') || '').split(',').map(Number); if (q.length < 3) { im.style.transform = 'none'; return; }
      var e = Math.min(W / nw, H / nh), w = nw * e, h = nh * e, ox = innerWidth > 800 ? 0 : (W - w) / 2, oy = (H - h) / 2;
      /* não amplia além do que a foto aguenta */
      var z = Math.max(1, Math.min(W / (q[2] * w), 1.35 / e));
      function eixo(o, t, f, T) { var d = T / 2 - (o + f * t) * z; return t * z >= T ? Math.min(-o * z, Math.max(T - (o + t) * z, d)) : T / 2 - (o + t / 2) * z; }
      im.style.transform = 'translate(' + eixo(ox, w, q[0], W) + 'px,' + eixo(oy, h, q[1], H) + 'px) scale(' + z + ')';
    }
    function ve() { fila = 0; var L = innerHeight * (innerWidth > 800 ? .6 : .8), n = 0; passos.forEach(function (p, i) { if (p.getBoundingClientRect().top < L) n = i; }); if (n !== ativo) { ativo = n; poe(n); } }
    addEventListener('scroll', function () { if (!fila) fila = requestAnimationFrame(ve); }, { passive: true });
    addEventListener('resize', function () { poe(Math.max(0, ativo)); }); if (im.complete) ve(); else im.addEventListener('load', function () { ativo = -1; ve(); });
  })();

  /* ---------- cor da obra ---------- */
  var cenas = [].slice.call(cz.querySelectorAll('[data-f]')), tema = document.querySelector('meta[name=theme-color]'), atual = null, marcado = 0;
  function pinta(f, t) { if (f === atual) return; atual = f; raiz.setProperty('--paper', f); ['--ink', '--terra', '--mute'].forEach(function (v) { raiz.setProperty(v, t); }); if (tema) tema.content = f; }
  /* começa branca; a cor entra quando a obra entra; depois das obras o fundo é preto */
  function mede() { marcado = 0; if (!cenas.length) return; var alvo = null, meio = innerHeight * .55; if (scrollY > 40) { cenas.forEach(function (s) { if (s.getBoundingClientRect().top < meio) alvo = s; }); if (scrollY + innerHeight > document.documentElement.scrollHeight - 60) alvo = cenas[cenas.length - 1]; } pinta(alvo ? alvo.dataset.f : '#FFFFFF', alvo ? alvo.dataset.t : '#0A0A0A'); }
  addEventListener('scroll', function () { if (!marcado) marcado = requestAnimationFrame(mede); }, { passive: true });
  mede(); requestAnimationFrame(function () { requestAnimationFrame(function () { cz.classList.add('viva'); document.body.classList.add('cz-b'); }); });

  /* ---------- aberto agora ---------- */
  var est = document.getElementById('czEstado');
  if (est && window.estadoCasa) {
    var p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var hoje = p.year + '-' + p.month + '-' + p.day, n = est.getAttribute('data-v'), c = estadoCasa(n, hoje, +p.hour * 60 + +p.minute), D = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], t = '';
    if (c.s === 'aberto') t = 'Aberto agora, até ' + c.ate; else if (c.s === 'abre') t = 'Abre hoje às ' + c.de; else if (c.s === 'recesso') t = 'Em recesso, volta em ' + +c.volta.slice(8) + ' de ' + ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][+c.volta.slice(5, 7) - 1];
    else if (c.s === 'feriado') t = 'Feriado: confirme com a casa'; else if (c.s !== 'semInfo') { t = c.s === 'fechou' ? 'Já fechou hoje' : 'Fechado hoje'; for (var k = 1; k < 9; k++) { var d2 = new Date(Date.parse(hoje + 'T12:00Z') + k * 864e5), y = estadoCasa(n, d2.toISOString().slice(0, 10)); if (y.s === 'aberto') { t += ', abre ' + (k === 1 ? 'amanhã' : D[d2.getUTCDay()]) + ' às ' + y.de; break; } if (y.s !== 'fechado') break; } }
    if (t) est.textContent = t;
  }
})();
