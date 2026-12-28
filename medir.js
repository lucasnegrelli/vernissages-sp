/* Mede o que as pessoas fazem no site, no mesmo GoatCounter que já contava as visitas. Sem cookie, sem dado
   pessoal, sem texto digitado. Eventos (aparecem no painel com estes nomes):
     tempo-<página>-10s | 30s | 1min | 3min    tempo com a aba na frente
     rolou-<página>-metade | fim
     clique-<o quê>[: casa ou mostra]           ficha, rota, site, instagram, edital, perto, divulgue...
     pedido-<página>                            formulário enviado
     veio-do-sp | veio-do-nacional              quem passou de um site para o outro
   No vernissages.com.br todo evento leva br/ na frente, para nunca misturar com os de São Paulo (desde 28/12/2026). */
(function () {
  var fila = [], feitos = {};
  function manda(nome, titulo) {
    if (feitos[nome]) return; feitos[nome] = 1;
    fila.push({ path: (BR ? 'br/' : '') + nome, title: titulo || nome, event: true }); escoa();
  }
  function escoa() {
    var g = window.goatcounter;
    if (!g || !g.count) { if (!escoa.t) escoa.t = setInterval(function () { if (window.goatcounter && window.goatcounter.count) { clearInterval(escoa.t); escoa.t = 0; escoa(); } }, 800); return; }
    if (escoa.on || !fila.length) return;
    escoa.on = 1; try { g.count(fila.shift()); } catch (e) {}
    setTimeout(function () { escoa.on = 0; escoa(); }, 400);
  }
  var p = location.pathname.replace(/^\/(en|es)(?=\/)/, '').replace(/^\/|\/$|\.html$/g, ''), BR = /(^|\.)vernissages\.com\.br$/.test(location.hostname), pag = !p || p === 'index' || p === 'en' || p === 'es' ? (BR ? 'home-br' : 'home') : /^m\//.test(p) || (BR && /^(?!artistas\/)[a-z-]+\/[a-z0-9-]+\/[a-z0-9-]+$/.test(p)) ? 'mostra' : /^(a|(?:(?:en|es)\/)?artistas)\/./.test(p) ? 'artista' : /^casa\//.test(p) || (BR && /^(?!artistas\/)[a-z-]+\/[a-z0-9-]+$/.test(p)) ? 'casa' : p;
  var de = ''; try { de = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
  if (BR && de === 'vernissagessp.com.br') manda('veio-do-sp'); if (!BR && de === 'vernissages.com.br') manda('veio-do-nacional');
  document.addEventListener('submit', function (ev) { if (ev.target && ev.target.checkValidity && ev.target.checkValidity() && ev.target.querySelector('input[type=email],textarea')) manda('pedido-' + pag); }, true);
  var seg = 0, marcos = { 10: '10s', 30: '30s', 60: '1min', 180: '3min' };
  setInterval(function () { if (document.visibilityState !== 'visible') return; seg++; if (marcos[seg]) manda('tempo-' + pag + '-' + marcos[seg]); }, 1000);
  addEventListener('scroll', function () {
    var h = document.documentElement, t = h.scrollHeight - innerHeight; if (t < 400) return;
    var r = scrollY / t; if (r > .5) manda('rolou-' + pag + '-metade'); if (r > .93) manda('rolou-' + pag + '-fim');
  }, { passive: true });
  document.addEventListener('click', function (ev) {
    var alvo = ev.target && ev.target.closest && ev.target.closest('[data-act],a[href]'); if (!alvo) return;
    var a = alvo.getAttribute('data-act');
    if (a) {
      if (/^(fechar|maisgrade|maistexto|enviar)$/.test(a) && a !== 'enviar') return;
      var q = alvo.getAttribute('data-v') || alvo.getAttribute('data-n') || alvo.getAttribute('data-b') || '';
      if (a === 'ficha') { var D = window.DATA && window.DATA.expos && window.DATA.expos[+alvo.getAttribute('data-id')]; q = D ? D.t + ' (' + D.v + ')' : ''; }
      manda('clique-' + a + (q ? ': ' + q.slice(0, 90) : '')); return;
    }
    var h = alvo.href || '';
    if (/google\.[a-z.]+\/maps/.test(h)) { var d = (h.match(/destination=([^&]+)/) || [])[1] || ''; try { d = decodeURIComponent(d).split(',')[0]; } catch (e) {} manda('clique-rota: ' + d); }
    else if (/^mailto:/.test(h)) manda('clique-email');
    else if (/^https?:/.test(h) && alvo.hostname !== location.hostname && !/(^|\.)vernissages(sp)?\.com\.br$/.test(alvo.hostname)) manda((/^editais/.test(pag) ? 'clique-edital: ' : /instagram\.com/.test(h) ? 'clique-instagram: ' : /wa\.me|whatsapp/.test(h) ? 'clique-whatsapp: ' : 'clique-site: ') + alvo.hostname.replace(/^www\./, '') + (/instagram\.com/.test(h) ? alvo.pathname : ''));
  }, true);
})();
