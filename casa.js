/* Página da casa: o nome ocupa a tela e a página assume a cor da obra (cores-casas.json), mudando a cada mostra. */
(function () {
  var cz = document.querySelector('.cz'); if (!cz) return;
  var raiz = document.documentElement.style;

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
