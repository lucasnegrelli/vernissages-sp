/* Formulário "Divulgue" nas páginas internas: abre por cima da página, sem mandar a pessoa para a home.
   Vale para todo link que aponta para #divulgue; sem JavaScript, o link continua levando à home.
   Na página da casa (data-casa) já vem com nome e endereço, e dá para mandar só uma correção. */
(function () {
  var MAIL = 'vernissagessp@gmail.com', dlg;
  var CSS = '.dv{position:fixed;inset:0;margin:auto;width:min(760px,calc(100% - 24px));max-width:none;height:max-content;max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;border:0;padding:clamp(22px,4vw,46px);background:#fff;color:#0A0A0A;font:500 16px/1.4 Switzer,sans-serif}' +
    '.dv:focus{outline:0}.dv::backdrop{background:rgba(0,0,0,.72)}html:has(.dv[open]){overflow:hidden}' +
    '.dv h2{display:block;margin:0 44px 0 -.03em;font-weight:700;font-size:clamp(34px,5.4vw,60px);line-height:.95;letter-spacing:-.055em;text-transform:none}' +
    '.dv .x{position:absolute;top:10px;right:10px;width:44px;height:44px;font-size:28px;line-height:1}' +
    '.dv button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}' +
    '.dv .tp{display:flex;gap:22px;margin-top:20px;font-size:18px;font-weight:700;letter-spacing:-.02em}.dv .tp button{padding:8px 0;color:#6E6E6E}.dv .tp button[aria-pressed=true]{color:#0A0A0A;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px}' +
    '.dv .g{display:grid;grid-template-columns:1fr 1fr;gap:18px 22px;margin-top:26px}.dv label{display:block;font-size:14px}.dv .w{grid-column:1/-1}' +
    '.dv input,.dv select,.dv textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:11px 12px;font:500 16px/1.35 Switzer,sans-serif;color:#0A0A0A;background:#F1F1F1;border:0;border-radius:0}.dv textarea{min-height:96px;resize:vertical}' +
    '.dv :focus-visible{outline:2px solid #0A0A0A;outline-offset:2px}.dv [aria-invalid=true]{outline:2px solid #C1121F}' +
    '.dv .ok:disabled{opacity:.45;cursor:default}.dv input[type=file]{font-size:15px}.dv .m{margin:18px 0 0;min-height:1.4em;font-weight:700}.dv .a{display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;margin-top:8px}.dv .a .ok{background:#0A0A0A;color:#fff;padding:14px 22px;font-weight:700}.dv .a .cp{text-decoration:underline;text-underline-offset:4px}' +
    '.dv .o{margin:20px 0 0;font-size:14px;color:#5A5A5A;text-wrap:pretty}.dv.c .so-n,.dv:not(.c) .so-c{display:none}.dv .ck{display:flex;gap:12px;align-items:flex-start;font-size:16px}.dv .ck input{width:22px;height:22px;flex:none;margin:0;accent-color:#0A0A0A}@media(max-width:560px){.dv .g{grid-template-columns:minmax(0,1fr)}}';
  /* envio de verdade; se não der, abre o e-mail com o mesmo texto */
  function remete(d, tipo, assunto, contato, t, diga, pronto) {
    var b = d.querySelector('.ok'), g = d.querySelector('[type=file]'), E = window.VSP_ENVIO;
    var carta = function () { location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(t); };
    if (b.disabled) return;
    if (!E || !E.ligado()) { carta(); return diga('Se o e-mail não abriu, copie o texto e mande para ' + MAIL + '.'); }
    b.disabled = true; diga(g && g.files.length ? 'Enviando, as fotos podem levar um minuto.' : 'Enviando.');
    E.manda({ tipo: tipo, assunto: assunto, contato: contato, texto: t }, g && g.files).then(function (r) {
      b.disabled = false; d.querySelector('form').reset(); diga(pronto + (r.perdidas ? ' Alguma foto não subiu: mande para ' + MAIL + '.' : ''));
    }, function () { b.disabled = false; diga('Não deu para enviar agora. Tente de novo, ou copie o texto e mande para ' + MAIL + '.'); });
  }
  var FOTOS = '<label class="w fo">Fotos (até 6)<input type="file" name="fotos" accept="image/*" multiple></label>';
  function campo(id, rot, extra, cl) { return '<label class="' + (cl || '') + '">' + rot + '<input name="' + id + '" ' + (extra || '') + '></label>'; }
  function monta() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    dlg = document.createElement('dialog'); dlg.className = 'dv'; dlg.setAttribute('autofocus', ''); dlg.tabIndex = -1; dlg.setAttribute('aria-labelledby', 'dv-t');
    dlg.innerHTML = '<button type="button" class="x" aria-label="Fechar">×</button><h2 id="dv-t"></h2>' +
      '<div class="tp"><button type="button" data-m="n">Nova exposição</button><button type="button" data-m="c">Corrigir dados</button></div>' +
      '<form novalidate><div class="g">' + campo('v', 'Espaço ou galeria', 'autocomplete="organization"', 'w') + campo('t', 'Título da exposição', '', 'w so-n') +
      campo('a', 'Artistas', '', 'w so-n') + campo('ini', 'Abertura', 'type="date"', 'so-n') + campo('fim', 'Encerramento (se souber)', 'type="date"', 'so-n') +
      campo('end', 'Endereço, com a cidade', '', 'w so-n') + campo('ig', 'Instagram (opcional)', 'placeholder="@perfil"', 'so-n') +
      '<label class="so-n">Entrada<select name="ing"><option>Gratuita</option><option>Paga</option><option>A confirmar</option></select></label>' +
      '<label class="w"><span class="so-n">Sobre a exposição (opcional)</span><span class="so-c">O que está errado e como é o certo</span><textarea name="d"></textarea></label>' +
      FOTOS.replace('w fo', 'w fo so-n').replace('Fotos (até 6)', 'Fotos de obra, com crédito na descrição (até 6)') + campo('c', 'Seu e-mail ou WhatsApp', '', 'w') + '</div><p class="m" role="status"></p>' +
      '<div class="a"><button type="submit" class="ok">Enviar</button><button type="button" class="cp">Copiar o texto</button></div>' +
      '<p class="o">Nada é publicado sem conferir.</p></form>';
    document.body.appendChild(dlg);
    dlg.querySelector('.x').onclick = function () { dlg.close(); };
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) { var r = dlg.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) dlg.close(); } });
    dlg.querySelectorAll('.tp button').forEach(function (b) { b.onclick = function () { modo(b.dataset.m === 'c'); }; });
    dlg.querySelector('form').onsubmit = function (ev) {
      ev.preventDefault(); var t = texto(); if (!t) return;
      var c = dlg.classList.contains('c');
      remete(dlg, c ? 'correcao' : 'mostra', c ? 'Correção: ' + f('v') : 'Vernissage: ' + f('t'), f('c'), t, diz, 'Recebido. A gente confere e, se faltar algo, fala com você.');
    };
    dlg.querySelector('.cp').onclick = function () {
      var t = texto(); if (!t) return;
      var nao = function () { diz('Não consegui copiar. Use o botão de e-mail.'); };
      if (!navigator.clipboard) return nao();
      navigator.clipboard.writeText(t).then(function () { diz('Copiado. Mande para ' + MAIL + ' ou por direct.'); }, nao);
    };
  }
  function el(n) { return dlg.querySelector('[name=' + n + ']'); }
  function f(n) { return el(n).value.trim(); }
  function diz(t) { dlg.querySelector('.m').textContent = t; }
  function modo(c) {
    dlg.classList.toggle('c', c); dlg.querySelector('h2').textContent = c ? 'Corrija os dados' : 'Divulgue sua exposição'; diz('');
    dlg.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    dlg.querySelectorAll('.tp button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.m === 'c') === c)); });
  }
  function texto() {
    var c = dlg.classList.contains('c'), falta = [];
    (c ? [['v', 'espaço'], ['d', 'o que corrigir'], ['c', 'seu contato']] : [['v', 'espaço'], ['t', 'título'], ['ini', 'abertura'], ['end', 'endereço'], ['c', 'seu contato']]).forEach(function (r) {
      var vazio = !f(r[0]); if (vazio) { falta.push(r); el(r[0]).setAttribute('aria-invalid', 'true'); } else el(r[0]).removeAttribute('aria-invalid');
    });
    if (falta.length) { diz('Falta preencher: ' + falta.map(function (r) { return r[1]; }).join(', ') + '.'); el(falta[0][0]).focus(); return ''; }
    diz('');
    var br = function (d) { return d.split('-').reverse().join('/'); }, l = function (r, v) { return v ? r + ': ' + v : ''; };
    return (c ? ['CORREÇÃO', l('Espaço', f('v')), l('Página', location.href.split('#')[0]), l('Corrigir', f('d')), l('Contato', f('c'))] :
      ['NOVA VERNISSAGE', l('Espaço', f('v')), l('Exposição', f('t')), l('Artistas', f('a')), l('Abertura', br(f('ini'))), l('Até', f('fim') && br(f('fim'))), l('Endereço', f('end')), l('Instagram', f('ig')), l('Entrada', f('ing')), l('Sobre', f('d')), l('Contato', f('c'))]).filter(Boolean).join('\n');
  }
  /* pedido de portfólio (links para #portfolio), com a mesma cara */
  var dp;
  function montaP() {
    if (!dlg) monta(); dp = document.createElement('dialog'); dp.className = 'dv'; dp.setAttribute('autofocus', ''); dp.tabIndex = -1; dp.setAttribute('aria-labelledby', 'dp-t');
    dp.innerHTML = '<button type="button" class="x" aria-label="Fechar">×</button><h2 id="dp-t">Sua página de artista</h2><form novalidate><div class="g">' +
      campo('n', 'Nome artístico', 'autocomplete="off"', 'w') + '<label>Versão<select name="p"><option>Grátis</option><option>Completa</option></select></label>' + campo('ig', 'Instagram', 'placeholder="@perfil"') +
      campo('e', 'Uma exposição de que participou', 'placeholder="título, espaço e ano"', 'w') + '<label class="w">O seu trabalho, em uma ou duas frases<textarea name="b"></textarea></label>' +
      campo('l', 'Link das imagens ou do seu site', 'inputmode="url" placeholder="Drive, site, PDF"', 'w') + FOTOS + campo('c', 'Seu e-mail ou WhatsApp', '', 'w') +
      '<label class="w ck"><input type="checkbox" name="ok"><span>As obras são minhas, ou represento quem as fez, e autorizo o Vernissages a publicar as imagens na página.</span></label></div><p class="m" role="status"></p>' +
      '<div class="a"><button type="submit" class="ok">Enviar</button><button type="button" class="cp">Copiar o texto</button></div><p class="o">Título, ano, técnica e medida de cada obra podem ir na descrição ou depois. Você vê a página antes de ela ir para o ar.</p></form>';
    document.body.appendChild(dp);
    var q = function (n) { return dp.querySelector('[name=' + n + ']'); }, diga = function (t) { dp.querySelector('.m').textContent = t; };
    function txt() {
      var falta = [['n', 'nome'], ['e', 'uma exposição'], ['c', 'seu contato'], ['ok', 'a autorização']].filter(function (r) { var i = q(r[0]), v = i.type === 'checkbox' ? !i.checked : !i.value.trim(); if (v) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); return v; });
      if (falta.length) { diga('Falta: ' + falta.map(function (r) { return r[1]; }).join(', ') + '.'); q(falta[0][0]).focus(); return ''; }
      diga(''); return ['PORTFÓLIO DE ARTISTA'].concat([['Nome', 'n'], ['Versão', 'p'], ['Instagram', 'ig'], ['Exposição', 'e'], ['Trabalho', 'b'], ['Imagens', 'l'], ['Contato', 'c']].map(function (r) { var v = q(r[1]).value.trim(); return v ? r[0] + ': ' + v : ''; }), 'Autoriza publicar as imagens: sim').filter(Boolean).join('\n');
    }
    dp.querySelector('.x').onclick = function () { dp.close(); };
    dp.addEventListener('click', function (ev) { if (ev.target === dp) { var r = dp.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) dp.close(); } });
    dp.querySelector('form').onsubmit = function (ev) { ev.preventDefault(); var t = txt(); if (!t) return; remete(dp, 'artista', 'Portfólio: ' + q('n').value.trim(), q('c').value.trim(), t, diga, 'Recebido. A gente olha e responde por onde você deixou contato.'); };
    dp.querySelector('.cp').onclick = function () { var t = txt(); if (!t) return; var nao = function () { diga('Não consegui copiar. Use o botão de e-mail.'); }; if (!navigator.clipboard) return nao(); navigator.clipboard.writeText(t).then(function () { diga('Copiado. Mande para ' + MAIL + ' ou por direct.'); }, nao); };
  }
  function abreP(nome) { if (!dp) montaP(); if (nome) dp.querySelector('[name=n]').value = nome; dp.showModal(); dp.focus({ preventScroll: true }); dp.scrollTop = 0; }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href$="#portfolio"]');
    if (!a || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || !window.HTMLDialogElement) return;
    ev.preventDefault(); abreP(a.dataset.artista);
  });
  if (location.hash === '#portfolio' && window.HTMLDialogElement) abreP();
  /* ajuda com um edital (links para #ajuda) */
  var da;
  function abreA(edital) {
    if (!dlg) monta();
    if (!da) {
      da = document.createElement('dialog'); da.className = 'dv'; da.setAttribute('autofocus', ''); da.tabIndex = -1; da.setAttribute('aria-labelledby', 'da-t');
      da.innerHTML = '<button type="button" class="x" aria-label="Fechar">×</button><h2 id="da-t">Ajuda com edital</h2><form novalidate><div class="g">' +
        campo('n', 'Seu nome', 'autocomplete="name"', 'w') + campo('e', 'Qual edital', 'placeholder="se ainda não escolheu, deixe em branco"', 'w') +
        '<label class="w">Já expôs?<select name="x"><option>Nunca</option><option>Só em coletiva</option><option>Já fiz individual</option></select></label>' +
        campo('l', 'Link do seu trabalho', 'inputmode="url" placeholder="Instagram, Drive, PDF"', 'w') + '<label class="w">Onde travou?<textarea name="b"></textarea></label>' + campo('c', 'Seu e-mail ou WhatsApp', '', 'w') +
        '</div><p class="m" role="status"></p><div class="a"><button type="submit" class="ok">Enviar</button><button type="button" class="cp">Copiar o texto</button></div><p class="o">A inscrição continua sendo feita por você, no site do edital.</p></form>';
      document.body.appendChild(da);
      var q = function (n) { return da.querySelector('[name=' + n + ']'); }, diga = function (t) { da.querySelector('.m').textContent = t; };
      var txt = function () {
        var falta = [['n', 'nome'], ['l', 'link do trabalho'], ['c', 'seu contato']].filter(function (r) { var i = q(r[0]), v = !i.value.trim(); if (v) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); return v; });
        if (falta.length) { diga('Falta: ' + falta.map(function (r) { return r[1]; }).join(', ') + '.'); q(falta[0][0]).focus(); return ''; }
        diga(''); return ['AJUDA COM EDITAL'].concat([['Nome', 'n'], ['Edital', 'e'], ['Já expôs', 'x'], ['Trabalho', 'l'], ['Dúvida', 'b'], ['Contato', 'c']].map(function (r) { var v = q(r[1]).value.trim(); return v ? r[0] + ': ' + v : ''; })).filter(Boolean).join('\n');
      };
      da.querySelector('.x').onclick = function () { da.close(); };
      da.addEventListener('click', function (ev) { if (ev.target === da) { var r = da.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) da.close(); } });
      da.querySelector('form').onsubmit = function (ev) { ev.preventDefault(); var t = txt(); if (!t) return; remete(da, 'edital', 'Ajuda com edital: ' + (q('e').value.trim() || q('n').value.trim()), q('c').value.trim(), t, diga, 'Recebido. A gente lê e responde por onde você deixou contato.'); };
      da.querySelector('.cp').onclick = function () { var t = txt(); if (!t) return; var nao = function () { diga('Não consegui copiar. Use o botão de e-mail.'); }; if (!navigator.clipboard) return nao(); navigator.clipboard.writeText(t).then(function () { diga('Copiado. Mande para ' + MAIL + ' ou por direct.'); }, nao); };
    }
    if (edital) da.querySelector('[name=e]').value = edital; da.showModal(); da.focus({ preventScroll: true }); da.scrollTop = 0;
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href$="#ajuda"]');
    if (!a || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || !window.HTMLDialogElement) return;
    ev.preventDefault(); abreA(a.dataset.edital);
  });
  if (location.hash === '#ajuda' && window.HTMLDialogElement) abreA();
  /* aviso de mostra nova (links para #avise, na página do artista) */
  var dv;
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href$="#avise"]'); if (!a || ev.button || !window.HTMLDialogElement) return; ev.preventDefault();
    if (!dlg) monta();
    if (!dv) {
      dv = document.createElement('dialog'); dv.className = 'dv'; dv.setAttribute('autofocus', ''); dv.tabIndex = -1; dv.setAttribute('aria-labelledby', 'dv2-t');
      dv.innerHTML = '<button type="button" class="x" aria-label="Fechar">×</button><h2 id="dv2-t">Avise-me</h2><form novalidate><div class="g">' + campo('c', 'Seu e-mail', 'type="email" autocomplete="email" inputmode="email"', 'w') +
        '</div><p class="m" role="status"></p><div class="a"><button type="submit" class="ok">Quero o aviso</button></div><p class="o">Um e-mail quando entrar mostra nova. Seu endereço só serve para isso, e todo aviso tem o link para sair.</p></form>';
      document.body.appendChild(dv);
      var i = dv.querySelector('[name=c]'), b = dv.querySelector('.ok'), diga = function (t) { dv.querySelector('.m').textContent = t; };
      dv.querySelector('.x').onclick = function () { dv.close(); };
      dv.querySelector('form').onsubmit = function (ev) {
        ev.preventDefault(); if (b.disabled) return; if (!/^\S+@\S+\.\S{2,}$/.test(i.value.trim())) { i.setAttribute('aria-invalid', 'true'); diga('Confira o e-mail.'); return i.focus(); }
        i.removeAttribute('aria-invalid'); b.disabled = true; diga('Enviando.');
        window.VSP_ENVIO.manda({ tipo: 'avise', contato: i.value.trim(), artista: dv.dataset.k }).then(function () { b.disabled = false; i.value = ''; diga('Falta um passo: confirme no e-mail que a gente mandou.'); }, function () { b.disabled = false; diga('Não deu para enviar agora. Tente de novo mais tarde.'); });
      };
    }
    dv.dataset.k = a.dataset.k; dv.querySelector('.m').textContent = ''; dv.showModal(); dv.focus({ preventScroll: true });
  });
  /* conversa sobre o serviço para galerias (links para #galeria) */
  var dg;
  function abreG(nome) {
    if (!dlg) monta();
    if (!dg) {
      dg = document.createElement('dialog'); dg.className = 'dv'; dg.setAttribute('autofocus', ''); dg.tabIndex = -1; dg.setAttribute('aria-labelledby', 'dg-t');
      dg.innerHTML = '<button type="button" class="x" aria-label="Fechar">×</button><h2 id="dg-t">Conta pra gente</h2><form novalidate><div class="g">' +
        campo('g', 'Galeria ou espaço', 'autocomplete="organization"', 'w') + campo('n', 'Seu nome', 'autocomplete="name"') + campo('s', 'Site ou Instagram', '') +
        '<label class="w">O que mais atrapalha hoje?<select name="q"><option>Achar obra, ficha e preço na hora</option><option>Não ter site, ou ter um site ruim</option><option>Arquivos espalhados</option><option>Perder o contato de quem se interessou</option><option>Outra coisa</option></select></label>' +
        '<label class="w">Quer contar mais? (opcional)<textarea name="b"></textarea></label>' + campo('c', 'Seu e-mail ou WhatsApp', '', 'w') +
        '</div><p class="m" role="status"></p><div class="a"><button type="submit" class="ok">Enviar</button><button type="button" class="cp">Copiar o texto</button></div><p class="o">Não mande senha nem planilha por aqui. Isso fica para a conversa.</p></form>';
      document.body.appendChild(dg);
      var q = function (n) { return dg.querySelector('[name=' + n + ']'); }, diga = function (t) { dg.querySelector('.m').textContent = t; };
      var txt = function () {
        var falta = [['g', 'galeria'], ['n', 'seu nome'], ['c', 'seu contato']].filter(function (r) { var i = q(r[0]), v = !i.value.trim(); if (v) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); return v; });
        if (falta.length) { diga('Falta: ' + falta.map(function (r) { return r[1]; }).join(', ') + '.'); q(falta[0][0]).focus(); return ''; }
        diga(''); return ['PARA GALERIAS'].concat([['Galeria', 'g'], ['Nome', 'n'], ['Site ou Instagram', 's'], ['O que atrapalha', 'q'], ['Conta mais', 'b'], ['Contato', 'c']].map(function (r) { var v = q(r[1]).value.trim(); return v ? r[0] + ': ' + v : ''; })).filter(Boolean).join('\n');
      };
      dg.querySelector('.x').onclick = function () { dg.close(); };
      dg.addEventListener('click', function (ev) { if (ev.target === dg) { var r = dg.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) dg.close(); } });
      dg.querySelector('form').onsubmit = function (ev) { ev.preventDefault(); var t = txt(); if (!t) return; remete(dg, 'galeria', 'Para galerias: ' + q('g').value.trim(), q('c').value.trim(), t, diga, 'Recebido. A gente responde por onde você deixou contato.'); };
      dg.querySelector('.cp').onclick = function () { var t = txt(); if (!t) return; var nao = function () { diga('Não consegui copiar. Use o botão de e-mail.'); }; if (!navigator.clipboard) return nao(); navigator.clipboard.writeText(t).then(function () { diga('Copiado. Mande para ' + MAIL + ' ou por direct.'); }, nao); };
    }
    if (nome) dg.querySelector('[name=g]').value = nome; dg.showModal(); dg.focus({ preventScroll: true }); dg.scrollTop = 0;
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href$="#galeria"]');
    if (!a || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || !window.HTMLDialogElement) return;
    ev.preventDefault(); abreG(a.dataset.artista);
  });
  if (location.hash === '#galeria' && window.HTMLDialogElement) abreG();
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href$="#divulgue"]');
    if (!a || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || !window.HTMLDialogElement) return;
    ev.preventDefault(); if (!dlg) monta();
    if (a.dataset.casa) { el('v').value = a.dataset.casa; el('end').value = a.dataset.end || ''; }
    modo(false); dlg.showModal(); dlg.focus({ preventScroll: true }); dlg.scrollTop = 0;
  });
  /* aberto em outra aba; as home de cidade têm o formulário delas */
  if (location.hash === '#divulgue' && window.HTMLDialogElement && !document.getElementById('modalBg')) { monta(); modo(false); dlg.showModal(); dlg.focus({ preventScroll: true }); }
})();
