/* Página da casa: o nome ocupa a tela e a página assume a cor da obra (cores-casas.json), mudando a cada mostra. */
(function () {
  var cz = document.querySelector('.cz'); if (!cz) return;
  var raiz = document.documentElement.style;

  /* ---------- nome: o maior tamanho que cabe numa linha ---------- */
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
    /* sempre numa linha só; quebra apenas no celular, se a letra ficasse menor que 27px */
    for (var n = 1; n <= Math.min(4, palavras.length) && !(top && (innerWidth >= 800 || top.f >= 27)); n++) { top = null; quebras(palavras, n).forEach(function (l) {
      var larg = Math.max.apply(null, l.map(function (x) { return regua.measureText(x.toUpperCase()).width; })) / 100;
      var f = Math.min(W * .992 / larg, teto / (n * .8)); if (!top || f > top.f) top = { f: f, l: l };
    }); }
    h1.style.fontSize = top.f + 'px';
    h1.innerHTML = ''; top.l.forEach(function (x) { var s = document.createElement('span'); s.textContent = x; h1.appendChild(s); });
    /* confere pela largura real: a fonte pode medir diferente no canvas */
    var m = 0; [].forEach.call(h1.children, function (s) { m = Math.max(m, s.getBoundingClientRect().width); });
    if (m > W) h1.style.fontSize = top.f * W / m * .995 + 'px';
  }
  nome(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(nome);
  var lw = innerWidth; addEventListener('resize', function () { if (innerWidth !== lw) { lw = innerWidth; nome(); } });

  /* obra em pé ou quadrada: o texto encosta nela em vez de ficar do outro lado da tela */
  [].forEach.call(cz.querySelectorAll('.cz-c img'), function (im) { function ve() { if (im.naturalWidth && im.naturalWidth / im.naturalHeight < 1.15) im.closest('.cz-c').classList.add('v'); } if (im.complete) ve(); else im.addEventListener('load', ve); });

  /* aqui perto: faixa de ponta a ponta, cada obra inteira, todas na mesma altura (a largura segue a proporção) */
  [].forEach.call(cz.querySelectorAll('.fx a'), function (a) { var im = a.querySelector('img'), r = a.querySelector('.rc'); if (!im || !r) return; function ve() { var ar = parseFloat(getComputedStyle(r).getPropertyValue('--ar')) || im.naturalWidth / im.naturalHeight; if (ar) a.style.flexGrow = ar; } new MutationObserver(ve).observe(r, { attributes: true }); if (im.complete && im.naturalWidth) ve(); else im.addEventListener('load', ve); });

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
