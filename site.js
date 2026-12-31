/* ============================================================
   VERNISSAGES SP — CASCA DAS PÁGINAS GERADAS (gerar.js)
   CSS, cabeçalho, rodapé e scripts compartilhados pelas páginas internas
   (acervo, artistas, editais, fim de semana, monta seu sábado, m/ e a/).
   Mesma linguagem da home: papel e tinta, Switzer, marca em caixa-alta,
   filetes no lugar de cartões, um acento só.

   COR DO DIA: a home guarda no navegador (localStorage 'vspAcento') a cor de
   destaque tirada da obra do dia; estas páginas leem a mesma chave e trocam
   o --terra. Sem a chave, ficam na terracota.

   Os nomes de classe antigos (.box, .btn, ul.lista, .tag, .grid2, .busca) e
   as variáveis do tema escuro (--accent, --panel, --glass...) continuam
   existindo, apontando para o tema novo: o fim de semana e o monta seu
   sábado têm CSS próprio escrito para elas e herdam o visual sem reescrita.
   ============================================================ */
'use strict';

module.exports = function (SITE, esc) {

const CSS = `
@font-face{font-family:Switzer;src:url(${SITE}/fontes/Switzer-Variable.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{--paper:#FFFFFF;--ink:#0A0A0A;--terra:var(--ink);--mute:#6E6E6E;--mute2:#B4B4B4;--gut:clamp(16px,3vw,48px);--serif:"Instrument Serif",Georgia,serif;
 /* nomes do tema escuro antigo, apontando para o novo */
 --bg:var(--paper);--text:var(--ink);--text2:#3a3a3a;--muted:var(--mute);--accent:var(--terra);--accent2:var(--terra);
 --panel:transparent;--panel2:transparent;--glass:transparent;--glass2:transparent;--border:rgba(10,10,10,.24);--line:rgba(10,10,10,.24);--line2:var(--ink);--hair:rgba(10,10,10,.14);
 --radius:0px;--radius-sm:0px;--onaccent:var(--ink);--blue:var(--ink);--green:var(--terra);--red:var(--terra);--violet:var(--terra);--blur:none;--font:Switzer,Helvetica,Arial,sans-serif}
*{box-sizing:border-box;margin:0;padding:0}
html{overflow-x:clip}
body{background:var(--paper);color:var(--ink);font-family:Switzer,Helvetica,Arial,sans-serif;font-size:17px;line-height:1.45;-webkit-font-smoothing:antialiased;overflow-x:clip}
::selection{background:var(--sb,#0A0A0A);color:var(--sf,#FFFFFF)}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
img{max-width:100%}
:focus-visible{outline:2px solid var(--terra);outline-offset:2px}

/* ---------- cabeçalho ---------- */
.topo{position:sticky;top:0;z-index:60;background:var(--paper);border-bottom:2px solid var(--ink);display:flex;justify-content:space-between;align-items:center;gap:20px;padding:0 var(--gut);min-height:58px}
.logo{font-weight:800;font-size:clamp(20px,2.4vw,30px);letter-spacing:-.045em;text-transform:uppercase;color:var(--terra);line-height:1;padding:14px 0;white-space:nowrap}
.topo nav{display:flex;gap:clamp(14px,2vw,28px);align-items:center;overflow-x:auto;scrollbar-width:none}
.topo nav::-webkit-scrollbar{display:none}
.topo nav a{position:relative;white-space:nowrap;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;padding:21px 0}
.topo nav a::after{content:"";position:absolute;left:0;right:100%;bottom:14px;height:2px;background:var(--terra);transition:right .25s ease}
.topo nav a:hover::after,.topo nav a[aria-current]::after{right:0}
.topo nav a.cta{background:var(--ink);color:var(--paper);padding:10px 14px;margin:0}
.topo nav a.cta::after{display:none}
.topo nav a.cta:hover{background:var(--terra);color:var(--ink)}

/* ---------- corpo ---------- */
.wrap{padding:clamp(28px,5vw,72px) var(--gut) 40px}
.kick{font-size:12px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--terra);margin-bottom:10px}
.kick span{color:var(--ink)}
h1{font-weight:800;text-transform:uppercase;font-size:clamp(34px,6vw,96px);line-height:.9;letter-spacing:-.045em;margin:0 0 clamp(14px,2vw,26px);text-wrap:pretty;overflow-wrap:break-word}
h1.g{font-size:clamp(46px,10vw,168px);line-height:.84}html[lang=es] .eh h1.g{font-size:clamp(40px,6.6vw,112px);overflow-wrap:normal}@media(min-width:801px){html[lang=es] .eh{grid-template-columns:auto minmax(0,1fr)}}
h1 .tag{font-size:12px;letter-spacing:.12em;vertical-align:middle;margin-left:14px;line-height:1}
h2{font-weight:800;font-size:clamp(22px,2.6vw,38px);letter-spacing:-.035em;text-transform:uppercase;line-height:.95;margin:clamp(36px,5vw,72px) 0 clamp(12px,1.6vw,20px);padding-bottom:12px;border-bottom:2px solid var(--ink);display:flex;justify-content:space-between;align-items:baseline;gap:14px;text-wrap:pretty}
h2 small{font-size:12px;letter-spacing:.14em;color:var(--mute);font-weight:600}
.lede{font-size:clamp(18px,1.6vw,24px);line-height:1.4;margin:0 0 18px;text-wrap:pretty}
p.txt{margin:14px 0;font-size:clamp(17px,1.35vw,20px);line-height:1.5;text-wrap:pretty}
.sub{font-weight:500;letter-spacing:-.03em;font-size:clamp(22px,2.4vw,38px);line-height:1.1;margin:0 0 12px;text-wrap:pretty}
.sub a:hover{color:var(--terra)}
.meta{color:var(--mute);font-size:14px;letter-spacing:.04em;margin-bottom:20px}
.nota{font-size:13px;color:var(--mute);line-height:1.5}

/* ---------- peças ---------- */
.tag{display:inline-block;border:1.5px solid currentColor;padding:2px 8px;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap}
.tag.on{color:var(--ink)}.tag.soon{color:var(--terra)}.tag.off{color:var(--mute)}
.tag.cheio{background:var(--terra);border-color:var(--terra);color:var(--ink)}
.btns{display:flex;gap:10px;flex-wrap:wrap;margin:clamp(18px,2vw,28px) 0}
.btn{display:inline-block;border:1.5px solid var(--ink);padding:11px 18px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:800;transition:background .15s,color .15s}
.btn:hover{background:var(--ink);color:var(--paper)}
.btn.cheio{background:var(--ink);color:var(--paper)}
.btn.cheio:hover{background:var(--terra);border-color:var(--terra);color:var(--ink)}
.box{border-top:2px solid var(--ink);padding:16px 0;margin:18px 0}
.box dl{display:grid;grid-template-columns:150px 1fr;gap:10px 18px;font-size:15px}
.box dt{color:var(--mute);font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;padding-top:2px}
.box dd a{border-bottom:1.5px solid var(--terra)}
.box dd a:hover{color:var(--terra)}

/* busca, filtros */
.busca{width:100%;background:transparent;border:0;border-bottom:2px solid var(--ink);color:var(--ink);font:800 clamp(22px,3.2vw,46px)/1 Switzer,sans-serif;letter-spacing:-.04em;text-transform:uppercase;padding:6px 0 10px;outline:0;border-radius:0;margin:6px 0 18px}
.busca::placeholder{color:#A6A6A6}
.busca:focus{border-color:var(--terra)}
.chips{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}
.chips .rot{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--mute);margin-right:4px}
.chip{border:1.5px solid var(--ink);padding:7px 12px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:800;transition:background .12s,color .12s}
.chip:hover{background:rgba(10,10,10,.08)}
.chip.on{background:var(--ink);color:var(--paper)}
select.sel{background:transparent;border:0;border-bottom:1.5px solid var(--ink);font:800 12px Switzer,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:8px 22px 8px 0;border-radius:0;appearance:none;-webkit-appearance:none;cursor:pointer;max-width:260px;background-image:linear-gradient(45deg,transparent 50%,var(--ink) 50%),linear-gradient(135deg,var(--ink) 50%,transparent 50%);background-position:calc(100% - 9px) 55%,calc(100% - 4px) 55%;background-size:5px 5px;background-repeat:no-repeat;color:var(--ink)}
.cont{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin:8px 0 4px}
.cont b{color:var(--terra)}

/* listas editoriais (acervo, artista, editais, fim de semana) */
ul.lista{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr));gap:0 var(--gut)}
ul.lista li{border-top:2px solid var(--ink);padding:16px 0 20px;position:relative}
ul.lista li .t{font-weight:800;font-size:clamp(19px,1.7vw,26px);line-height:1;letter-spacing:-.03em;text-transform:uppercase;display:block;text-wrap:pretty}
ul.lista li a.t:hover{color:var(--terra)}
ul.lista li .t + .tag,ul.lista li .tag{margin-left:0}
ul.lista li .l2{font-weight:500;letter-spacing:-.015em;font-size:17px;margin-top:6px;line-height:1.15;color:var(--ink)}
ul.lista li .l3{color:var(--mute);font-size:13px;margin-top:5px;letter-spacing:.02em;line-height:1.4}
ul.lista li .qdt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:800;margin-bottom:7px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
ul.lista li .qdt .terra{color:var(--terra)}
.grid2{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:0 var(--gut)}
.grid2 a{display:flex;justify-content:space-between;align-items:baseline;gap:10px;border-top:1.5px solid rgba(10,10,10,.3);padding:11px 0;font-weight:700;letter-spacing:-.01em;font-size:17px}
.grid2 a small{color:var(--mute);font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;white-space:nowrap}
.grid2 a:hover{color:var(--terra)}

/* imagem recortada na borda real (ver RC_JS): sem moldura branca */
.rc{position:relative;overflow:hidden;aspect-ratio:var(--ar,.8);opacity:0;background:transparent}
.rc.ok{opacity:1;transition:opacity .35s}
.rc img{position:absolute;display:block;max-width:none;width:100%;left:0;top:0;height:auto}
.th{height:112px;flex:none}

/* ---------- rodapé ---------- */
footer{margin-top:clamp(50px,7vw,100px);border-top:2px solid var(--ink);padding-top:22px;color:var(--mute);font-size:13px;line-height:1.7}
footer a{border-bottom:1.5px solid var(--terra);color:var(--ink)}
footer a:hover{color:var(--terra)}
footer nav{display:flex;gap:10px 24px;flex-wrap:wrap;margin-bottom:12px;font-weight:700;font-size:14px}
footer nav a{border:0}
footer a.disc{border:0;color:inherit}
.fontes{margin:0 0 14px;font-size:12px;line-height:1.8}
.fontes b{color:var(--ink);letter-spacing:.04em}

/* ---------- página de mostra ---------- */
.expo{display:block}
.expo h1{font-size:clamp(30px,4.6vw,76px);line-height:.92}
.expo.com{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.85fr);gap:clamp(24px,4vw,72px);align-items:start}
.quando{border-top:2px solid var(--ink);padding-top:14px;margin:6px 0 18px;display:flex;flex-direction:column;gap:8px}
.dt{font-weight:800;font-size:clamp(30px,3.8vw,64px);line-height:.92;letter-spacing:-.045em;text-transform:uppercase}
.dt i{font-style:normal;color:var(--terra);margin:0 .08em}
.sit{font-size:13px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--terra)}
.ex-fig{margin:0;position:sticky;top:78px}
.ex-fig .rc{width:min(100%,calc(78vh*var(--ar,.8)))}
.ex-fig figcaption{font-size:11px;color:var(--mute);margin-top:8px}
@media(max-width:860px){.expo.com{grid-template-columns:1fr}.ex-fig{position:static;order:-1}}

/* ---------- listas com miniatura, índices e editais ---------- */
ul.lista li .thl{flex:none;display:block}
ul.lista li .thl .rc{height:112px}
section.let h2{margin-top:clamp(26px,4vw,48px)}
.bloco{margin-top:clamp(10px,2vw,24px)}
ul.ed{grid-template-columns:1fr}
@media(min-width:1100px){ul.ed.radar{grid-template-columns:repeat(2,minmax(0,1fr))}}
ul.ed li{display:flex;gap:clamp(16px,3vw,48px);align-items:flex-start;justify-content:space-between}
.prz{flex:none;width:clamp(96px,11vw,150px);text-align:right}
.prz b{display:block;font-weight:800;font-size:clamp(26px,3.2vw,52px);line-height:.9;letter-spacing:-.05em;text-transform:uppercase}
.prz span{display:block;margin-top:6px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);font-weight:700}
.prz.soon b{color:var(--terra)}.prz.off b{color:var(--mute)}
ul.ed li.off{opacity:.55}
@media(max-width:700px){ul.ed li{flex-direction:column-reverse;gap:8px}.prz{text-align:left;width:auto;display:flex;gap:10px;align-items:baseline}.prz b{font-size:34px}}

/* ---------- compatibilidade: fim de semana e monta seu sábado ---------- */
#mapa{border:2px solid var(--ink)!important;border-radius:0!important;background:var(--paper)!important}
ul.lista li{display:flex;gap:16px;align-items:flex-start}
ul.lista li > .tx,ul.lista li > div:not(.th):not(.rc){flex:1;min-width:0}
ul.lista .th{width:auto;height:112px;border-radius:0;background:transparent}
ul.lista .th:not(.rc) img{height:100%;width:auto;object-fit:contain}
.qd{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--terra);font-weight:800;margin-bottom:5px}
li.fecha .qd{color:var(--ink)}
ul.mini{list-style:none}
ul.mini li{display:block;padding:9px 0;border-top:1.5px solid rgba(10,10,10,.2)}
ul.mini a{font-weight:700}ul.mini a:hover{color:var(--terra)}
ul.mini span{color:var(--mute);font-size:13px}
h3.zona{font-size:12px;color:var(--terra);letter-spacing:.14em;text-transform:uppercase;margin:26px 0 4px;font-weight:800}
.leaflet-popup-content-wrapper,.leaflet-popup-tip{background:var(--paper)!important;color:var(--ink)!important;border-radius:0!important}
.leaflet-popup-content a{color:var(--terra)!important}

@media(max-width:700px){
  .topo{padding:0 14px;gap:10px;min-height:52px}
  .topo nav a{padding:18px 0}
  .box dl{grid-template-columns:1fr;gap:2px 0}.box dt{margin-top:10px}
  ul.lista{grid-template-columns:minmax(0,1fr)}ul.lista li .tx{min-width:0;flex:1}ul.lista li .thl,ul.lista li .th{max-width:40vw}ul.lista li .t{overflow-wrap:anywhere}
}

/* logo pequeno vivo (logo.js): camadas com a obra dentro das letras */
.vivo{position:relative;display:inline-block;line-height:1;font-weight:900;letter-spacing:-.05em}
.vivo i{font-style:normal;display:block;padding:.06em .08em .06em 0}
.vivo i+i{position:absolute;inset:0;opacity:0;transition:opacity .7s;background-size:100% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}
.vivo.ok i:first-child{opacity:0}

/* ---------- respiro no lugar de traço ---------- */
.topo{border-bottom:0;min-height:64px}.topo .logo.vivo{font-size:clamp(20px,2.1vw,29px);padding:0}
.topo nav a[aria-current]{opacity:.45}.topo nav a[aria-current]::after{display:none}
.topo nav a.cta:hover,.btn.cheio:hover{background:var(--paper);color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
h2{border-bottom:0;padding-bottom:0}
ul.lista{gap:clamp(26px,3vw,46px) var(--gut)}
ul.lista li{border-top:0;padding:0}
.box,.quando{border-top:0;padding-top:0}
.tag{border:0;padding:0;color:var(--mute)!important}
.tag.cheio{background:none}
ul.lista li .thl{max-width:42%;overflow:hidden}
footer{border-top:0;padding-top:0;display:block}
footer nav{gap:4px 28px;font-size:clamp(19px,1.8vw,27px);font-weight:800;letter-spacing:-.03em;text-transform:uppercase;line-height:1.15;margin-bottom:16px}
footer .ig,footer .ig svg{display:block}footer .ig{align-self:center}
.end{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}.end:hover{opacity:.55}
.btn.ico{padding:0 13px;display:inline-flex;align-items:center;font-size:18px}
footer a{border:0}footer .peq{display:flex;flex-wrap:wrap;gap:4px 26px}footer .peq a{color:inherit}
@media(max-width:700px){.topo .logo.vivo{font-size:19px}}

/* ---------- régua de título e conteúdo (página do robô) ---------- */
:root{--col:minmax(0,3.4fr) minmax(0,8.6fr)}
.cs-l{display:grid;grid-template-columns:var(--col);gap:0 clamp(24px,3.4vw,56px);align-items:start}
.cs-l+.cs-l{margin-top:clamp(56px,7vw,112px)}
.cs-l h2{font-size:clamp(24px,2.3vw,36px);letter-spacing:-.045em;line-height:.95;margin:0;display:block}
@media(max-width:800px){.cs-l{display:block}.cs-l h2{margin-bottom:20px}}

/* ---------- página da casa: cor cheia, uma cena por mostra (casa.js) ---------- */
.cz-b,.cz-b .topo,.cz-b .topo nav a.cta{transition:background-color .7s cubic-bezier(.2,.7,.2,1),color .7s cubic-bezier(.2,.7,.2,1)}
.wrap:has(.cz){padding-top:0;overflow-x:clip}.cz{display:flow-root}
/* o nome da casa encolhe com a rolagem e toma o lugar do logo (casa.js); com o mouse ou o toque em cima, volta Vernissages SP */
.cz-nm{position:fixed;left:0;top:0;z-index:61;transform-origin:0 0;pointer-events:none;color:var(--ink);font-weight:800;line-height:.8;letter-spacing:-.065em;text-transform:uppercase;will-change:transform}
.cz-nm>i{display:block;font-style:normal;transition:transform .45s cubic-bezier(.2,.8,.2,1)}.cz-vs .cz-nm>i{transform:translateY(calc(-1*var(--sai)))}
.cz-nm.nc,.cz h1.nc{text-transform:none}.cz-lg{position:fixed;left:0;top:0;z-index:62;overflow:hidden;display:flex;align-items:center;visibility:hidden;color:var(--ink)}.cz-fx .cz-lg{visibility:visible}
.cz-lg i{font-style:normal;font-weight:800;font-size:clamp(20px,2.4vw,30px);letter-spacing:-.045em;line-height:1;text-transform:uppercase;white-space:nowrap;transform:translateY(64px);transition:transform .45s cubic-bezier(.2,.8,.2,1)}.cz-vs .cz-lg i{transform:none}
@media(prefers-reduced-motion:reduce){.cz-nm>i,.cz-lg i{transition:none}}
/* portfólio do artista */
.pf-z{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.pf-z img{display:block;width:100%;height:auto}.pf figure{margin:0;min-width:0}
.pf figcaption{margin-top:12px;font-size:15px;line-height:1.4}.pf figcaption b{display:block;font-weight:700;font-size:clamp(18px,1.4vw,23px);line-height:1.1;letter-spacing:-.035em;margin-bottom:4px;text-wrap:balance}.pf figcaption span{color:var(--mute)}.pf figcaption span+span::before{content:", "}
.pf-s{margin-top:clamp(80px,9vw,150px)}.pf-s h2,.pf-v h2{display:block;margin:0 0 clamp(18px,1.8vw,30px);font-weight:500;text-transform:none;font-size:clamp(26px,2.6vw,42px);line-height:1.1;letter-spacing:-.025em}
.pf-r{display:flex;gap:clamp(14px,1.6vw,28px);align-items:flex-start}.pf-r+.pf-r{margin-top:clamp(40px,4.4vw,76px)}.pf-r figure{flex:var(--ar) 1 0}.pf-r figure:only-child{flex:none;width:min(100%,calc(86vh*var(--ar)))}
.pf-v{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:0 clamp(20px,2.4vw,40px);margin-top:clamp(80px,9vw,150px);font-size:clamp(17px,1.35vw,22px);line-height:1.35}.pf-v p{margin:0;max-width:34em}.pf-v dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:14px 20px;margin:0}.pf-v dt{color:var(--mute)}.pf-v dd{margin:0;text-wrap:pretty}
.pf-p{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:14px 40px;margin-top:clamp(80px,9vw,150px)}.pf-p h2{display:block;margin:0;font-weight:700;text-transform:none;font-size:clamp(28px,3vw,54px);line-height:1;letter-spacing:-.05em}.pf-p p a{background:var(--ink);color:var(--paper);padding:15px 22px;font-weight:700;font-size:18px}.pf-p p{display:flex;flex-wrap:wrap;gap:6px 28px;margin:0;font-size:clamp(17px,1.35vw,22px);font-weight:500}
.pf-d{box-sizing:border-box;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:clamp(14px,2vw,30px);border:0;background:#fff;color:#0A0A0A;cursor:zoom-out}.pf-d[open]{display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr) auto;gap:14px 24px}.pf-d img{grid-column:1/-1;width:100%;height:100%;object-fit:contain}.pf-d p{margin:0;font-size:15px;line-height:1.4;align-self:center}.pf-d p b{margin-right:.6em}.pf-d p span+span::before{content:", "}.pf-d button{width:44px;height:44px;border:0;background:none;color:inherit;font:500 24px/1 Switzer,sans-serif;cursor:pointer}.pf-d div{white-space:nowrap}.pf-d button:last-child{font-size:34px}
/* artista: a mesma casca da casa, sempre em branco */
.az .cz-s{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.az .cz-s h2{display:block;margin:0 0 8px;font-weight:500;text-transform:none;font-size:15px;line-height:1.2;letter-spacing:-.01em;color:var(--mute)}.az .cz-s .on p{margin:0 0 10px}.az .cz-s .on b{display:block}.az .cz-s .on span{display:block}.az .cz-s .on a,.az .cz-s dd a{text-decoration:none}.az .cz-s .end{font-weight:500}.az .cz-s .on span{font-weight:500}
.az .cz-s dl{grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px clamp(20px,2.4vw,40px)}.az .cz-s dt{font-weight:500;font-size:15px;line-height:1.2;letter-spacing:-.01em;color:var(--mute);margin-bottom:8px}.az .cz-s dl .i{margin:0;align-items:center;flex-wrap:wrap}
.az .cz-s:empty{display:none}.az-t{margin-top:clamp(90px,14vh,170px)}.az h1:not(:has(~.cz-c))~.az-t{margin-top:clamp(40px,5vw,84px)}.az-t .q{margin-top:.8em}.az-t .cz-n{margin-top:0}.az .cz-n .x{max-width:36em;margin:.8em 0 0;font-size:clamp(16px,1.15vw,18px);line-height:1.42}
@media(max-width:800px){.az .cz-s{grid-template-columns:minmax(0,1fr);gap:20px}.az .cz-s dl{grid-template-columns:1fr 1fr}}
/* quem é: frase grande e, embaixo, três colunas */
.az-q{margin:clamp(110px,15vh,190px) 0}.az-q .ab{margin:0;max-width:19em;font-weight:700;font-size:clamp(32px,4.7vw,90px);line-height:.98;letter-spacing:-.058em;text-wrap:balance}
/* a história do artista: foto parada que troca com o texto, na mesma linha do olho */
.az-g .az-b p+p{margin-top:.85em}.az-r{margin-top:clamp(20px,2.4vw,40px)}.az-r .ab{margin:0;font-weight:700;font-size:clamp(28px,2.3vw,44px);line-height:1.02;letter-spacing:-.05em;text-wrap:pretty}.az-r h2{display:block;margin:0;font-weight:700;text-transform:none;font-size:min(34px,calc(150vw/var(--l)));line-height:.96;letter-spacing:-.055em;text-wrap:balance}.az-r .q{display:block;margin-top:.5em;font-weight:500;font-size:clamp(17px,1.3vw,22px);letter-spacing:-.02em}.az-r .tx p:not(.ab):not(.na){margin:.9em 0 0;font-size:clamp(18px,1.35vw,24px);line-height:1.32;letter-spacing:-.015em;text-wrap:pretty}.az-r small,.az-r .na{display:block;margin:1.6em 0 0;font-size:14px;line-height:1.4}.az-r .tx a{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.az-r .ps>img{display:block;width:calc(100% + 2*var(--gut));max-width:none;height:auto;margin:0 calc(-1*var(--gut)) 20px}.az-r .ps+.ps{margin-top:76px}
/* parede: todas as obras na mesma altura, uma do lado da outra; a página rola e a parede anda. O texto é a legenda da obra e anda junto com ela */
@media(min-width:801px){.az-r .jan{margin:0 calc(-1*var(--gut));height:100vh;overflow-x:auto;overflow-y:hidden}.az-r.anda .jan{position:sticky;top:0;overflow:hidden;overflow:clip}.az-r .pas{--h:min(100vh - 116px,(100vw - 2*var(--gut))/var(--mx));display:flex;align-items:center;gap:clamp(72px,8vw,150px);box-sizing:border-box;width:max-content;height:100%;padding:84px var(--gut) 32px}.az-r.anda .pas{will-change:transform}.az-r .ps,.az-r .ps+.ps{flex:none;display:flex;gap:clamp(20px,1.7vw,32px);height:calc(var(--h));margin:0}.az-r .ps>img{flex:none;width:auto;height:100%;margin:0}.az-r .tx{flex:none;align-self:flex-end;width:clamp(270px,23vw,420px)}.az-r h2{font-size:min(clamp(32px,2.8vw,54px),calc(38vw/var(--l)))}}

.az-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:24px clamp(24px,3.2vw,60px);margin-top:clamp(80px,9vw,150px)}.az-g .sc{margin:0}.az-g .az-b{margin-top:0}@media(max-width:800px){.az-g{grid-template-columns:minmax(0,1fr)}}
.az-p{padding-top:1px}.az-d{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px clamp(24px,3.2vw,60px);margin:clamp(40px,4.4vw,76px) 0 0}.az-d dt{font-size:16px;font-weight:500}.az-d dd{margin:6px 0 0;font-weight:700;font-size:clamp(19px,1.6vw,27px);line-height:1.12;letter-spacing:-.035em;text-wrap:balance}
.az-v,.az-c{margin-top:clamp(90px,11vw,180px)}
.az-v ol{list-style:none;margin:0;padding:0;display:grid;gap:clamp(16px,1.7vw,30px)}.az-v li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,7fr) minmax(0,4fr);gap:0 clamp(24px,3.2vw,60px);align-items:baseline;font-size:clamp(17px,1.25vw,20px);line-height:1.25}.az-v li span{font-weight:500}.az-v li b{font-size:clamp(23px,2.9vw,56px);line-height:.98;letter-spacing:-.055em;text-wrap:balance}.az-v li i{font-style:normal}.az-v li a{text-decoration:none}.az-v li a:hover{opacity:.6}
.az-c p{display:flex;flex-wrap:wrap;gap:8px clamp(28px,3.4vw,64px);margin:0;font-weight:700;font-size:clamp(23px,2.9vw,56px);line-height:1;letter-spacing:-.055em}.az-f{margin:14px 0 0;font-size:15px}.az-f a{color:inherit}
@media(max-width:800px){.az-b,.az-d{grid-template-columns:minmax(0,1fr)}.az-v li{grid-template-columns:3.2em minmax(0,1fr);gap:0 10px}.az-v li i{grid-column:2;margin-top:4px}.az-c p{display:grid;gap:12px}}
/* para artistas */
.pa h1.pa-t{font-size:calc((100vw - 2*var(--gut))*.1235)}.pa-g{margin:clamp(54px,6vw,110px) calc(-1*var(--gut)) 0}.pa-w{display:flex;gap:clamp(20px,2.6vw,46px);overflow-x:auto;padding:0 var(--gut);scrollbar-width:none;cursor:grab}.pa-w::-webkit-scrollbar{display:none}.pa-w a{flex:none;text-decoration:none;-webkit-user-drag:none;user-select:none}.pa-w img{display:block;height:min(58vh,600px);width:auto;aspect-ratio:var(--ar);max-width:none}.pa-w b{display:block;margin-top:16px;font-weight:700;font-size:clamp(22px,2vw,34px);line-height:1.05;letter-spacing:-.045em}.pa-w span{display:inline-block;margin-top:6px;font-size:16px;font-weight:500;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}.pa-w a:hover span{text-decoration-thickness:2px}
.pa-x{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:clamp(20px,2.2vw,36px) clamp(20px,2.4vw,40px);margin-top:clamp(90px,11vw,190px)}.pa-x h2{grid-column:1/-1;display:block;margin:0 0 0 -.04em;font-weight:700;text-transform:none;font-size:clamp(38px,7vw,134px);line-height:.92;letter-spacing:-.06em}.pa-x p{grid-column:2;margin:0;max-width:30em;font-size:clamp(19px,1.6vw,27px);line-height:1.32;letter-spacing:-.02em;text-wrap:pretty}
.pg h1.pa-t{font-size:calc((100vw - 2*var(--gut))*.1415)}html[lang^=en] .pa h1.pa-t{font-size:calc((100vw - 2*var(--gut))*.131)}html[lang^=es] .pa h1.pa-t{font-size:calc((100vw - 2*var(--gut))*.1)}html[lang^=en] .pg h1.pa-t{font-size:calc((100vw - 2*var(--gut))*.1185)}html[lang^=es] .pg h1.pa-t{font-size:calc((100vw - 2*var(--gut))*.1645)}.pg-q{margin-top:clamp(90px,11vw,190px)}.pg-q>div{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:14px clamp(20px,2.4vw,40px);align-items:end}.pg-q>div+div{margin-top:clamp(44px,5vw,88px)}.pg-q h3{display:block;margin:0 0 0 -.04em;font-weight:700;text-transform:none;font-size:clamp(30px,4.95vw,100px);line-height:.96;letter-spacing:-.06em}.pg-q p{margin:0 0 .35em;font-size:clamp(18px,1.4vw,23px);line-height:1.38;letter-spacing:-.015em;text-wrap:pretty}.pg .pg-q>h2,.pg .pg-o>h2{margin:0 0 clamp(36px,4vw,70px);font-weight:500;text-transform:none;font-size:clamp(26px,2.7vw,46px);line-height:1;letter-spacing:-.04em}.pg-o{margin-top:clamp(110px,13vw,230px)}.pg-o>div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px clamp(20px,2.4vw,40px);align-items:start}.pg-o>div+div{margin-top:clamp(64px,7.5vw,130px)}.pg-o h3{display:block;margin:0 0 0 -.03em;font-weight:700;text-transform:none;font-size:clamp(36px,4.4vw,84px);line-height:.96;letter-spacing:-.055em;text-wrap:balance}.pg-o p,.pg-o li{margin:0;max-width:34em;font-size:clamp(17px,1.25vw,21px);line-height:1.45;letter-spacing:-.012em;text-wrap:pretty}.pg-o p.g{margin:.1em 0 .75em;font-size:clamp(23px,2vw,36px);line-height:1.14;font-weight:700;letter-spacing:-.04em}.pg-o ul{list-style:none;margin:0 0 1.3em;padding:0}.pg-o li{font-weight:500;font-size:clamp(20px,1.6vw,27px);line-height:1.42;letter-spacing:-.025em}.pg-n{margin:clamp(24px,2.4vw,40px) 0 0;font-size:16px}
.pa-o{grid-column:2;margin:14px 0 0;max-width:40em;font-size:16px;line-height:1.45;color:var(--mute)}
@media(max-width:800px){.pg-o>div{grid-template-columns:minmax(0,1fr)}.pg-q>div{grid-template-columns:minmax(0,1fr)}.pg-q h3{font-size:min(7.6vw,56px);letter-spacing:-.055em}.cz .cz-u,.cz-u.cz-u{grid-template-columns:minmax(0,1fr)}.cz-l{grid-template-columns:1fr 1fr}.pa-w img{height:44vh}.pa-x p{grid-column:1/-1}.pa-o{grid-column:1}}

.pa h1{white-space:nowrap;word-spacing:.09em;font-size:13.3vw;line-height:.93;letter-spacing:-.065em;margin:0 0 0 -.05em}
.pa-i{display:grid;grid-template-columns:minmax(0,8fr) minmax(0,4fr);gap:26px clamp(24px,4vw,72px);align-items:end;margin-top:clamp(30px,3.4vw,58px)}.pa-i .pa-a{margin:0;justify-content:flex-end}.pa-v{margin-top:clamp(60px,7vw,120px)}.pa-v h2{display:block;margin:0 0 clamp(18px,1.8vw,30px);font-weight:500;text-transform:none;font-size:clamp(26px,2.6vw,42px);line-height:1.1;letter-spacing:-.025em}.pa-v .cz-r .rc{height:clamp(250px,46vh,470px)}.pa .ab{margin:0;font-weight:700;font-size:clamp(24px,2.6vw,46px);line-height:1.05;letter-spacing:-.045em;text-wrap:pretty}
.pa-a{display:flex;flex-wrap:wrap;align-items:center;gap:14px 26px;margin:clamp(22px,2.4vw,38px) 0 0;font-size:18px;font-weight:500}.pa-a .ok{background:var(--ink);color:var(--paper);padding:15px 22px;font-weight:700}.pa-a a:hover{opacity:.7}
.pa-t,.pa-c{margin-top:clamp(80px,10vw,170px)}.pa table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:clamp(17px,1.35vw,22px);line-height:1.3;letter-spacing:-.015em}.pa th,.pa td{text-align:left;vertical-align:baseline;padding:11px 20px 11px 0;font-weight:500}.pa thead th{font-weight:700;font-size:clamp(28px,4.2vw,76px);line-height:1;letter-spacing:-.055em;padding-bottom:clamp(16px,2vw,34px)}.pa tbody th{color:var(--mute)}.pa td:last-child{font-weight:700}.pa-t>p{margin:clamp(26px,3vw,50px) 0 0;margin-left:33.333%;max-width:32em;font-size:clamp(17px,1.25vw,20px);line-height:1.45;text-wrap:pretty}
.pa-c{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:20px clamp(20px,2.4vw,40px)}.pa-c h2{display:block;margin:0;font-weight:500;text-transform:none;font-size:clamp(26px,2.6vw,42px);line-height:1.1;letter-spacing:-.025em}.pa-c ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px clamp(20px,2.4vw,40px)}.pa-c li,.pa-c dd{margin:0;font-size:clamp(17px,1.25vw,20px);line-height:1.45;text-wrap:pretty}.pa-c li b,.pa-c dt{display:block;margin-bottom:8px;font-weight:700;font-size:clamp(20px,1.7vw,28px);line-height:1.1;letter-spacing:-.04em}.pa-c dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin:0;gap:clamp(30px,3.2vw,56px) clamp(20px,2.4vw,40px)}.pa-c dd a{text-decoration:underline;text-underline-offset:3px}
/* RÉGUA NOVA (a da home do vernissages.com.br): 12 colunas, texto na margem e na coluna 8, título, texto médio e legenda */
:root{--nt:min(5.35vw,9.9svh,112px);--nx:clamp(18px,min(1.67vw,2.9svh),32px);--np:clamp(96px,9.8vw,184px)}.g12{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:20px}.g12>:first-child{grid-column:1/8}.g12>:nth-child(2){grid-column:8/13}
.nv h1,.nv h2,.eh h1{display:block;margin:0;font-weight:800;text-transform:none;font-size:var(--nt);line-height:.98;letter-spacing:-.038em;text-wrap:balance}.nv section{margin-top:var(--np)}.nv-1.nv-1{margin-top:clamp(36px,4.6vw,84px)}.nv-f.nv-f{margin-top:var(--np)}.nv-x p{margin:.1em 0 0;font-size:var(--nx);line-height:1.34;letter-spacing:-.014em;text-wrap:pretty}.nv-k{display:inline-block;margin-top:24px;font-weight:500;font-size:var(--nx);letter-spacing:-.014em;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.22em}.nv-k:hover{text-decoration-thickness:2px}
.nv h3{display:block;margin:0;font-weight:700;text-transform:none;font-size:var(--nx);line-height:1.18;letter-spacing:-.022em;text-wrap:balance}.nv-l,.nv-3,.nv-q,.nv table{margin:clamp(40px,4vw,64px) 0 0}.nv-l>div{border-top:1px solid var(--ink);padding:18px 0 clamp(26px,2.6vw,44px)}.nv-l p,.nv-3 p,.nv-q dd{margin:0;font-size:clamp(16px,1.2vw,20px);line-height:1.42;letter-spacing:-.006em;text-wrap:pretty}
.nv-3{list-style:none;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px 20px}.nv-3 li{border-top:1px solid var(--ink);padding-top:18px}.nv-3 p{margin-top:14px;max-width:24em}.nv-q{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(28px,3vw,48px) 20px}.nv-q>div{grid-column:1/8}.nv-q>div:nth-child(even){grid-column:8/13}.nv-q dt{font-weight:700;font-size:clamp(18px,1.35vw,23px);line-height:1.2;letter-spacing:-.02em}.nv-q dd{margin-top:8px;max-width:34em}.nv dd a{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.nv table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:clamp(16px,1.2vw,20px);line-height:1.35}.nv th,.nv td{text-align:left;vertical-align:baseline;padding:13px 20px 13px 0;font-weight:500;border-top:1px solid var(--ink)}.nv thead>tr>*{border:0;font-weight:700;font-size:var(--nx)}.nv td:last-child{font-weight:700}.nv-t>p{margin:28px 0 0 calc(58.333% + 8px);font-size:16px;line-height:1.42;text-wrap:pretty}.nv table tr>:first-child{width:58.333%}.nv-n{margin:28px 0 0;font-size:16px}
.nv section.pa-g{margin-top:clamp(44px,4.6vw,84px)}.nv .pa-w img{height:min(56vh,560px)}.nv .pa-w b{font-size:16px;line-height:1.3;letter-spacing:0;margin-top:12px}.nv .pa-w span{margin-top:2px}
@media(max-width:800px){:root{--nt:clamp(38px,11.2vw,60px);--nx:19px}.g12{display:block}.g12>:nth-child(2){margin-top:24px}.nv-l .g12>:nth-child(2){margin-top:10px}.nv-3{grid-template-columns:minmax(0,1fr)}.nv-q{display:block}.nv-q>div+div{margin-top:28px}.nv-t>p{margin-left:0}.nv table tr>:first-child{width:44%}.nv .pa-w img{height:46vh}.nv th,.nv td{padding-right:12px}}
@media(max-width:800px){.pf-v,.pa-i,.pa-c,.pa-c ol,.pa-c dl{grid-template-columns:minmax(0,1fr)}.pf-r{display:block}.pf-r figure,.pf-r figure:only-child{width:auto}.pf-r figure+figure{margin-top:36px}.pf-v dl{grid-template-columns:6.4em minmax(0,1fr)}.pa-i .pa-a{justify-content:flex-start}.pa th,.pa td{padding-right:12px;font-size:16px}.pa thead th{font-size:26px}.pa-t>p{margin-left:0}}
/* busca do acervo, igual à de artistas e editais */
.lede+.busca{display:block;width:min(100%,460px);margin:clamp(22px,2.4vw,38px) 0 18px;border:0;background:#F1F1F1;padding:12px 14px;font-size:18px;font-weight:500;line-height:1.2;letter-spacing:-.01em;text-transform:none}.lede+.busca::placeholder{color:#6A6A6A}
/* índice de artistas: letra grande à esquerda, nomes em colunas, quem está em cartaz em preto e os outros apagados */
.at .g{margin-bottom:clamp(26px,3vw,50px)}.at-f{display:flex;justify-content:space-between;align-items:baseline;gap:20px 40px;flex-wrap:wrap}
.at-v{background-size:cover;background-position:50% 50%;-webkit-background-clip:text;background-clip:text;padding:.1em .06em .06em 0;margin:-.1em 0}.at-v.on,.at section h2.on{color:transparent}.at section h2.on{background-size:cover;background-position:50% 50%;-webkit-background-clip:text;background-clip:text}.at-m{display:flex;flex-wrap:wrap;gap:6px 30px}.at-m button{font:700 clamp(20px,1.9vw,30px)/1.1 Switzer,sans-serif;letter-spacing:-.04em;color:#767676;background:none;border:0;padding:8px 0;cursor:pointer}.at-m button[aria-pressed=true]{color:var(--ink)}.at-m span{font-size:.55em;font-weight:500;letter-spacing:0;vertical-align:.62em;margin-left:2px}
.at .busca{width:min(100%,380px);margin:0;border:0;background:#F1F1F1;padding:12px 14px;font-size:18px;line-height:1.2;letter-spacing:-.01em}.at .busca::placeholder{color:#6A6A6A}
.at-z{position:sticky;top:64px;z-index:5;display:flex;justify-content:space-between;margin:clamp(18px,2vw,34px) 0 0;padding:12px 0;background:var(--paper);font-size:16px;font-weight:500}.at-z a{padding:4px 2px}.at-z a:hover{opacity:.45}.at-z .no{opacity:.22;pointer-events:none}
.at section{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,5fr);gap:0 clamp(20px,2.4vw,40px);padding-top:clamp(34px,4.4vw,70px);scroll-margin-top:96px}.at section[hidden],.at li[hidden]{display:none}
.at section h2{position:sticky;top:124px;align-self:start;margin:0;font-weight:800;font-size:clamp(64px,9vw,150px);line-height:.74;letter-spacing:-.06em}
.at ul{list-style:none;margin:0;padding:0;columns:3;column-gap:clamp(20px,2.4vw,40px)}.at li{break-inside:avoid;font-weight:700;font-size:clamp(19px,1.62vw,27px);line-height:1.12;letter-spacing:-.04em;padding:0 0 .34em;color:#767676}.at li.on{color:var(--ink)}.at li a{display:block}.at li a:hover{color:var(--ink);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.at-n{margin:60px 0;font-size:22px}.at-o{position:fixed;left:0;top:0;z-index:40;pointer-events:none;opacity:0;transition:opacity .16s}.at-o.on{opacity:1}.at-o img{display:block;max-width:min(30vw,420px);max-height:46vh;width:auto;height:auto}
@media(max-width:1100px){.at ul{columns:2}}
@media(max-width:700px){.at-z{top:52px;overflow-x:auto;gap:15px;margin-right:calc(-1*var(--gut));padding-right:var(--gut);scrollbar-width:none}.at-z::-webkit-scrollbar{display:none}.at-z a{padding:6px 1px}.at .busca{width:100%}.at section{grid-template-columns:58px minmax(0,1fr);gap:0 10px}.at section h2{font-size:58px;top:112px}.at ul{columns:1}.at li{font-size:22px}}
/* trilho que se arrasta com o mouse (no celular o dedo já rola) */
.cz-r.pega{cursor:grab}.cz-r.pega a{-webkit-user-drag:none}.cz-r.puxa{cursor:grabbing;scroll-snap-type:none;user-select:none}.cz-r.puxa a{pointer-events:none}
.cz h1{font-size:12vw;line-height:.8;letter-spacing:-.065em;margin:clamp(6px,.7vw,12px) 0 0 -.035em;text-wrap:nowrap}
.cz h1 span{display:block;width:max-content;white-space:nowrap}
.cz-s{display:grid;grid-template-columns:5fr 3.4fr 3.6fr;gap:6px clamp(20px,2.4vw,40px);align-items:start;font-weight:700;font-size:clamp(16px,1.25vw,20px);line-height:1.36;letter-spacing:-.02em;margin:clamp(22px,2.4vw,40px) 0 clamp(26px,3vw,52px)}
.cz-s .i{display:inline-flex;gap:12px;margin-left:12px;vertical-align:-.18em;font-size:1.2em}.cz-s .i svg{display:block}.cz-s .i a:hover{opacity:.5}
.cz-s span.p{display:block}.cz-s .so{grid-column:1/-1;font-weight:400;margin-top:6px}.cz-s dl{display:grid;grid-template-columns:max-content 1fr;gap:0 16px}.cz-s dd{margin:0;font-variant-numeric:tabular-nums}
.cz-c{display:grid;grid-template-columns:minmax(0,8fr) minmax(0,4fr);gap:clamp(20px,2.4vw,40px);align-items:end}
.cz-c .tx{position:sticky;bottom:30px}
@media(min-width:801px){.cz-c.v{grid-template-columns:max-content minmax(0,1fr)}.cz-c.v.d{grid-template-columns:minmax(0,1fr) max-content}.cz-c.v .f .rc{width:min(56vw,calc(86vh*var(--ar,.8)))}.cz-c.v h2{font-size:min(clamp(40px,6.4vw,124px),calc(38vw/var(--l,8)/.6))}.cz-c.v .x{max-width:34em}}
.cz-c+.cz-c{margin-top:clamp(90px,14vh,170px)}
.cz-c .f{margin-left:calc(-1*var(--gut));display:block}.cz-c .f .rc{width:min(100%,calc(86vh*var(--ar,1.4)))}
.cz-c.d{grid-template-columns:minmax(0,4fr) minmax(0,8fr)}.cz-c.d .f{order:2;margin:0 calc(-1*var(--gut)) 0 0}.cz-c.d .f .rc{margin-left:auto}
.cz-c h2,.cz-n h2{display:block;font-size:min(clamp(34px,4.6vw,88px),calc(27vw/var(--l,8)/.6));line-height:.86;letter-spacing:-.055em;margin:0;text-wrap:pretty}
.cz em{display:block;font-style:normal;font-weight:500;letter-spacing:-.035em;font-size:clamp(20px,1.8vw,32px);line-height:1.1;margin-top:.5em}
.cz-c .q{display:block;font-weight:700;font-size:clamp(16px,1.25vw,20px);letter-spacing:-.02em;margin-top:1em}
.cz-c .x{font-size:clamp(16px,1.15vw,18px);line-height:1.42;margin-top:.9em;text-wrap:pretty}
.cz-c .c{display:block;font-size:13px;margin-top:14px}
.cz a h2,.cz a b{transition:opacity .15s}.cz a:hover h2,.cz a:hover b{opacity:.55}
.cz-n{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:clamp(34px,4vw,64px) clamp(20px,2.4vw,40px);margin-top:clamp(90px,14vh,170px)}
.cz-n.so{margin-top:clamp(20px,4vw,60px);grid-template-columns:1fr}.cz-n h2{font-size:clamp(30px,3.6vw,64px)}.cz-n.so h2{font-size:clamp(28px,3.1vw,58px)}.cz-n.so+.cz-h,.cz-n.so+section .cz-h{margin-top:9vh}.cz-n .q{display:block;font-weight:700;margin-top:.8em}
/* seções do fim: título na primeira coluna, conteúdo nas outras três */
.cz-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:0 clamp(20px,2.4vw,40px);margin-top:clamp(80px,13vh,150px)}
.cz-g>h2{display:block;font-weight:800;font-size:clamp(26px,2.3vw,42px);line-height:.92;letter-spacing:-.05em;margin:0;max-width:7em;text-wrap:balance}
.cz-n.so+.cz-g{margin-top:9vh}
.cz-r{display:flex;gap:clamp(12px,1.4vw,24px);overflow-x:auto;min-width:0;margin:0 calc(-1*var(--gut)) 0 0;padding:0 var(--gut) 12px 0;scrollbar-width:none;scroll-snap-type:x proximity;scroll-padding:0}
.cz-r::-webkit-scrollbar{display:none}
.cz-r a{flex:none;scroll-snap-align:start;max-width:86vw}.cz-r .rc{height:clamp(230px,42vh,430px);width:auto;max-width:86vw}
.cz-r a:not(:has(.rc)){width:clamp(220px,22vw,360px);align-self:flex-end}
.cz-r b{display:block;font-weight:800;font-size:clamp(18px,1.5vw,25px);line-height:1;letter-spacing:-.035em;margin-top:12px;width:0;min-width:100%;text-wrap:pretty}
.cz-r:not(:has(.rc)){flex-wrap:wrap;row-gap:34px}.cz-r:not(:has(.rc)) a{align-self:flex-start}
.cz-r a:not(:has(.rc)) b{font-size:clamp(24px,2.3vw,38px);line-height:.94;letter-spacing:-.045em}
.cz-r em{font-size:clamp(17px,1.3vw,21px);margin-top:4px;width:0;min-width:100%}.cz-r span{display:block;font-size:14px;margin-top:5px;width:0;min-width:100%}
.cz-a{list-style:none;margin:-.12em 0 0;padding:0;columns:3;column-gap:clamp(20px,2.4vw,40px);font-weight:500;font-size:clamp(20px,1.75vw,30px);line-height:1.26;letter-spacing:-.035em}.cz-a.m{columns:4;font-size:clamp(18px,1.3vw,22px);line-height:1.34}.cz-a a{font-weight:700;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.16em}.cz em a{color:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.16em}.cz em a:hover{opacity:.6}
.cz-a li{break-inside:avoid;text-wrap:balance;padding-left:.7em;text-indent:-.7em;transition:opacity .2s}.cz-a:has(a:hover) li:not(:hover){opacity:.4}
.cz-g>div{min-width:0}.cz-g .dn{display:inline-block;margin-top:.35em;font-weight:700;font-size:.62em;line-height:1.15;letter-spacing:-.03em;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.18em}.cz-r+.cz-a,.cz-r+.cz-l{margin-top:clamp(40px,4.4vw,76px)}
.cz-l{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px clamp(20px,2.4vw,40px)}.cz-l b{display:block;font-weight:700;font-size:clamp(20px,1.75vw,30px);line-height:1.08;letter-spacing:-.04em;text-wrap:pretty}.cz-l span{display:block;margin-top:5px;font-size:16px;line-height:1.35}
.cz-u{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(40px,4vw,72px) clamp(24px,4vw,72px);align-items:start;margin:clamp(50px,7vw,120px) 0 clamp(20px,3vw,50px)}.cz-u.um{grid-template-columns:minmax(0,1fr)}.cz-u .cz-n.so,.cz-u .cz-q{margin:0}.cz-u:not(.um) .cz-q{grid-template-columns:minmax(0,1fr)}.cz-u:not(.um) .cz-q p{font-weight:500;font-size:clamp(20px,1.75vw,30px);line-height:1.22;letter-spacing:-.03em}.cz-u:not(.um) .cz-q dl{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}.cz-u .cz-n .x{max-width:34em;margin:.8em 0 0;font-size:clamp(16px,1.15vw,18px);line-height:1.42}
.cz-s .tl{display:block;width:max-content}.cz-s a:hover{opacity:.55}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.cz-q{display:grid;grid-template-columns:minmax(0,8fr) minmax(0,4fr);gap:clamp(24px,4vw,72px);align-items:start;margin-top:clamp(90px,14vh,170px)}.cz-s+.cz-q{margin-top:clamp(40px,6vw,100px)}
.cz-q p{font-weight:700;font-size:clamp(25px,2.9vw,52px);line-height:1.06;letter-spacing:-.045em;margin:0;text-wrap:pretty}.cz-q .ir{margin-top:.6em;text-decoration:underline;text-underline-offset:.12em;text-decoration-thickness:.06em}
.cz-q dl{margin:.4em 0 0;display:grid;gap:18px}.cz-q dt{font-size:15px;line-height:1.2}.cz-q dd{margin:2px 0 0;font-weight:700;font-size:clamp(19px,1.6vw,27px);line-height:1.12;letter-spacing:-.03em;text-wrap:balance}
.cz-f{display:flex;flex-wrap:wrap;justify-content:space-between;gap:28px 48px;margin-top:clamp(70px,9vw,140px);font-size:17px;line-height:1.45}.cz-f a{font-weight:700;text-decoration:underline;text-underline-offset:4px}
@media(max-width:800px){
  .cz-s{grid-template-columns:1fr;gap:12px}.cz-q{grid-template-columns:1fr}.cz-g{display:block;margin-top:84px}.cz-g>h2{font-size:34px;margin-bottom:20px;max-width:none}.cz-a,.cz-a.m{columns:2;column-gap:18px;font-size:20px;line-height:1.24}
  .cz-c,.cz-c.d{display:flex;flex-direction:column;align-items:stretch;gap:16px}.cz-c .f,.cz-c.d .f{order:0;margin:0 calc(-1*var(--gut))}.cz-c .f .rc{width:100%}
  .cz-c .tx{position:static}
  .cz-c h2{font-size:min(13vw,calc(92vw/var(--l,8)/.62))}.cz-c+.cz-c{margin-top:60px}.cz-r .rc{height:210px}
}

/* ---------- fontes e robô: mesma régua da página da casa ---------- */
.rb h1{font-size:clamp(50px,11vw,190px);line-height:.82;letter-spacing:-.06em;margin-bottom:clamp(22px,2.6vw,42px)}
.rb .ab{font-weight:800;font-size:clamp(22px,2.75vw,52px);line-height:1.06;letter-spacing:-.045em;text-wrap:pretty;margin-bottom:clamp(50px,6.5vw,110px)}
.rb-c{display:grid;grid-template-columns:1fr 1fr;gap:clamp(26px,3vw,44px) clamp(24px,3vw,52px)}
.rb-c h3{font-weight:800;font-size:clamp(20px,1.7vw,26px);letter-spacing:-.035em;line-height:1.05;margin-bottom:8px}
.rb-c p{font-size:17px;line-height:1.45;text-wrap:pretty}
.rb-c a,.rb-id a{text-decoration:underline;text-underline-offset:3px}.rb code{font:inherit;font-weight:700}
.rb-l{list-style:none;columns:3;column-gap:clamp(16px,2vw,32px);font-weight:700;font-size:clamp(16px,1.3vw,20px);line-height:1.3;letter-spacing:-.02em}
.rb-l li{break-inside:avoid;padding:0 0 9px;overflow-wrap:anywhere}.rb-l li:has(a[href*="mudas."]){font-size:.86em;letter-spacing:-.045em}.rb-l a:hover{opacity:.45}
.rb-id{margin-top:clamp(44px,5vw,80px);font-size:14px;color:var(--mute);overflow-wrap:anywhere}
@media(max-width:800px){.rb-c{grid-template-columns:1fr}.rb-l{columns:2}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}

/* ============ hierarquia (23/12/2026) ============
   Uma voz para cada coisa. Casa: Switzer 800 em caixa-alta. Artista: Switzer 500 em caixa normal.
   Mostra: Switzer 700, caixa normal. Seção, serviço, menu e rodapé: Switzer 500, baixo. */
.topo nav a,.topo nav a.cta{font-size:15px;font-weight:500;letter-spacing:-.01em;text-transform:none}
.cz-g>h2,.cs-l h2,h2.sc,.ano>h2,section.let>h2{font-weight:500;text-transform:none;letter-spacing:-.025em;line-height:1.1}
h2.sc,.ano>h2,section.let>h2{font-size:clamp(26px,2.6vw,42px);margin-bottom:clamp(18px,1.8vw,28px)}
.cz-c h2,.cz-n h2{font-weight:700;text-transform:none;letter-spacing:-.05em;line-height:.93}
.mx{padding-top:clamp(10px,1.6vw,26px)}
.mx h1{font-weight:700;text-transform:none;font-size:clamp(44px,7.6vw,136px);line-height:.9;letter-spacing:-.06em;margin:0 0 0 -.04em;text-wrap:balance}.mx h1.l{font-size:clamp(38px,5.3vw,96px);line-height:.93}
.mx-a{font-weight:500;font-size:clamp(25px,2.9vw,52px);line-height:1.04;letter-spacing:-.045em;margin-top:.4em;text-wrap:pretty}.mx-a.m{font-size:clamp(22px,2vw,34px);line-height:1.15;max-width:46em}
.mx a{transition:opacity .15s}.mx a:hover{opacity:.5}
.mx-g{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:clamp(24px,3vw,56px);align-items:start;margin-top:clamp(28px,3.4vw,60px)}.mx-g+.mx-g{margin-top:clamp(70px,11vh,130px)}
.mx figure{margin:0 0 0 calc(-1*var(--gut))}.mx figure .rc{width:min(64vw,calc(74vh*var(--ar,1.3)))}.mx figcaption{font-size:13px;color:var(--mute);margin:10px 0 0 var(--gut);max-width:60vw}
.mx-t{max-width:31em}
.mx-t .q{font-weight:700;font-size:clamp(23px,2vw,36px);line-height:1.04;letter-spacing:-.04em}.mx-t .q small{display:block;font-weight:400;font-size:16px;letter-spacing:0;line-height:1.4;margin-top:8px}
.mx-t .d{margin-top:22px;font-size:clamp(17px,1.25vw,20px);line-height:1.45;text-wrap:pretty}
.mx-g{align-items:stretch}.mx-t{display:flex;flex-direction:column}.mx:not(.so) .mx-t .mx-c{margin-top:auto;padding-top:28px}
/* a casa: preto de ponta a ponta até o fim da página, nome numa linha só */
.mc{margin:clamp(80px,13vh,150px) calc(-1*var(--gut)) 0;padding:clamp(34px,4.4vw,72px) var(--gut) clamp(50px,6vw,90px);background:#0A0A0A;color:#fff;overflow:hidden}
.mc h2{display:block;margin:0 0 0 -.035em;font-weight:800;text-transform:uppercase;font-size:min(clamp(64px,10.5vw,190px),calc((100vw - 2*var(--gut))/(var(--l)*.635)));line-height:.84;letter-spacing:-.065em;white-space:nowrap}
.mc-i{display:flex;justify-content:space-between;align-items:baseline;gap:30px;margin:clamp(18px,1.9vw,32px) 0 clamp(26px,2.8vw,46px);font-size:clamp(17px,1.35vw,22px);line-height:1.35;letter-spacing:-.015em}.mc-i:last-child{margin-bottom:0}
.mc-i p{margin:0;max-width:38em;text-wrap:pretty}.mc-v{flex:none;font-weight:700;text-decoration:underline;text-underline-offset:4px}
.mc h3{display:block;margin:clamp(46px,5.4vw,90px) 0 clamp(18px,1.8vw,28px);font-weight:500;text-transform:none;font-size:clamp(17px,1.35vw,22px);line-height:1.35;letter-spacing:-.015em}.mc .cz-r{padding-bottom:0}.mc .cz-r a:not(:has(.rc)){align-self:flex-start}
.mx-g:has(figcaption) .mx-t{padding-bottom:28px}
/* mostra contada: tudo numa tela. Texto à esquerda, fotos encaixadas à direita até a borda */
.mx.xx{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.22fr);grid-template-rows:auto auto 1fr;column-gap:clamp(24px,3vw,56px);padding-top:0;min-height:calc(100svh - 62px)}main.wrap:has(.mx.xx){padding-top:0}.mx.xx .mx-g{display:contents}
.mx.xx h1{grid-column:1;padding-top:clamp(12px,1.6vw,28px);font-size:clamp(38px,4.1vw,80px);line-height:.92}.mx.xx h1.l{font-size:clamp(32px,3.2vw,62px)}.mx.xx .mx-a{grid-column:1;font-size:clamp(20px,1.7vw,32px);margin-top:.3em}
.mx.xx .mx-t{grid-column:1;grid-row:3;max-width:none;display:flex;flex-direction:column;padding:clamp(18px,1.9vw,34px) 0 26px}.mx.xx .mc{grid-column:1/-1}
.mx.xx small{text-wrap:balance}
.ca{grid-column:2;grid-row:1/4;margin-right:calc(-1*var(--gut));display:flex;flex-direction:column;height:calc(100svh - 64px);min-height:460px;min-width:0}
.ca-t{flex:1;min-height:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.ca-t::-webkit-scrollbar{display:none}.mx .ca-t figure{flex:0 0 100%;margin:0;height:100%;scroll-snap-align:start;scroll-snap-stop:always}.ca-t .pf-z{height:100%}.ca-t .pf-z img{width:100%;height:100%;object-fit:cover}.mx .ca-t figcaption{display:none}
.ca-b{display:flex;align-items:center;gap:6px;height:50px;padding:0 calc(var(--gut) - 10px) 0 0;font-size:14px}.ca-b p{margin:0 auto 0 0;padding:0 14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ca-b span{font-variant-numeric:tabular-nums;color:var(--mute);margin-right:8px}.ca-b button{width:44px;height:44px;border:0;background:none;color:inherit;font:inherit;font-size:22px;cursor:pointer}.ca-b button:hover{opacity:.5}
.mx .mx-x h2{margin:clamp(16px,1.7vw,30px) 0 .5em;font-weight:700;text-transform:none;font-size:clamp(23px,1.95vw,36px);line-height:1.04;letter-spacing:-.04em;text-wrap:balance}.mx-x p{margin:0;font-size:clamp(15.5px,1.08vw,19px);line-height:1.42;text-wrap:pretty}.mx-x p+p{margin-top:.7em}.mx-x p a{font-weight:700}.mx-c .en{margin-top:4px}.mx-c .cr{margin-top:8px;font-size:13px;color:var(--mute)}.mx.xx .mx-c{margin-top:auto;padding-top:20px;font-size:15px}
/* mostra com uma foto: o mesmo quadro do carrossel, sem setas */
.ca.u .pf-z{flex:1;min-height:0;display:flex;align-items:flex-start;width:100%;height:100%}.ca.u img{display:block;width:100%;height:100%;object-fit:cover;margin-left:auto}
.mx.xx .d{font-size:clamp(17px,1.35vw,23px);line-height:1.38;margin-top:clamp(16px,1.7vw,30px)}
@media(min-width:801px){.mx.xx:not(:has(.mx-x)) h1{font-size:min(5.6vw,12svh,112px);line-height:.9;text-wrap:balance}.mx.xx:not(:has(.mx-x)) h1.l{font-size:min(3.9vw,8.4svh,80px)}.mx.xx:not(:has(.mx-x)) .mx-a{font-size:clamp(22px,2.1vw,40px)}}
/* casa com uma mostra: o lugar de um lado, a mostra do outro */
.cz-c.u.u{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:stretch;gap:clamp(24px,4vw,72px)}.cz-c.u .f{margin:0;order:0}.cz-c.u .qd{--h:clamp(360px,62svh,760px);display:block;position:relative;overflow:hidden;height:var(--h)}.cz-c.u .f .qd .rc{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100%,calc(var(--h)*var(--ar,1)))}.cz-c.u .tx{position:static;display:flex;flex-direction:column}.cz-c.u .ab{margin:0;font-weight:700;font-size:clamp(25px,2.75vw,50px);line-height:1.05;letter-spacing:-.045em;text-wrap:pretty}.cz-c.u .ab.l{font-size:clamp(21px,2vw,36px);line-height:1.14;letter-spacing:-.035em}.cz-c.u dl{display:flex;flex-wrap:wrap;gap:16px 40px;margin:28px 0 0}.cz-c.u dt{font-size:15px}.cz-c.u dd{margin:2px 0 0;font-weight:700;font-size:19px;letter-spacing:-.02em}.cz-c.u .em{margin-top:auto;padding-top:48px}.cz-c.u h2{font-size:min(clamp(28px,3vw,56px),calc(38vw/var(--l,8)/.6))}.cz-c.u em{font-size:clamp(18px,1.4vw,25px)}
.cz-s+.cz-q{margin-bottom:clamp(50px,7vw,110px)}
@media(min-width:801px){.cz-s:not(:has(dl)){grid-template-columns:fit-content(64%) minmax(0,1fr)}}
/* etiqueta de parede: de onde é e quando nasceu */
.mx-o{grid-column:1;display:flex;align-items:center;gap:.7em;font-size:16px;line-height:1.4;font-weight:500;margin-top:.55em}.mx-o .i{display:inline-flex;gap:.7em}.mx-o svg{display:block}
/* página da mostra: três letras (título, texto, miúdo) e a coluna fechando com a foto; o tamanho do título vem de CABE_JS */
@media(min-width:801px){.mx.xx:not(:has(.mx-x)){min-height:0}.mx.xx:not(:has(.mx-x)) h1.h1,.mx.xx:not(:has(.mx-x)) h1{overflow-wrap:normal;padding-top:18px;line-height:.92;letter-spacing:-.05em;margin-left:-.045em}
.mx.xx:not(:has(.mx-x)) .mx-a{font-size:var(--nx);line-height:1.2;letter-spacing:-.02em;font-weight:700;margin-top:18px}.mx.xx:not(:has(.mx-x)) .mx-o{margin-top:4px}
.mx.xx:not(:has(.mx-x)) .mx-t{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 24px;align-content:end;padding:28px 0 0}.mx.xx:not(:has(.mx-x)) .mx-t>*{margin:0;padding:0}
.mx.xx:not(:has(.mx-x)) .d{grid-column:1/-1;order:-1;font-size:var(--nx);line-height:1.32;letter-spacing:-.014em}.mx.xx:not(:has(.mx-x)) .q,.mx.xx:not(:has(.mx-x)) .mx-t .n{font-size:19px;line-height:1.25;letter-spacing:-.02em;font-weight:700}
.mx.xx:not(:has(.mx-x)) .q small{font-size:16px;margin-top:2px}.mx.xx:not(:has(.mx-x)) .mx-c{font-size:16px;line-height:1.4}.mx.xx:not(:has(.mx-x)) .pt{grid-column:1/-1}
.mx.xx:not(:has(.mx-x)) .mx-t:not(:has(.d)) .q{grid-column:1/-1;font-size:clamp(30px,3.3vw,64px);line-height:.98;letter-spacing:-.045em}.mx.xx:not(:has(.mx-x)) .mx-t:not(:has(.d)) .q small{margin-top:10px}.mx.xx:not(:has(.mx-x)) .mx-t:not(:has(.d)) .mx-c{grid-column:1/-1}}
.mx.xx .mc{margin-top:0}.mx.xx:has(.mx-x) .mc{margin-top:28px}.mx:not(.xx) .mc{margin-top:clamp(48px,5vw,84px)}
@media(min-width:801px){.mx.xx:not(:has(.mx-x)) .mc{margin-top:28px}
.cz-r.um{margin:0;padding:0;overflow:visible}.cz-r.um a{width:100%;max-width:none;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.22fr);column-gap:clamp(24px,3vw,56px);grid-template-rows:auto auto 1fr}.cz-r.um .rc{grid-column:2;grid-row:1/4;width:100%;max-width:none;height:min(50svh,480px)}.cz-r.um b{grid-column:1;margin:0 0 .3em -.04em;width:auto;min-width:0;font-weight:700;font-size:clamp(36px,4.6vw,84px);line-height:.94;letter-spacing:-.05em;text-wrap:balance}.cz-r.um em{font-size:var(--nx)}.mc-i:last-child .mc-v{margin-left:0}.mc-i:has(p:empty){justify-content:flex-start}.mc-i p:empty{display:none}.cz-r.um em,.cz-r.um span{grid-column:1;width:auto;min-width:0}.cz-r.um span{font-size:16px}}
@media(min-width:801px){.mx.so h1{line-height:.92;letter-spacing:-.055em;overflow-wrap:normal}.mx.so .mx-a{font-size:var(--nx);line-height:1.2;letter-spacing:-.02em;font-weight:700}.mx.so .mx-o{margin-top:4px}.mx.so .mx-g{margin-top:40px}.mx.so .q,.mx.so .mx-t .n{font-size:19px;line-height:1.25;letter-spacing:-.02em;font-weight:700}.mx.so .q small{font-size:16px;margin-top:2px}.mx.so .d{font-size:var(--nx);line-height:1.32;letter-spacing:-.014em}}
.mc .cz-r a:only-child:not(:has(.rc)){width:auto;max-width:none}.mc .cz-r a:only-child:not(:has(.rc)) b{width:auto;font-weight:700;font-size:clamp(34px,4.6vw,84px);line-height:.94;letter-spacing:-.05em}.mc .cz-r a:only-child:not(:has(.rc)) :is(em,span){width:auto;margin-top:10px}
.mc{padding-bottom:clamp(28px,3vw,48px)}
@media(max-width:800px){.mx.xx .mc{margin-top:48px}}
/* ache o seu nome */
input[type=search]::-webkit-search-cancel-button{filter:grayscale(1) brightness(.2)}
.ac{margin-top:26px}.ac label{display:block;font-size:16px;font-weight:700;line-height:1.3}.ac input{width:100%;margin:10px 0 0;border:0;border-bottom:2px solid var(--ink);border-radius:0;background:none;padding:6px 0 8px;font:inherit;font-weight:600;font-size:clamp(24px,2.3vw,40px);line-height:1.15;letter-spacing:-.035em;outline:0;appearance:none}.ac input:focus-visible{border-bottom-width:4px;padding-bottom:6px}.ac input::placeholder{color:#9A9A9A;opacity:1}.ac-r>div{padding:14px 0 16px;border-bottom:1px solid var(--ink)}.ac-r b{display:block;font-size:var(--nx);line-height:1.2;letter-spacing:-.02em}.ac-r span{display:block;font-size:16px;line-height:1.4}.nv-x .ac-r p{display:flex;flex-wrap:wrap;gap:4px 22px;margin:8px 0 0;font-size:16px}.ac-r a{font-weight:600;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
/* nome com letra que desce (g, p, y): a legenda de baixo abre espaço */
.az h1.ds+*{margin-top:clamp(22px,4.6vw,88px)!important}
@media(min-width:801px){.mx.xx:has(.mx-o){grid-template-rows:auto auto auto 1fr}.mx.xx:has(.mx-o) .mx-t{grid-row:4}.mx.xx:has(.mx-o) .ca{grid-row:1/5}}
/* aqui perto em texto: distância, casa e mostra numa linha */
.pt h3{display:block;margin:0 0 10px;font-weight:700;text-transform:none;font-size:16px;line-height:1.3;letter-spacing:-.01em}.pt ul{list-style:none;margin:0;padding:0}.pt a{display:grid;grid-template-columns:4.6em minmax(0,1fr) minmax(0,1.25fr);gap:0 16px;padding:5px 0;font-size:16px;line-height:1.35;letter-spacing:-.005em;text-decoration:none}.pt b{font-weight:500}.pt a span+span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pt a:hover span+span{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}
.mx-t .pt{margin-top:28px}.pt.l{margin-top:clamp(56px,6vw,100px)}.pt.l ul{max-width:60em}.cz-c.cu .em{margin:0;padding:0}.cz-c.cu .pt{margin-top:auto;padding-top:40px}.cz-c.cu h2{font-size:min(clamp(32px,4.1vw,80px),calc(43vw/var(--l,8)/.6))}
@media(max-width:800px){.pt a{grid-template-columns:4.4em minmax(0,1fr)}.pt a span+span{grid-column:2;white-space:normal}}
/* artista: por onde anda, uma mostra por linha */
.az-w{margin-top:clamp(26px,3vw,52px)}.az-w .ab{margin:0 0 clamp(26px,3vw,52px);font-weight:500;font-size:clamp(28px,3.1vw,60px);line-height:1.04;letter-spacing:-.035em;text-wrap:balance}.az-f{display:flex;gap:20px}.az-f+.az-f,.az-l{margin-top:clamp(44px,4.6vw,84px)}.az-f article{flex:var(--ar) 1 0;min-width:0}.az-w .f{display:block;overflow:hidden}.az-w img{display:block;width:100%;height:auto;object-fit:cover}.az-w h2{display:block;margin:0;font-weight:500;text-transform:none;font-size:clamp(23px,1.9vw,36px);line-height:1.08;letter-spacing:-.03em;text-wrap:balance}.az-w h2 a:hover{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.14em}.az-w .t{padding:18px 1.6em 0 0;font-size:clamp(16px,1.15vw,20px);line-height:1.4}.az-w .t p{margin:12px 0 0;max-width:34em;text-wrap:pretty}.az-w .t .o{margin-top:8px}.az-w .o b{font-weight:500}.az-w .o span{display:block;color:var(--mute)}.az-w .t small{display:block;margin-top:12px;font-size:14px;color:var(--mute)}.az-u{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);column-gap:20px;align-items:start}.az-u .t{padding-top:0}.az-u .t+.t{margin-top:44px}.az-l{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:44px 20px}
.az-q:has(+.az-r),.az-q:has(+.pf){margin:clamp(34px,3.6vw,64px) 0 0}.az-q:has(+.az-r) .ab,.az-q:has(+.pf) .ab{font-weight:500;font-size:clamp(28px,3.1vw,60px);line-height:1.04;letter-spacing:-.035em;max-width:24em}.az-q .az-b{margin-top:clamp(18px,1.8vw,32px);max-width:64ch;text-wrap:pretty}.az-q .az-b p{margin:0 0 .75em}.az-q .az-b p:last-child{margin:0}.az-q:has(+.az-w){margin:clamp(40px,5vw,84px) 0 0}.az-q:has(+.az-w) .ab{font-size:clamp(28px,3.4vw,64px);line-height:1.02;letter-spacing:-.05em;max-width:24em}
@media(max-width:800px){.ca.u .pf-z{aspect-ratio:1;height:auto}.cz-c.u.u{display:flex;flex-direction:column}.cz-c.u .f{order:-1}.cz-c.u .qd{--h:min(112vw,440px)}.cz-c.u .em{order:-1;margin:0 0 36px;padding:0}.az-f{display:grid;gap:44px}.az-u,.az-l{grid-template-columns:minmax(0,1fr)}.az-u .t:first-child{padding-top:18px}}
@media(min-width:801px) and (max-height:760px){.mx.xx h1,.mx.xx h1.l{font-size:clamp(28px,2.7vw,44px);padding-top:12px}.mx.xx .mx-a{font-size:19px}.mx.xx .mx-t{padding:10px 0 14px}.mx-t .q{font-size:20px}.mx-t .q small{font-size:14px;margin-top:3px}.mx .mx-x h2{font-size:21px;margin-top:12px}.mx-x p{font-size:14.5px;line-height:1.38}.mx.xx .mx-c{padding-top:10px;font-size:14px}.mx-c dl{margin-top:4px}.mx-t .n{font-size:16px}.mx-c .cr{margin-top:3px;font-size:12px}}
.nf>p{margin:22px 0 0;font-size:clamp(17px,1.35vw,22px)}.nf>p a{font-weight:700;text-decoration:underline;text-underline-offset:4px}.mx .cz-g{display:block}.mx .cz-g>h2{max-width:none;width:auto;white-space:nowrap;margin-bottom:clamp(18px,1.8vw,28px)}.mc .cz-r span{color:rgba(255,255,255,.72)}
/* línguas no topo ficam junto do menu */
.topo nav{margin-left:auto}
/* línguas: três letras discretas; no celular fica só a atual, que abre as outras */
.lg{display:inline-flex;gap:12px;font-size:13px;font-weight:500;letter-spacing:0;flex:none}
.lg a,.nav .lg a{padding:6px 0;opacity:.45;font-size:13px;font-weight:500;color:inherit;text-transform:none;letter-spacing:0}.lg a:hover,.lg a[aria-current]{opacity:1}.lg a::after{display:none!important}
@media(max-width:800px){
  .lg.ab{position:relative;z-index:70}.lg.ab a:not([aria-current]){display:none}.lg.ab a[aria-current]{order:-1}
  .topo:has(.lg.on) nav{display:none}.lg.ab.on{gap:22px;font-size:15px}.lg.ab.on a{display:block;font-size:15px}.lg.ab.on a[aria-current]{order:0}
  .topo nav{gap:11px!important}.topo nav a{font-size:13px}html[lang=es] .topo nav a:nth-child(2){display:none}
}
/* rodapé: tudo numa linha até a margem direita e a marca de ponta a ponta */
footer{margin-top:clamp(90px,14vh,170px);padding-bottom:14px;color:var(--ink);font-size:17px;line-height:1.45;letter-spacing:-.01em}
footer a:hover{opacity:.5;color:inherit}footer p{margin:0}footer .fl,footer .fp{display:flex;justify-content:space-between;align-items:baseline;gap:14px 40px;flex-wrap:wrap}
footer nav{display:flex;flex-wrap:wrap;gap:6px clamp(18px,2.2vw,36px);margin:0;font-size:inherit;font-weight:500;letter-spacing:inherit;text-transform:none;line-height:inherit}
footer .fg{display:block;margin:clamp(40px,5vw,76px) 0 clamp(20px,2vw,30px);font-weight:800;text-transform:uppercase;font-size:11vw;line-height:.8;letter-spacing:-.065em;white-space:nowrap}
footer .fp{font-size:14px;align-items:center}footer .fp div{display:flex;align-items:center;gap:20px}footer .ig{align-self:auto;font-size:21px}
.wrap:has(.mc){padding-bottom:0}.wrap:has(.mc) footer{--ink:#fff;--mute:#fff;margin:0 calc(-1*var(--gut));padding:clamp(50px,7vw,100px) var(--gut) 20px;background:#0A0A0A;color:#fff}body:has(.mc){background:#0A0A0A}body:has(.mc) .topo,body:has(.mc) .wrap{background:#fff}
.mx-c{margin-top:28px;font-size:16px;line-height:1.45}.mx-t .n{font-weight:700;font-size:19px;letter-spacing:-.025em}.mx-t h2+.n,.mx-t a+.n,.ar-t .n{margin-top:12px}
.mx-c .i{display:inline-flex;gap:12px;margin-left:12px;vertical-align:-.18em;font-size:1.2em}.mx-c .i svg{display:block}
.mx-c dl{display:grid;grid-template-columns:max-content 1fr;gap:0 18px;margin-top:10px}.mx-c dd{margin:0;font-variant-numeric:tabular-nums}
.mx.so .mx-g{grid-template-columns:minmax(0,1fr)}.mx.so .mx-t{max-width:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px clamp(20px,2.4vw,40px);align-items:start}.mx.so .mx-t>*{margin:0}
.mx-t h2,.ar-t h2{display:block;margin:0;font-weight:700;text-transform:none;font-size:clamp(30px,3.4vw,62px);line-height:.95;letter-spacing:-.05em;text-wrap:balance}
.ar h1{font-family:var(--serif);font-style:italic;font-weight:400;font-size:clamp(66px,12vw,220px);line-height:.84;letter-spacing:-.04em;margin-left:-.02em}.ar h1.l{font-size:clamp(56px,8.6vw,158px);line-height:.86}
.ar-g{margin-top:clamp(18px,1.8vw,30px);font-size:clamp(17px,1.25vw,20px)}.ar-g a{font-weight:700}
.ar-t{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:36px clamp(20px,2.4vw,40px)}.ar-t h2{font-size:clamp(28px,2.8vw,48px)}
.cz-r em{display:block;font-style:normal;font-weight:500}
ul.lista li .t{font-weight:700;text-transform:none;letter-spacing:-.035em;line-height:1.02}ul.lista li .l3{font-size:14px;margin-top:8px;letter-spacing:0;color:var(--ink)}
.lede{font-size:clamp(17px,1.4vw,22px)}
.mais{display:block;margin:clamp(50px,7vh,90px) 0 0;padding:0 0 4px;border:0;background:none;color:inherit;font:inherit;font-weight:700;font-size:clamp(26px,2.3vw,38px);letter-spacing:-.045em;line-height:1.1;cursor:pointer;border-bottom:2px solid}.mais:hover{opacity:.5}.mais[hidden]{display:none}
/* lista de mostras (acervo e em cartaz): obra inteira em cima, todas apoiadas na mesma linha; sem foto, o título cresce */
ul.lista{grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:clamp(44px,4.6vw,72px) clamp(20px,2.4vw,40px);margin-top:clamp(26px,3vw,46px)}
ul.lista li{display:block}ul.lista li .thl{display:flex;align-items:flex-end;height:230px;max-width:none;overflow:visible;margin-bottom:14px;transition:opacity .2s}ul.lista li .thl:hover{opacity:.7}
ul.lista li .thl .rc{height:auto;max-width:none;width:min(100%,calc(230px*var(--ar,1.3)))}
ul.lista li .t{font-size:clamp(19px,1.45vw,24px)}ul.lista li:not(:has(.thl)) .t{font-size:clamp(28px,2.3vw,38px);line-height:.98;letter-spacing:-.045em}
.busca{font-weight:500;text-transform:none;letter-spacing:-.035em;border-bottom-width:1px}
.chips[hidden]{display:none}
.chips{gap:6px 18px}.chips .rot,.cont{font-size:15px;letter-spacing:0;text-transform:none;font-weight:400}.chips .rot{min-width:74px;margin:0}
.chip{border:0;padding:4px 0;font-size:15px;letter-spacing:-.01em;text-transform:none;font-weight:500}.chip:hover{background:none;opacity:.5}.chip.on{background:none;color:var(--ink);font-weight:700;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px}
select.sel{border:0;font-size:15px;font-weight:500;letter-spacing:-.01em;text-transform:none;padding-top:4px;padding-bottom:4px}
.grid2{gap:2px clamp(20px,2.4vw,40px)}.grid2 a{border:0;padding:3px 0;font-weight:500;font-size:clamp(19px,1.55vw,25px);line-height:1.2;letter-spacing:-.025em}.grid2 a:hover{opacity:.5}
/* artista que já passou pelo site em destaque; o resto da lista recua */
.cz-a:has(a) li:not(:has(a)){color:color-mix(in srgb,var(--ink) 55%,var(--paper))}
.cz-p{margin-top:clamp(90px,14vh,170px)}.cz-p .h{display:flex;justify-content:space-between;align-items:baseline;gap:20px;margin-bottom:clamp(18px,1.8vw,28px)}
.cz-p h2{margin:0;font-weight:500;text-transform:none;font-size:clamp(26px,2.3vw,42px);letter-spacing:-.025em;line-height:1.1}.cz-p .h a{font-weight:700;font-size:17px;text-decoration:underline;text-underline-offset:4px}
.fx{display:flex;align-items:flex-start;margin:0 calc(-1*var(--gut))}.fx a{flex:1.2 1 0;min-width:0;font-size:16px;line-height:1.3;transition:opacity .2s}.fx .rc{width:100%}.fx:has(a:hover) a:not(:hover){opacity:.4}
.fx b,.fx span{display:block;padding:0 16px 0 14px;text-wrap:balance}.fx a:first-child b,.fx a:first-child span{padding-left:var(--gut)}
.fx b{font-weight:700;font-size:clamp(28px,3vw,54px);line-height:1;letter-spacing:-.055em;margin:14px 0 .3em;white-space:nowrap}.fx .n{font-weight:700;letter-spacing:-.02em}
@media(max-width:800px){.fx{overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity}.fx::-webkit-scrollbar{display:none}.fx a{flex:none;width:min-content;scroll-snap-align:start}.fx .rc{height:270px;width:auto;max-width:none}.fx b{font-size:34px}.fx b,.fx span{width:0;min-width:100%}}
@media(max-width:800px){
  .mx h1{font-size:clamp(40px,13vw,64px)}.mx h1.l{font-size:clamp(33px,9.6vw,50px)}.ar h1{font-size:20vw}.ar h1.l{font-size:15.5vw}
  .mc h2{white-space:normal;text-wrap:balance;font-size:clamp(38px,calc((100vw - 2*var(--gut))/(var(--l)*.635)),23vw);line-height:.88}.mx-g:has(figcaption) .mx-t{padding-bottom:0}
  .mx-g,.mx.so .mx-t,.ar-t{grid-template-columns:minmax(0,1fr)}.mx figure{margin:0 calc(-1*var(--gut))}.mx figure .rc{width:100%}.mx figcaption{max-width:none;margin-right:var(--gut)}.mx.xx{display:flex;flex-direction:column;min-height:0}.ca{position:static;height:auto;min-height:0;margin:20px calc(-1*var(--gut)) 0}.ca-t{flex:none;aspect-ratio:1}.ca-b{padding-right:calc(var(--gut) - 12px)}.ca-b p{padding-left:var(--gut)}.mx.xx .mx-t{padding-bottom:0}.mx.xx .mx-c{margin-top:0}
  ul.lista{grid-template-columns:repeat(2,minmax(0,1fr));gap:40px 16px}ul.lista li .thl{height:170px;max-width:none}ul.lista li .thl .rc{width:min(100%,calc(170px*var(--ar,1.3)))}ul.lista li .t{font-size:18px}ul.lista li:not(:has(.thl)) .t{font-size:24px}ul.lista li .l2{font-size:17px}
  .topo nav{gap:16px;margin-left:auto}.topo nav a:first-child,.topo nav a.cta{display:none}.chips .rot{min-width:100%}
  footer .fl{display:block}footer .fl p{margin-bottom:20px}footer nav{display:grid;grid-template-columns:1fr 1fr;gap:4px 20px}footer .fg{margin:44px 0 20px}
}
`;

/* Recorte automático de margem: acha a cor que se repete nos cantos, avança de cada lado até
   encontrar conteúdo e mostra só a janela da obra. Mesma lógica da home. ES5, sem dependências. */
const RC_JS_RECORTE = require('fs').readFileSync(require('path').join(__dirname, 'recorte.js'), 'utf8').replace(/if \(typeof module !== 'undefined'\)[^\n]*\n?/, '');
/* nome da casa de margem a margem: mede a tinta da letra (não a caixa), numa linha só;
   no celular quebra apenas se a letra ficasse menor que 27px */
/* trilhos de obra: arrasta com o mouse, com embalo; arrastar não abre o link */
const TRILHO_JS = `
(function(){
  [].forEach.call(document.querySelectorAll('.cz-r'),function(t){
    var x0=0,s0=0,v=0,ux=0,ut=0,on=0,moveu=0,q=0;
    function ve(){ t.classList.toggle('pega',t.scrollWidth>t.clientWidth+4); }
    ve(); if(window.ResizeObserver){ var o=new ResizeObserver(ve); o.observe(t); [].forEach.call(t.children,function(a){o.observe(a);}); }
    t.addEventListener('dragstart',function(e){ e.preventDefault(); });
    t.addEventListener('pointerdown',function(e){ if(e.pointerType!=='mouse'||e.button||!t.classList.contains('pega'))return; cancelAnimationFrame(q); on=1; moveu=0; x0=ux=e.clientX; ut=e.timeStamp; s0=t.scrollLeft; v=0; });
    addEventListener('pointermove',function(e){ if(!on)return; var d=e.clientX-x0; if(!moveu&&Math.abs(d)<6)return; moveu=1; t.classList.add('puxa'); t.scrollLeft=s0-d; var dt=e.timeStamp-ut; if(dt>0)v=.7*(ux-e.clientX)/dt+.3*v; ux=e.clientX; ut=e.timeStamp; });
    function solta(e){ if(!on)return; on=0; if(!moveu)return; if(e.timeStamp-ut>80)v=0; var u=performance.now();
      (function anda(n){ var dt=Math.min(40,Math.max(0,n-u)); u=n; t.scrollLeft+=v*dt; v*=Math.pow(.995,dt); if(Math.abs(v)>.03)q=requestAnimationFrame(anda); else t.classList.remove('puxa'); })(u);
      setTimeout(function(){moveu=0;},0); }
    addEventListener('pointerup',solta); addEventListener('pointercancel',solta);
    t.addEventListener('click',function(e){ if(moveu){e.preventDefault();e.stopPropagation();} },true);
  });
})();
`;
const NOME_JS = `
(function(){
  var els=[].slice.call(document.querySelectorAll('.cz h1,.mc h2,footer .fg')); if(!els.length)return;
  var c=document.createElement('canvas').getContext('2d');
  function quebras(p,n){ if(n===1)return [[p.join(' ')]]; var r=[]; for(var i=1;i<=p.length-n+1;i++)quebras(p.slice(i),n-1).forEach(function(q){r.push([p.slice(0,i).join(' ')].concat(q));}); return r; }
  var nc=0; function tinta(t){ var m=c.measureText(nc?t:t.toUpperCase()); return {a:m.width/100,e:m.actualBoundingBoxLeft/100,w:(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)/100}; }
  function ajusta(h){
    nc=h.classList.contains('nc'); var alvo=h.querySelector('a')||h, nome=h._nome||(h._nome=h.textContent.trim()), p=nome.split(' '), pai=h.parentNode, st=getComputedStyle(pai);
    var W=pai.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight), top=null;
    c.font='800 100px '+getComputedStyle(h).fontFamily; if('letterSpacing' in c)c.letterSpacing='-6.5px';
    for(var n=1;n<=Math.min(4,p.length)&&!(top&&(innerWidth>=800||top.f>=27));n++){ top=null; quebras(p,n).forEach(function(l){ var f=W/Math.max.apply(null,l.map(function(x){return tinta(x).w;})); if(!top||f>top.f)top={f:f,l:l}; }); }
    h.style.marginLeft='0'; h.style.fontSize=top.f+'px'; h.setAttribute('aria-label',nome); alvo.textContent='';
    top.l.forEach(function(x){ var s=document.createElement('span'); s.style.cssText='display:block;width:max-content;white-space:nowrap;margin-left:'+tinta(x).e+'em'; s.textContent=x; alvo.appendChild(s); s._t=tinta(x); });
    /* a página pode espaçar as letras um pouco diferente da régua: acerta pela largura real */
    if(h.tagName==='H1'){ var mt=c.measureText(nc?top.l[0]:top.l[0].toUpperCase()), H=c.measureText('H'), bl=(80+mt.fontBoundingBoxAscent-mt.fontBoundingBoxDescent)/200; h._cap=[bl-H.actualBoundingBoxAscent/100,bl]; h._top=bl-mt.actualBoundingBoxAscent/100; }
    for(var k=0;k<2;k++){ var f=parseFloat(h.style.fontSize), m=0; [].forEach.call(alvo.children,function(s){ m=Math.max(m,s.getBoundingClientRect().width+(s._t.w-s._t.a)*f); }); if(m)h.style.fontSize=f*W/m+'px'; }
    if(h._cap)h.style.marginTop=Math.max(6,Math.min(12,innerWidth*.007))-h._top*parseFloat(h.style.fontSize)+'px';
  }
  function todos(){ els.forEach(ajusta); }
  todos(); if(document.fonts&&document.fonts.load)document.fonts.load('800 100px Switzer').then(todos,function(){});
  var lw=innerWidth; addEventListener('resize',function(){ if(innerWidth!==lw){lw=innerWidth;todos();} });
})();
`;

const RC_JS = `
/* língua, no celular: tocar na atual abre as outras */

(function(){
${RC_JS_RECORTE}
var A={};
function analisa(u){
  if(A[u])return A[u];
  A[u]=new Promise(function(res){
    var im=new Image();
    im.onload=function(){
      var W=im.naturalWidth,H=im.naturalHeight;if(!W||!H){res(null);return}
      var box=null;
      try{
        var k=Math.min(1,220/Math.max(W,H)),w=Math.max(8,Math.round(W*k)),h=Math.max(8,Math.round(H*k));
        var c=document.createElement('canvas');c.width=w;c.height=h;
        var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);
        var r=caixaFinal(x.getImageData(0,0,w,h).data,w,h);
        if(r){var kx=W/w,ky=H/h;box={x:Math.round(r.x*kx),y:Math.round(r.y*ky),w:Math.round(r.w*kx),h:Math.round(r.h*ky)}}
      }catch(e){}
      res({W:W,H:H,box:box});
    };
    im.onerror=function(){res(null)};
    im.src=u;
  });
  return A[u];
}
function aplica(rc){
  analisa(rc.getAttribute('data-u')).then(function(info){
    var im=rc.querySelector('img');
    if(info&&im){
      var b=info.box||{x:0,y:0,w:info.W,h:info.H};
      rc.style.setProperty('--ar',(b.w/b.h).toFixed(4));
      im.style.width=(info.W/b.w*100)+'%';im.style.left=(-b.x/b.w*100)+'%';im.style.top=(-b.y/b.h*100)+'%';
    }
    rc.classList.add('ok');
  });
}
window.VSPrc=function(root){[].forEach.call((root||document).querySelectorAll('.rc[data-u]:not([data-ok])'),function(rc){rc.setAttribute('data-ok','1');aplica(rc)})};
VSPrc();
})();
`;

/* html de uma miniatura recortada */
const rc = (url, extra) => `<div class="rc${extra ? ' ' + extra : ''}" data-u="${esc(url)}"><img src="${esc(url)}" alt="" loading="lazy" onerror="this.closest('.rc').remove()"></div>`;

/* menu geral, igual ao do vernissages.com.br (menu.css e menu.js); as seções da cidade ficam na home dela */
const BRS = 'https://vernissages.com.br', NAV = [[BRS + '/#cidades', 'Cidades'], [BRS + '/artistas/', 'Artistas'], [BRS + '/editais/', 'Editais']], NAV2 = [[BRS + '/para-galerias/', 'Para galerias'], [BRS + '/para-artistas/', 'Para artistas']];

/* páginas que existem em inglês e espanhol (traduzir.js gera /en/ e /es/) */
const traduzida = rel => rel === '/' || /^\/((m|a|casa)\/.+|arquivo|artistas|editais|para-artistas|para-galerias|robo|exposicoes-em-cartaz)\.html$/.test(rel);
function linguas(rel, topo) {
  const r = traduzida(rel) ? rel : '/';
  return `<span class="lg${topo ? ' ab' : ''}" role="group" aria-label="Língua">` + [['pt', '', 'pt-BR', 'Português'], ['en', '/en', 'en', 'English'], ['es', '/es', 'es', 'Español']].map(([l, p, h, n]) => `<a href="${SITE}${p}${r}" hreflang="${h}" lang="${l}" title="${n}"${l === 'pt' ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('') + '</span>\n';
}
const alternativas = rel => traduzida(rel) ? [['pt', ''], ['en', '/en'], ['es', '/es'], ['x-default', '/en']].map(([l, p]) => `\n<link rel="alternate" hreflang="${l}" href="${SITE}${p}${rel}">`).join('') : '';
function pagina({ titulo, desc, canonical, corpo, jsonld, wide, scripts, ogTipo, noindex, foto }) {
  const rel = String(canonical || '').replace(SITE, '') || '/';
  const ativo = h => new RegExp('^/' + (h.split('/')[3] || '-') + '(\\.html|/)').test(rel) || (/artistas\/$/.test(h) && !/para-/.test(h) && /^\/a\//.test(rel)), item = (l, s) => l.map(([h, t], i) => `<a${s && !i ? ' data-cids' : ''} href="${h}"${ativo(h) ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">${noindex ? '\n<meta name="robots" content="noindex,follow">' : alternativas(rel)}
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="${ogTipo || 'article'}">
<meta property="og:image" content="${foto || SITE + '/img/og/home.jpg'}">${!foto || foto.includes('/img/og/') ? '\n<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : ''}
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" type="image/png" sizes="32x32" href="${SITE}/favicon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="${SITE}/icon-192.png"><link rel="apple-touch-icon" href="${SITE}/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="preload" href="${SITE}/fontes/Switzer-Variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${SITE}/menu.css"><style>${CSS}</style>
<script data-goatcounter="https://vernissages.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
<script defer src="${SITE}/medir.js"></script>
<script defer src="${SITE}/menu.js"></script>
<script defer src="${SITE}/logo.js"></script>
<script defer src="${SITE}/envio.js"></script>
<script defer src="${SITE}/divulgue.js"></script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</scr` + `ipt>` : ''}
</head>
<body>
<header class="topo mg">
<div class="m1"><a class="logo" href="${SITE}/">Vernissages SP</a><nav aria-label="Agenda">${item(NAV, 1)}</nav></div>
<div class="m2"><nav aria-label="Serviços">${item(NAV2)}<a data-act="form" href="${SITE}/#divulgue">Divulgue</a></nav>${linguas(rel, 1).trim()}</div><button type="button" class="mb">Menu</button></header>
<main class="wrap${wide ? ' wide' : ''}">
${corpo}
<footer>
<div class="fl"><p>Exposições em São Paulo, todo dia.</p><nav aria-label="Rodapé"><a href="${SITE}/">Agenda</a><a href="${SITE}/arquivo.html">Acervo</a><a href="https://vernissages.com.br/artistas/">Artistas</a><a href="https://vernissages.com.br/editais/">Editais</a><a data-act="form" href="${SITE}/#divulgue">Divulgue</a></nav></div>
<div class="fg"><a href="${SITE}/" aria-label="Vernissages SP, início">Vernissages SP</a></div>
<div class="fp"><small><span class="fs">Datas conforme divulgação das casas.</span> <span class="fs">Confirme antes de sair.</span> <a href="${SITE}/robo.html">Fontes e robô</a><a class="pp" href="https://vernissages.com.br/privacidade/">Privacidade e termos</a></small><div>${linguas(rel)}<a href="https://instagram.com/vernissagessp" target="_blank" rel="noopener" class="ig" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg></a></div></div>
</footer>
</main>
<script>${NOME_JS}${TRILHO_JS}${RC_JS}</script>
${scripts || ''}
</body>
</html>`;
}

return { CSS, RC_JS, pagina, rc };
};
