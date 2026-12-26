/* Manda os formulários do site para a planilha de pedidos (Google do Vernissages). Usado por divulgue.js e pela home.
   Sem endereço, ou se o envio falhar, quem chama cai no e-mail. */
window.VSP_ENVIO = (function () {
  var URL_PEDIDOS = 'https://script.google.com/macros/s/AKfycbyiu3UsGFVRrOHLP4ZEN_cFzkUooRAj-IQqc2dMHqaVb07ap0t_KhGOiPo0AgMRMxYY/exec';
  function arquivo(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = no; r.readAsDataURL(f); }); }
  /* reduz a foto no aparelho da pessoa: 2400 px bastam para a página e o envio fica leve */
  function foto(f) {
    return new Promise(function (ok) {
      var i = new Image(), u = URL.createObjectURL(f), cru = function () { URL.revokeObjectURL(u); if (f.size > 9e6) return ok(null); arquivo(f).then(function (b) { ok({ nome: f.name, mime: f.type, b64: b }); }, function () { ok(null); }); };
      i.onerror = cru;
      i.onload = function () {
        var k = Math.min(1, 2400 / Math.max(i.naturalWidth, i.naturalHeight)); if (k === 1 && f.size < 3e6) return cru();
        var c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { if (!b) return cru(); arquivo(b).then(function (t) { ok({ nome: f.name, mime: 'image/jpeg', b64: t }); }, function () { ok(null); }); }, 'image/jpeg', .9);
      };
      i.src = u;
    });
  }
  return {
    ligado: function () { return !!URL_PEDIDOS; },
    /* p: {tipo, assunto, contato, texto}; resolve com {codigo, perdidas} */
    manda: function (p, arquivos) {
      var L = [].slice.call(arquivos || [], 0, 6);
      return L.reduce(function (a, f) { return a.then(function (r) { return foto(f).then(function (x) { r.push(x); return r; }); }); }, Promise.resolve([])).then(function (F) {
        var ok = F.filter(Boolean), c = window.AbortController && new AbortController(), t = c && setTimeout(function () { c.abort(); }, 90000);
        return fetch(URL_PEDIDOS, { method: 'POST', signal: c ? c.signal : undefined, body: JSON.stringify({ tipo: p.tipo, assunto: p.assunto, contato: p.contato, texto: p.texto, artista: p.artista, pagina: location.href.split('#')[0], fotos: ok }) })
          .then(function (r) { return r.json(); }).then(function (r) { clearTimeout(t); if (!r.ok) throw new Error(r.erro); return { codigo: r.codigo, perdidas: L.length - (r.fotos || 0) }; });
      });
    }
  };
})();
