/* Logo pequeno vivo: as letras vestem um trecho da obra que está mais perto do centro da tela e trocam conforme
   a pessoa rola. Vale para a barra da home (#topoLogo) e para o topo das páginas internas (.topo .logo).
   Página sem obra fica com o logo preto. */
(function () {
  var el = document.getElementById('topoLogo') || document.querySelector('.topo .logo'); if (!el) return;
  if (document.querySelector('.cz')) return;           /* na página da casa quem tem a cor é a página */
  var txt = el.textContent.trim(); el.textContent = ''; el.setAttribute('aria-label', txt); el.classList.add('vivo');
  var base = document.createElement('i'), A = document.createElement('i'), B = document.createElement('i');
  [base, A, B].forEach(function (x) { x.textContent = txt; x.setAttribute('aria-hidden', 'true'); el.appendChild(x); });
  var cache = {}, atual = '', frente = A;

  /* faixa mais colorida e variada da obra, em três tamanhos; parede e papel em branco perdem */
  function trecho(im) {
    var W = 120, H = Math.max(8, Math.round(W * im.naturalHeight / im.naturalWidth)), c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H);
    var d = x.getImageData(0, 0, W, H).data, R = el.clientWidth / Math.max(1, el.clientHeight), top = null;
    [.92, .6, .38].forEach(function (z) {
      var w = Math.round(W * z), h = Math.max(3, Math.round(w / R)); if (h > H) return;
      for (var j = 0; j + h <= H; j += Math.max(2, h >> 1)) for (var i = 0; i + w <= W; i += Math.max(4, w >> 2)) {
        var n = 0, s = 0, m = 0, q = 0, cl = 0, bins = {};
        for (var y = j; y < j + h; y += 1) for (var k = i; k < i + w; k += 2) {
          var o = (y * W + k) * 4, r = d[o], g = d[o + 1], b = d[o + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (r * .21 + g * .72 + b * .07) / 255;
          var sat = mx ? (mx - mn) / mx : 0; n++; s += sat; m += l; q += l * l; if (l > .8 && sat < .12) cl++; bins[(r >> 6) + '' + (g >> 6) + (b >> 6)] = 1;
        }
        m /= n; var nota = 1.6 * s / n + 2 * Math.sqrt(Math.max(0, q / n - m * m)) + .06 * Object.keys(bins).length - 2.2 * cl / n;
        if (!top || nota > top.n) top = { n: nota, x: i / W, y: j / H, w: w / W, h: h / H };
      }
    });
    return top || { x: 0, y: 0, w: 1, h: 1 };
  }
  function textura(im) {
    var t = trecho(im), W = Math.round(el.clientWidth * 2), H = Math.round(el.clientHeight * 2), c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d', { willReadFrequently: true }), w = im.naturalWidth, h = im.naturalHeight; x.imageSmoothingQuality = 'high';
    x.drawImage(im, t.x * w, t.y * h, t.w * w, t.h * h, 0, 0, W, H);
    /* estica a luz do trecho entre 5% e 95%, segura o claro para não sumir no branco e aviva a cor */
    var D = x.getImageData(0, 0, W, H), q = D.data;
    var hist = new Uint32Array(256), n = q.length / 4, croma = 0, j;
    for (j = 0; j < q.length; j += 4) { hist[Math.round(.21 * q[j] + .72 * q[j + 1] + .07 * q[j + 2])]++; croma += Math.max(q[j], q[j + 1], q[j + 2]) - Math.min(q[j], q[j + 1], q[j + 2]); }
    if (croma / n < 22) return '';                    /* obra sem cor: o logo guarda a cor da anterior */
    var pct = function (f) { var k = 0, s = 0; while (k < 255 && (s += hist[k]) < n * f) k++; return k / 255; }, lo = pct(.05), hi = Math.max(pct(.95), lo + .15);
    for (var i = 0; i < q.length; i += 4) {
      var l = (.21 * q[i] + .72 * q[i + 1] + .07 * q[i + 2]) / 255, a = .07 + .4 * Math.max(0, Math.min(1, (l - lo) / (hi - lo))), f = l > .01 ? a / l : 1, y = a * 255;
      for (var k = 0; k < 3; k++) q[i + k] = Math.max(0, Math.min(255, y + (q[i + k] * f - y) * 1.7));
    }
    x.putImageData(D, 0, 0); return c.toDataURL('image/jpeg', .86);
  }
  function veste(u, d) {
    if (u === atual || !d) return; atual = u;
    var novo = frente === A ? B : A; novo.style.backgroundImage = 'url(' + d + ')'; novo.style.opacity = 1; frente.style.opacity = 0; frente = novo; el.classList.add('ok');
    try { localStorage.setItem('vspLogo', d); } catch (e) {}
  }
  function escolhe() {
    if (!el.clientWidth) return;
    var meio = innerHeight / 2, cx = innerWidth / 2, best = null;
    [].forEach.call(document.querySelectorAll('.rc img,.capa-casa img,.pf-z img,.pa-i img'), function (im) {
      if (!im.complete || im.naturalWidth < 60) return; var r = im.getBoundingClientRect();
      if (r.bottom < 40 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || !r.width) return;
      var d = Math.abs((r.top + r.bottom) / 2 - meio) + .6 * Math.abs((r.left + r.right) / 2 - cx); if (!best || d < best.d) best = { d: d, im: im };
    });
    if (!best) return; var u = best.im.currentSrc || best.im.src;
    if (!(u in cache)) { try { cache[u] = textura(best.im); } catch (e) { cache[u] = ''; } }
    veste(u, cache[u]);
  }
  if (!document.querySelector('.rc img,.capa-casa img,.pf-z img,.pa-i img') && el.id !== 'topoLogo') return;   /* página sem obra: logo preto */
  try { var g = localStorage.getItem('vspLogo'); if (g) veste('guardada', g); } catch (e) {}
  var t = 0; function agenda() { if (!t) t = setTimeout(function () { t = 0; escolhe(); }, 260); }
  addEventListener('scroll', agenda, { passive: true }); document.addEventListener('load', function (e) { if (e.target.tagName === 'IMG') agenda(); }, true); addEventListener('load', function () { setTimeout(escolhe, 500); }); setTimeout(escolhe, 1500);
})();
