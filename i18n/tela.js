/* Traduz o que os scripts montam na tela (home, horário de agora, formulários) e leva os links para a mesma língua. */
(function () {
  var L = /*LINGUA*/, dic = /*DIC*/, x = window.VSP_TEXTOS || {}; for (var k in x) dic[k] = x[k];
  var t = window.VSP_TRADUZ = window.VSP_MOTOR(L, dic), PULA = /^(SCRIPT|STYLE|TEXTAREA|SVG|CANVAS)$/i, ATR = ['aria-label', 'title', 'placeholder'];
  window.VSP_LINGUA = L;
  /* as páginas que moram em vernissages.com.br usam este mesmo arquivo: lá o endereço de São Paulo vai completo */
  var B = /(^|\.)vernissages\.com\.br$/.test(location.hostname) ? 'https://vernissagessp.com.br' : '';
  function link(a) {
    var h = a.getAttribute('href'); if (!h || a.closest('.lg')) return;
    var b = /^https:\/\/vernissages\.com\.br\/((?:editais|para-galerias|para-artistas|privacidade|acervo|artistas)\/.*|#cidades)$/.exec(h); if (b) { a.setAttribute('href', 'https://vernissages.com.br/' + L + '/' + b[1]); return; }
    if (B && /^\/(?!\/|(?:en|es|img|molde|fontes)\/)(?:$|#|[a-z0-9-]+\/)/.test(h)) { a.setAttribute('href', '/' + L + h); return; }
    var m = /^(?:https:\/\/vernissagessp\.com\.br\/|\/)?((?:(?:m|a|casa)\/[^?#]+|arquivo|artistas|robo|exposicoes-em-cartaz)(?:\.html)|)([?#].*)?$/.exec(h);
    if (m && h[0] !== '#' && (m[1] || /^(https:|\/)/.test(h)) && !(B && h[0] === '/')) a.setAttribute('href', B + '/' + L + '/' + m[1] + (m[2] || ''));
  }
  function no(n) {
    if (n.nodeType === 3) { var p = n.parentNode; if (!p || PULA.test(p.nodeName) || !n.nodeValue.trim()) return; if (p.nodeName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', n.nodeValue.trim()); var s = t(n.nodeValue); if (s !== n.nodeValue) n.nodeValue = s; return; }
    if (n.nodeType !== 1 || (PULA.test(n.nodeName) && n.nodeName !== 'TEXTAREA')) return;
    ATR.forEach(function (a) { var v = n.getAttribute(a); if (v) { var s = t(v); if (s !== v) n.setAttribute(a, s); } });
    if (n.nodeName === 'A') link(n);
    if (n.nodeName === 'TEXTAREA') return;
    for (var c = n.firstChild; c; c = c.nextSibling) no(c);
  }
  var ob = new MutationObserver(function (l) {
    l.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(no); else if (m.type === 'characterData') no(m.target); else if (m.attributeName === 'href') { if (m.target.nodeName === 'A') link(m.target); } else { var v = m.target.getAttribute(m.attributeName), s = v && t(v); if (s && s !== v) m.target.setAttribute(m.attributeName, s); } });
  });
  ob.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR.concat('href') });
})();
