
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

/* língua, no celular: tocar na atual abre as outras */
(function(){var g=document.querySelector('.lg.ab');if(!g)return;document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.lg.ab a[aria-current]');if(a)e.preventDefault();g.classList.toggle('on',!!a&&innerWidth<=800&&!g.classList.contains('on'))})})();
(function(){
/* recorte.js — acha a caixa da obra numa foto de divulgação (09/11/2026).

   Duas versões lado a lado para comparar (recorte-test): a ANTIGA olha a cor dos cantos e anda até
   achar "diferente do fundo"; falha em parede em degradê (vinheta, luz de galeria) e inclui a sombra
   da obra como se fosse obra. A NOVA olha BORDAS: obra tem contorno e textura (gradiente forte);
   parede em degradê e sombra são suaves (gradiente fraco) e ficam de fora.

   Entrada: d = pixels RGBA (ImageData.data), w, h (imagem reduzida). Saída: {x,y,w,h} na escala da
   entrada, ou null se não achou caixa melhor que a imagem inteira. Código sem dependência de DOM:
   o mesmo texto roda no navegador (index.html) e no teste. */
function caixaAntiga(d, w, h) {
  const at = (i, j) => { const o = (j * w + i) * 4; return [d[o], d[o + 1], d[o + 2]]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const cant = [at(1, 1), at(w - 2, 1), at(1, h - 2), at(w - 2, h - 2)];
  let bg = null, best = 0;
  for (const c1 of cant) { const n = cant.filter(o => dist(o, c1) < 26).length; if (n > best) { best = n; bg = c1; } }
  if (best < 3) return null;
  const fg = (i, j) => dist(at(i, j), bg) > 40;
  const lin = j => { let n = 0; for (let i = 0; i < w; i++) if (fg(i, j)) n++; return n / w; };
  const col = i => { let n = 0; for (let j = 0; j < h; j++) if (fg(i, j)) n++; return n / h; };
  const T = .012;
  const bloco = (n, f, gap) => {
    const runs = []; let cur = null;
    for (let k = 0; k < n; k++) { const v = f(k); if (v >= T) { if (cur && k - cur.b <= gap) { cur.b = k; cur.s += v; } else { cur = { a: k, b: k, s: v }; runs.push(cur); } } }
    if (!runs.length) return [0, n - 1];
    runs.sort((p, q) => q.s - p.s);
    const m = runs[0]; let a = m.a, b2 = m.b;
    for (const r of runs.slice(1)) if (r.s >= .4 * m.s) { a = Math.min(a, r.a); b2 = Math.max(b2, r.b); }
    return [a, b2];
  };
  const [y0, y1] = bloco(h, lin, Math.max(2, Math.round(h * .05)));
  const colR = i => { let n = 0; for (let j = y0; j <= y1; j++) if (fg(i, j)) n++; return n / (y1 - y0 + 1); };
  const [x0, x1] = bloco(w, colR, Math.max(2, Math.round(w * .05)));
  const bw = (x1 - x0 + 1) / w, bh = (y1 - y0 + 1) / h;
  if ((bw < .985 || bh < .985) && bw * bh >= .16 && bw >= .3 && bh >= .25) return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  return null;
}

function caixaDaObra(d, w, h) {
  /* cinza, com um borrão leve para o grão da foto não virar borda */
  const g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
  const b = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += g[(y + dy) * w + x + dx]; b[y * w + x] = s / 9;
  }
  /* gradiente numa janela de 2 px (borda de obra é nítida; sombra e degradê de parede, não) */
  const m = new Float32Array(w * h), vals = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const gx = b[y * w + x + 2] - b[y * w + x - 2], gy = b[(y + 2) * w + x] - b[(y - 2) * w + x];
    const v = Math.abs(gx) + Math.abs(gy); m[y * w + x] = v; vals.push(v);
  }
  vals.sort((p, q) => p - q);
  const p98 = vals[Math.floor(vals.length * .98)] || 0;
  /* varre do limiar mais sensível ao mais duro e fica com o primeiro que isola uma caixa: foto limpa pega
     até a parte lisa da tela (sensível); foto com textura na parede só fecha com limiar duro */
  for (const [k, td] of [[.2, .012], [.3, .012], [.3, .03], [.45, .03], [.65, .03]]) {
    const r = caixaComLimiar(m, w, h, Math.max(k === .2 ? 9 : 14, k * p98), td);
    if (r) return r;
  }
  return null;
}

function caixaComLimiar(m, w, h, T, TD) {
  const em = (x, y) => m[y * w + x] > T;
  /* faixas (linhas/colunas) com borda: tira o ruído exigindo uma fração mínima da largura */
  const lin = y => { let n = 0; for (let x = 2; x < w - 2; x++) if (em(x, y)) n++; return n / w; };
  const bloco = (n, f, gap) => {
    const runs = []; let cur = null;
    for (let k = 2; k < n - 2; k++) { const v = f(k); if (v >= TD) { if (cur && k - cur.b <= gap) { cur.b = k; cur.s += v; } else { cur = { a: k, b: k, s: v }; runs.push(cur); } } }
    if (!runs.length) return null;
    runs.sort((p, q) => q.s - p.s);
    const mm = runs[0]; let a = mm.a, b2 = mm.b;
    for (const r of runs.slice(1)) if (r.s >= .4 * mm.s) { a = Math.min(a, r.a); b2 = Math.max(b2, r.b); }
    return [a, b2];
  };
  const ry = bloco(h, lin, Math.max(3, Math.round(h * .06)));
  if (!ry) return null;
  const col = x => { let n = 0; for (let y = ry[0]; y <= ry[1]; y++) if (em(x, y)) n++; return n / (ry[1] - ry[0] + 1); };
  const rx = bloco(w, col, Math.max(3, Math.round(w * .06)));
  if (!rx) return null;
  const pad = 0;
  const x0 = Math.max(0, rx[0] - pad), x1 = Math.min(w - 1, rx[1] + pad), y0 = Math.max(0, ry[0] - pad), y1 = Math.min(h - 1, ry[1] + pad);
  const bw = (x1 - x0 + 1) / w, bh = (y1 - y0 + 1) / h;
  /* só vale se tira pelo menos 8% da área: caixa quase igual à foto é limiar sensível demais (pega ruído) e o varredor segue para o limiar seguinte */
  if (bw * bh <= .92 && bw * bh >= .12 && bw >= .25 && bh >= .2) return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  return null;
}
/* Parede ou sombra: claro, quase sem cor. Cor de referência = a média dos quatro cantos da FOTO (a parede).
   Linha ou coluna da borda da caixa com 88% ou mais de pixel assim é margem: sai. Até 12% de cada lado,
   para nunca comer obra clara (branco sobre branco) por engano. */
function aperta(d, w, h, b, loose) {
  if (!b) return b;
  const at = (i, j) => { const o = (j * w + i) * 4; return [d[o], d[o + 1], d[o + 2]]; };
  const k = Math.max(2, Math.round(Math.min(w, h) * .03));
  const cs = [at(k, k), at(w - 1 - k, k), at(k, h - 1 - k), at(w - 1 - k, h - 1 - k)];
  const lum = c => .299 * c[0] + .587 * c[1] + .114 * c[2], croma = c => Math.max(...c) - Math.min(...c);
  const L = cs.reduce((s2, c) => s2 + lum(c), 0) / 4;
  if (L < 150) return b;   /* parede escura: não mexe */
  const parede = (i, j) => { const c = at(i, j); return lum(c) >= L * .78 && croma(c) <= 34; };
  let x0 = b.x, y0 = b.y, x1 = b.x + b.w - 1, y1 = b.y + b.h - 1;
  const maxX = Math.floor(b.w * .05), maxY = Math.floor(b.h * .05);
  /* margem de verdade é parede ou sombra E lisa: pouco pixel fora do padrão e quase sem variação ao longo da linha.
     Obra clara (branco sobre branco) tem textura ou contorno na linha e não passa. */
  const lisa = (vals) => { const n2 = vals.length; let m = 0; for (const v of vals) m += v; m /= n2; let q = 0; for (const v of vals) q += (v - m) * (v - m); return Math.sqrt(q / n2) < 12; };
  const ehMargem = (pontos) => { let ok = 0; const ls = []; for (const [i, j] of pontos) { if (parede(i, j)) ok++; ls.push(lum(at(i, j))); } return ok / pontos.length >= .93 && lisa(ls); };
  const linha = (j, a2, z) => { const p = []; for (let i = a2; i <= z; i++) p.push([i, j]); return ehMargem(p); };
  const coluna = (i, a2, z) => { const p = []; for (let j = a2; j <= z; j++) p.push([i, j]); return ehMargem(p); };
  let n;
  n = 0; while (n++ < maxY && y0 < y1 - 3 && linha(y0, x0, x1)) y0++;
  n = 0; while (n++ < maxY && y1 > y0 + 3 && linha(y1, x0, x1)) y1--;
  n = 0; while (n++ < maxX && x0 < x1 - 3 && coluna(x0, y0, y1)) x0++;
  n = 0; while (n++ < maxX && x1 > x0 + 3 && coluna(x1, y0, y1)) x1--;
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/* Mapa de bordas (mesmo cálculo da detecção) e o limiar sensível. */
function mapaBordas(d, w, h) {
  const g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
  const b = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { let s2 = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s2 += g[(y + dy) * w + x + dx]; b[y * w + x] = s2 / 9; }
  const m = new Float32Array(w * h), vals = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const v = Math.abs(b[y * w + x + 2] - b[y * w + x - 2]) + Math.abs(b[(y + 2) * w + x] - b[(y - 2) * w + x]); m[y * w + x] = v; vals.push(v); }
  vals.sort((p, q) => p - q);
  return { m, T: Math.max(9, .2 * (vals[Math.floor(vals.length * .98)] || 0)) };
}
/* A caixa nova pode cortar obra de contraste fraco (branco sobre branco, peças que vão até a borda). Referência =
   a caixa antiga (se achou) ou a foto inteira. Em cada lado, se a faixa entre a caixa e a referência tem BORDA de
   verdade (grade, contorno, objeto), a caixa cresce até a referência; se é parede lisa, fica como está. */
function expande(d, w, h, N, R) {
  const { m, T } = mapaBordas(d, w, h);
  const dens = (x0, y0, x1, y1) => { let n = 0, t = 0; for (let y = Math.max(2, y0); y <= Math.min(h - 3, y1); y++) for (let x = Math.max(2, x0); x <= Math.min(w - 3, x1); x++) { t++; if (m[y * w + x] > T) n++; } return t ? n / t : 0; };
  let x0 = N.x, y0 = N.y, x1 = N.x + N.w - 1, y1 = N.y + N.h - 1;
  const rx0 = R.x, ry0 = R.y, rx1 = R.x + R.w - 1, ry1 = R.y + R.h - 1, LIM = .05;
  if (x0 > rx0 && dens(rx0, y0, x0 - 1, y1) >= LIM) x0 = rx0;
  if (x1 < rx1 && dens(x1 + 1, y0, rx1, y1) >= LIM) x1 = rx1;
  if (y0 > ry0 && dens(x0, ry0, x1, y0 - 1) >= LIM) y0 = ry0;
  if (y1 < ry1 && dens(x0, y1 + 1, x1, ry1) >= LIM) y1 = ry1;
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/* Os cantos da foto parecem fundo (parede)? Foto sangrada (obra até a borda) não pode ser recortada: a
   detecção por borda acharia "miolo" e cortaria obra de verdade (Diáfana, Glauco Rodrigues). */
function cantosParecemParede(d, w, h, tol) {
  const at = (i, j) => { const o = (j * w + i) * 4; return [d[o], d[o + 1], d[o + 2]]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const k = Math.max(2, Math.round(Math.min(w, h) * .04));
  const cant = [at(k, k), at(w - 1 - k, k), at(k, h - 1 - k), at(w - 1 - k, h - 1 - k)];
  /* parede é clara e quase sem cor; céu, vermelho, verde e foto escura sangrada não são */
  const lum = c => .299 * c[0] + .587 * c[1] + .114 * c[2], croma = c => Math.max(...c) - Math.min(...c);
  if (cant.some(c => lum(c) < 150 || croma(c) > 45)) return false;
  /* parede é lisa: o canto de relevo branco, de tecido ou de pintura clara tem textura */
  const kk = Math.max(3, Math.round(Math.min(w, h) * .05)), liso = (cx, cy) => { let m = 0, q = 0, n2 = 0; const v = []; for (let j = cy; j < cy + kk && j < h; j++) for (let i = cx; i < cx + kk && i < w; i++) { const o = (j * w + i) * 4; v.push(.299 * d[o] + .587 * d[o + 1] + .114 * d[o + 2]); } for (const x of v) m += x; m /= v.length; for (const x of v) q += (x - m) * (x - m); return Math.sqrt(q / v.length) < 7; };
  if ([[0, 0], [w - kk, 0], [0, h - kk], [w - kk, h - kk]].filter(([cx, cy]) => liso(cx, cy)).length < 3) return false;
  return Math.max(...cant.map(c1 => cant.filter(o => dist(o, c1) < tol).length)) >= 3;
}

/* Decisão final.
   - sem cara de parede nos cantos: não recorta (obra sangrada);
   - a antiga achou caixa grande (>= 90% da imagem): fica ela (pouca margem; a nova poderia cortar obra);
   - a antiga achou caixa e a nova também: interseção (a antiga erra por excesso com parede em degradê e sombra,
     a nova às vezes erra por excesso em obra branca sobre parede branca);
   - só a nova (parede em degradê, que a antiga não leu): vale a nova, se os cantos parecem parede (tolerância larga). */
function caixaFinal(d, w, h) {
  const b = aperta(d, w, h, caixaFinal0(d, w, h));
  if (!b) return b;
  const m = Math.max(1, Math.round(Math.max(w, h) * .012));
  const x0 = Math.max(0, b.x - m), y0 = Math.max(0, b.y - m), x1 = Math.min(w - 1, b.x + b.w - 1 + m), y1 = Math.min(h - 1, b.y + b.h - 1 + m);
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
function caixaFinal0(d, w, h) {
  const A = caixaAntiga(d, w, h);
  const inteira = { x: 0, y: 0, w, h };
  if (A) {
    if (A.w * A.h >= .9 * w * h) return A;
    const N = caixaDaObra(d, w, h);
    if (!N) return A;
    const x0 = Math.max(A.x, N.x), y0 = Math.max(A.y, N.y), x1 = Math.min(A.x + A.w, N.x + N.w), y1 = Math.min(A.y + A.h, N.y + N.h);
    const I = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    if (I.w > 0 && I.h > 0 && I.w * I.h >= .6 * Math.min(A.w * A.h, N.w * N.h)) return expande(d, w, h, I, A);
    return A;
  }
  if (!cantosParecemParede(d, w, h, 60)) return null;
  const N = caixaDaObra(d, w, h);
  return N ? expande(d, w, h, N, inteira) : null;
}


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
