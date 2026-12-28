/* retícula de serigrafia nos nomes: o canvas multiplica por cima do branco das letras, o preto do fundo não muda */
(()=>{const n=document.querySelector('.du .nn');if(!n||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const c=document.createElement('canvas'),x=c.getContext('2d'),st=getComputedStyle(n);c.setAttribute('aria-hidden','true');n.append(c);
let W,H,G,fs,R,T=[],alvo=null,id=0,ult=0;
const tinta=(cor,ang,passo,segue)=>{const co=Math.cos(ang),si=Math.sin(ang),d=[],L=Math.hypot(W,H);for(let a=-L;a<L;a+=passo)for(let b=-L;b<L;b+=passo){const px=W/2+a*co-b*si,py=H/2+a*si+b*co;if(px>-passo&&px<W+passo&&py>-passo&&py<H+passo)d.push({x:px,y:py,v:0})}return{cor,d,passo,segue,px:null,py:0,f:0}};
const mede=()=>{const k=Math.min(2,devicePixelRatio||1),b=n.getBoundingClientRect();fs=parseFloat(st.fontSize);G=fs*.12;W=b.width+2*G;H=b.height+2*G;R=fs*1.15;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0);const p=Math.max(4,fs*.062);T=[tinta(st.getPropertyValue('--t1').trim(),.26,p,.2),tinta(st.getPropertyValue('--t2').trim(),1.31,p,.075)]};
const quadro=t=>{const dt=Math.min(3,(t-ult)/16.7||1);ult=t;let vivo=!!alvo;x.globalCompositeOperation='source-over';x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalCompositeOperation='multiply';
for(const q of T){if(alvo){if(q.px===null||q.f<.02){q.px=alvo.x;q.py=alvo.y}const s=1-Math.pow(1-q.segue,dt);q.px+=(alvo.x-q.px)*s;q.py+=(alvo.y-q.py)*s}q.f+=((alvo?1:0)-q.f)*(1-Math.pow(.9,dt));
x.fillStyle=q.cor;x.beginPath();for(const o of q.d){const h=Math.hypot(o.x-q.px,(o.y-q.py)*.6),m=Math.max(0,1.25-h/R)*q.f,g=m>o.v?.3:.035;o.v+=(m-o.v)*(1-Math.pow(1-g,dt));if(o.v>.03){vivo=true;const r=Math.min(1,o.v)*q.passo*.74;x.moveTo(o.x+r,o.y);x.arc(o.x,o.y,r,0,7)}}x.fill()}
id=vivo?requestAnimationFrame(quadro):0;if(!id)x.clearRect(0,0,W,H)};
const liga=()=>{if(!id){ult=performance.now();id=requestAnimationFrame(quadro)}},em=(X,Y)=>{alvo={x:X,y:Y};liga()},solta=()=>{alvo=null};
n.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=n.getBoundingClientRect();em(e.clientX-b.left+G,e.clientY-b.top+G)});n.addEventListener('pointerleave',solta);
n.querySelectorAll('a').forEach(a=>{a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))em(a.offsetLeft+a.offsetWidth/2+G,H/2)});a.addEventListener('blur',solta)});
/* celular: o rodo passa uma vez quando o nome entra na tela */
if(matchMedia('(hover:none)').matches)new IntersectionObserver((v,o)=>{if(!v[0].isIntersecting)return;o.disconnect();const t0=performance.now(),passa=t=>{const k=(t-t0)/1700;if(k>=1)return solta();em(W*(k*1.3-.15),H/2);requestAnimationFrame(passa)};requestAnimationFrame(passa)},{threshold:.9}).observe(n);
document.fonts.ready.then(()=>requestAnimationFrame(mede));addEventListener('resize',()=>requestAnimationFrame(mede))})()
