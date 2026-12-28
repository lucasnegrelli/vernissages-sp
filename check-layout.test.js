/* Guarda da secao "Abre esta semana" na home. Rode com: node check-layout.test.js (o check.yml tambem roda).
   Historico (nov/2026): o cartao de reserva laranja (.im.sem), sem position:relative, jogava titulo e data
   por cima da pagina inteira. Regra do Lucas: NAO EXISTE cartao de reserva. Mostra sem imagem nao aparece
   na secao; se nenhuma tem imagem, a secao some. */
var fs = require("fs");
var html = fs.readFileSync(__dirname + "/index.html", "utf8");
var erros = [];
function exige(cond, msg) { if (!cond) erros.push(msg); }
/* 23/12/2026: um "}" perdido num @media desmontou da agenda ate o rodape e foi ao ar */
(html.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).forEach(function (css) {
  var n = 0, l = 1, abre = 0;
  css = css.replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, ""); });
  for (var i = 0; i < css.length; i++) { if (css[i] === "\n") { l++; } else if (css[i] === "{") { if (!n) abre = l; n++; } else if (css[i] === "}") n--; }
  exige(n === 0, "CSS com chave sem fechar (regra aberta na linha " + abre + " do <style>)");
});

var fn = html.match(/function renderSemana\(\)\{[\s\S]*?\n\}\n/);
exige(fn, "renderSemana nao encontrada");
var corpo = fn ? fn[0] : "";
exige(/comImg\s*=\s*wk\.filter\(e=>e\.img&&String\(e\.img\)\.trim\(\)\)/.test(corpo), "renderSemana precisa filtrar so mostras COM imagem (comImg)");
exige(/if\(comImg\.length<2\)\{sec\.hidden=true;return;\}/.test(corpo), "com menos de duas aberturas com imagem a secao tem que sumir (sec.hidden=true)");
exige(!/class="im sem"|'sem'/.test(corpo), "proibido cartao de reserva (.im.sem) em renderSemana");
exige(/onerror="semFoto\(this,semanaSemImg\)"/.test(corpo), "imagem quebrada tem que remover o cartao (semanaSemImg)");
exige(/function semanaSemImg\(img\)\{/.test(html), "falta a funcao semanaSemImg");
exige(!/\.cartao \.im\.sem/.test(html), "CSS do cartao de reserva (.cartao .im.sem) nao pode voltar");
exige(/\.pino\.curto\{/.test(html), "falta .pino.curto (secao curta, sem pin, quando os cartoes cabem na tela)");
exige(/dist\(\)<=\d+\)\{[^}]*classList\.add\('curto'\)/.test(html), "o pin do trilho precisa pular quando dist()<=limite");

/* Espacos: o nome abre a ficha na propria pagina (nao sobe para o mapa); botoes sao icones, so "Rota" e texto */
exige(/class="nm" data-act="casa"/.test(html), "o nome do espaco precisa abrir a ficha (data-act=casa), nao subir para o mapa");
exige(/function fichaCasa\(/.test(html), "falta fichaCasa");
exige(/function btnsCasa\(/.test(html) && /ICO_SITE/.test(html) && /ICO_IG/.test(html), "botoes de site/Instagram devem ser icones (btnsCasa)");
exige(!/>Site<\/a>':'<a href="'\+esc\(gsearch/.test(html), "botao Site em texto nao pode voltar na lista de espacos");

if (erros.length) { console.error("FALHOU layout da home:\n- " + erros.join("\n- ")); process.exit(1); }
console.log("ok: secao Abre esta semana (so com imagem, sem cartao de reserva, sem pin vazio)");
