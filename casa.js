/* Página da casa: o nome ocupa a tela, a página assume a cor da obra em cartaz e se repinta a cada mostra. */
(function () {
  var cz = document.querySelector('.cz'); if (!cz) return;
  var raiz = document.documentElement.style;

  /* ---------- nome: a quebra que deixa a letra maior sem passar de metade da tela ---------- */
  var h1 = cz.querySelector('h1'), palavras = h1.getAttribute('aria-label').split(' ');
  function quebras(p, n) {                              /* todas as formas de dividir em n linhas, na ordem */
    if (n === 1) return [[p.join(' ')]]; var r = [];
    for (var i = 1; i <= p.length - n + 1; i++) quebras(p.slice(i), n - 1).forEach(function (q) { r.push([p.slice(0, i).join(' ')].concat(q)); });
    return r;
  }
  var regua = document.createElement('canvas').getContext('2d');
  function nome() {
    var W = h1.clientWidth, teto = Math.max(150, innerHeight * (innerWidth < 800 ? .34 : .44)), top = null, fam = getComputedStyle(h1).fontFamily;
    regua.font = '800 100px ' + fam; if ('letterSpacing' in regua) regua.letterSpacing = '-6.5px';
    for (var n = 1; n <= Math.min(4, palavras.length); n++) quebras(palavras, n).forEach(function (l) {
      var larg = Math.max.apply(null, l.map(function (x) { return regua.measureText(x.toUpperCase()).width; })) / 100;
      var f = Math.min(W * .992 / larg, teto / (n * .8)); if (!top || f > top.f * (innerWidth < 800 ? 1.04 : 1.5)) top = { f: f, l: l };
    });
    h1.style.fontSize = top.f + 'px';
    h1.innerHTML = ''; top.l.forEach(function (x) { var s = document.createElement('span'); s.textContent = x; h1.appendChild(s); });
    /* confere pela largura real: a fonte pode medir diferente no canvas */
    var m = 0; [].forEach.call(h1.children, function (s) { m = Math.max(m, s.getBoundingClientRect().width); });
    if (m > W) h1.style.fontSize = top.f * W / m * .995 + 'px';
  }
  nome(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(nome);
  var lw = innerWidth; addEventListener('resize', function () { if (innerWidth !== lw) { lw = innerWidth; nome(); } });

  /* ---------- cor da obra ---------- */
  function lum(c) { var f = c.map(function (x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }
  function rgb(h, s, l) { var a = s * Math.min(l, 1 - l), f = function (n) { var k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; }
  function cor(im) {
    var N = 64, c = document.createElement('canvas'); c.width = c.height = N; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, N, N);
    var d = x.getImageData(0, 0, N, N).data, b = {}, top = null;
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i] / 255, g = d[i + 1] / 255, a = d[i + 2] / 255, mx = Math.max(r, g, a), mn = Math.min(r, g, a), df = mx - mn, l = (mx + mn) / 2; if (df < .16) continue;
      var h = mx === r ? ((g - a) / df) % 6 : mx === g ? (a - r) / df + 2 : (r - g) / df + 4; h = (h * 60 + 360) % 360;
      if (h > 8 && h < 82) continue;                   /* laranja, dourado e marrom ficam só na obra */
      var s = df / (1 - Math.abs(2 * l - 1)), k = Math.floor(((h + 9) % 360) / 18), o = b[k] = b[k] || { w: 0, n: 0, x: 0, y: 0, s: 0, l: 0 }, w = df * df;
      o.w += w; o.n++; o.x += Math.cos(h * Math.PI / 180) * w; o.y += Math.sin(h * Math.PI / 180) * w; o.s += Math.min(1, s) * w; o.l += l * w;
    }
    for (var k2 in b) if (b[k2].n > 40 && (!top || b[k2].w > top.w)) top = b[k2];
    if (!top) return { f: '#0a0a0a', t: '#fff' };       /* obra sem cor: sala escura */
    var hh = (Math.atan2(top.y, top.x) * 180 / Math.PI + 360) % 360, ss = Math.max(.62, Math.min(.92, top.s / top.w * 1.15)), ll = Math.max(.24, Math.min(.62, top.l / top.w));
    /* o texto precisa ler: branco com 5:1 ou preto com 8:1, o que ficar mais perto da cor da obra */
    var A = ll, B = ll; while (A > .08 && 1.05 / (lum(rgb(hh, ss, A)) + .05) < 5) A -= .01; while (B < .92 && (lum(rgb(hh, ss, B)) + .05) / .053 < 8) B += .01;
    var branco = Math.abs(A - ll) <= Math.abs(B - ll) + .06, q = rgb(hh, ss, branco ? A : B); return { f: 'rgb(' + q + ')', t: branco ? '#fff' : '#0a0a0a' };
  }
  var atual = null, tema = document.querySelector('meta[name=theme-color]');
  function pinta(c) { if (!c || c.f === atual) return; atual = c.f; raiz.setProperty('--paper', c.f); raiz.setProperty('--ink', c.t); raiz.setProperty('--terra', c.t); raiz.setProperty('--mute', c.t); if (tema) tema.content = c.f; }
  var cenas = [].slice.call(cz.querySelectorAll('[data-cena]'));
  function daCena(s) {
    if (!s) return null; if (s._c) return s._c; var im = s.querySelector('img'); if (!im) return null;
    if (!im.complete || !im.naturalWidth) { im.addEventListener('load', mede, { once: true }); return null; }
    if (im.naturalWidth / im.naturalHeight < 1.15) s.classList.add('v');      /* obra em pé: o texto encosta nela */
    try { s._c = cor(im); } catch (e) { s._c = { f: '#0a0a0a', t: '#fff' }; } return s._c;
  }
  var marcado = 0;
  function mede() {
    marcado = 0; var alvo = null, meio = innerHeight * .55;
    cenas.forEach(function (s) { if (s.getBoundingClientRect().top < meio) alvo = s; });
    pinta(daCena(alvo || cenas[0]) || (cenas.length ? null : { f: '#0a0a0a', t: '#fff' }));
  }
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
