const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const secs=$$('.s'),cards=$$('.card'),bgm=$('#bgm');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

/* ---------- envelope gate ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2,rootMargin:'0px 0px -6% 0px'});
let opened=false;
$('#gstars').innerHTML=Array.from({length:60},()=>`<i style="left:${Math.random()*100}%;--s:${2+Math.random()*3}px;--t:${7+Math.random()*7}s;--d:${-Math.random()*12}s"></i>`).join('');
for(let n=0;n<16;n++){const s=document.createElement('i');s.className='sp';const an=Math.random()*6.283,r=110+Math.random()*120;s.style.cssText=`--x:${Math.cos(an)*r}px;--y:${Math.sin(an)*r}px;--dl:${1.3+Math.random()*1.1}s`;$('#stage').appendChild(s)}
let entered=false;
function enter(){                                         // fade the envelope screen away and show the ocean
 if(entered)return;entered=true;
 $('#gate').classList.add('gone');document.body.classList.remove('locked');
 setTimeout(()=>{$('#gate').style.display='none'},2700);
 setTimeout(()=>$$('.rv').forEach(e=>io.observe(e)),1300);
 setTimeout(()=>$('#toast').classList.add('show'),2600);
 setTimeout(()=>$('#toast').classList.remove('show'),11000);
}
$('#gate').addEventListener('click',()=>{if(opened)enter()});   // tap the screen while it plays = skip ahead
$('#env').onclick=e=>{
 e.stopPropagation();                                        // the envelope tap itself must not count as 'skip'
 if(opened)return;opened=true;
 $('#gate').classList.add('open');       // the gate then fades out by itself (see enter())
 // timers are set FIRST so nothing below can ever block the site from opening
 setTimeout(enter,3900);                                   // normal: enter after the animation
 setTimeout(()=>{$('#gate').style.display='none';document.body.classList.remove('locked')},7500);   // failsafe: envelope can never stay
 try{if(bgm){bgm.volume=.07;const r=bgm.play();if(r&&r.then)r.then(()=>$('#mus').classList.add('on')).catch(()=>{})}}catch(e){}   // music
};
$('#mus').onclick=()=>{if(bgm.paused){bgm.play();$('#mus').classList.remove('off')}else{bgm.pause();$('#mus').classList.add('off')}};
$('#dive').onclick=()=>secs[1].scrollIntoView({behavior:'smooth'});
$('#env2').onclick=()=>{const r=$('#env2').getBoundingClientRect();
 for(let n=0;n<50;n++){const c=document.createElement('i');c.className='cf';c.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--c:${cols[n%4]};--x:${(Math.random()-.5)*560}px;--y:${-120-Math.random()*320}px;--r:${Math.random()*900}deg`;document.body.appendChild(c);setTimeout(()=>c.remove(),2000)}
 $('#ps').classList.add('in');$('#env2').style.display='none'};

/* ---------- generated decorations ---------- */
const cols=['#ff7a8a','#f6d27a','#ffffff','#7dffb0'],oc=['#ff5d6c','#f6d27a','#7ddfa0','#ffffff'];
$('#lights').innerHTML=$('#lights0').innerHTML=Array.from({length:18},(_,i)=>`<i style="--c:${cols[i%4]};--d:${(i%5)*.3}s;margin-top:${Math.round(Math.sin(i/17*Math.PI*3)*10+14)}px"></i>`).join('');
$('#orbs').innerHTML=Array.from({length:18},()=>{const s=6+Math.random()*16,c=oc[Math.random()*4|0];return `<div class="orb" style="left:${Math.random()*96}%;top:${Math.random()*96}%;width:${s}px;height:${s}px;background:${c};box-shadow:0 0 ${s*2}px ${s/2}px ${c};animation-delay:${-Math.random()*4}s;animation-duration:${3+Math.random()*3}s"></div>`}).join('');
$('#jelly').innerHTML=Array.from({length:9},(_,i)=>{const c=['#ff5d6c','#f6d27a','#7ddfa0','#8ad8ff','#ff9ad5'][i%5];return `<div class="jf" style="left:${i%2?2+Math.random()*10:84+Math.random()*12}%;--w:${22+Math.random()*18}px;--h:${30+Math.random()*170}px;--c:${c};--t:${3+Math.random()*3}s;--d:${-Math.random()*5}s"><i></i><b></b></div>`}).join('');

/* ---------- canvas: bubbles (down below) + snow (christmas depth) ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let W,H,dpr,offs=[];
function rs(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);offs=secs.map(s=>s.offsetTop+s.offsetHeight/2)}
rs();addEventListener('resize',rs);addEventListener('load',rs);
const mk=sn=>({x:Math.random()*W,y:Math.random()*H,r:sn?1+Math.random()*2.2:2+Math.random()*6,v:sn?.4+Math.random()*.8:.3+Math.random()*.8,ph:Math.random()*6.28,sn});
const ps=Array.from({length:150},()=>mk(1));   // snowflakes

/* ---------- depth colour stops (scroll 0 -> 1) ---------- */
const st=[[0,[11,29,58]],[.2,[12,38,66]],[.4,[10,44,50]],[.6,[14,50,38]],[.78,[50,20,30]],[.9,[74,30,32]],[1,[96,62,42]]];
const pxs=$$('[data-px]').map(e=>({e,k:+e.dataset.px,i:secs.indexOf(e.closest('.s'))}));
let sp=scrollY,t=0,snow=0;

function frame(){
 t+=.01;sp+=(scrollY-sp)*.1;                 // smoothed scroll = fluid motion
 const mx=document.documentElement.scrollHeight-H,p=mx>0?cl(sp/mx):0;
 // depth transition: ocean darkens
 let i=1;while(i<st.length-1&&p>st[i][0])i++;const a=st[i-1],b=st[i],k=(p-a[0])/(b[0]-a[0]);
 document.body.style.background=`rgb(${a[1].map((v,j)=>Math.round(v+(b[1][j]-v)*k)).join(',')})`;
 snow=.55+.45*sm(0,.7,p);
 $('#vig').style.opacity=sm(0,.5,p)*(1-snow*.6);
 $('#m').textContent='❄ '+Math.round(p*120)+' cm';
 let z=secs[0];secs.forEach(s=>{if(s.getBoundingClientRect().top<H*.5)z=s});$('#z').textContent=z.dataset.z;
 $('#meter').style.opacity=scrollY>H*.4&&!document.body.classList.contains('locked')?1:0;
 // parallax: layers move slower/faster than the page
 pxs.forEach(o=>{o.e.style.transform=`translateY(${-(offs[o.i]-(sp+H/2))*o.k}px)`});
 // section transitions: previous scene fades as the next appears
 cards.forEach(c=>{const r=c.getBoundingClientRect();c.style.opacity=.08+.92*cl(Math.min(r.bottom,H-r.top)/(H*.4))});
 // extra layers
 rays.style.opacity=(1-sm(.15,.65,p))*.95;sea.style.opacity=1-sm(.4,.55,p);whale.style.setProperty('--sx',sp);
 gd.style.top=`calc(${p*100}% - 5px)`;gauge.style.opacity=document.body.classList.contains('locked')?0:.9;
 cxp+=(mx_-cxp)*.15;cyp+=(my_-cyp)*.15;cur.style.transform=`translate(${cxp}px,${cyp}px)`;
 // particles
 cx.clearRect(0,0,W,H);
 for(const q of ps){
  q.y+=q.sn?q.v:-q.v;q.x+=Math.sin(t*2+q.ph)*.4;
  if(q.sn&&q.y>H+5){q.y=-5;q.x=Math.random()*W}
  if(!q.sn&&q.y<-10){q.y=H+10;q.x=Math.random()*W}
  cx.beginPath();cx.arc(q.x,q.y,q.r,0,6.283);
  if(q.sn){cx.fillStyle=`rgba(255,255,255,${.85*snow})`;cx.fill()}
  else{const al=.4*(1-snow*.7);cx.strokeStyle=`rgba(190,230,255,${al})`;cx.fillStyle=`rgba(190,230,255,${al*.15})`;cx.lineWidth=1;cx.fill();cx.stroke()}
 }
 const pa=.85;for(const q of pl){q.y-=q.v;q.x+=Math.sin(t+q.ph)*.3;if(q.y<-5){q.y=H+5;q.x=Math.random()*W}cx.globalAlpha=pa*(.25+.75*Math.pow(Math.sin(t*3+q.ph),2));cx.fillStyle=q.c;cx.beginPath();cx.arc(q.x,q.y,q.r,0,6.283);cx.fill()}cx.globalAlpha=1;
 requestAnimationFrame(frame)}
/* ---------- extra animation setup ---------- */
$$('h2').forEach(h=>{let k=0;h.innerHTML=h.textContent.split(' ').map(w=>`<span class="w">${[...w].map(c=>`<span class="ch" style="--k:${k++}">${c}</span>`).join('')}</span>`).join(' ')});
$('#stars').innerHTML=Array.from({length:40},()=>`<i style="left:${Math.random()*100}%;top:${Math.random()*50}%;--s:${1+Math.random()*2}px;--d:${Math.random()*3}s"></i>`).join('')+'<b class="shoot" style="--d:2s"></b><b class="shoot" style="--d:5s;left:40%;top:3%"></b>';
$('#hearts').innerHTML=Array.from({length:16},()=>`<i style="left:${Math.random()*100}%;--s:${12+Math.random()*18}px;--t:${7+Math.random()*7}s;--d:${-Math.random()*10}s;--x:${(Math.random()-.5)*120}px">♡</i>`).join('');
$('#sea').innerHTML='<div class="sl" style="top:12%;--t:40s;--d:-8s">🦌🦌🛷</div><div class="sl" style="top:26%;--t:65s;--d:-40s;font-size:min(5vw,30px);opacity:.7">🦌🛷</div>';
const rays=$('#rays'),sea=$('#sea'),whale=$('#whale'),gd=$('#gd'),gauge=$('#gauge'),cur=$('#cur');
let mx_=W/2,my_=H/2,cxp=mx_,cyp=my_,lastB=0;
const pl=Array.from({length:45},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*1.8,v:.1+Math.random()*.25,ph:Math.random()*6.28,c:oc[Math.random()*4|0]}));
function bub(x,y,big){const b=document.createElement('i');b.className='tb';b.style.cssText=`left:${x}px;top:${y}px;--s:${4+Math.random()*(big?14:8)}px;--x:${(Math.random()-.5)*60}px`;document.body.appendChild(b);setTimeout(()=>b.remove(),1900)}
function mv(x,y){mx_=x;my_=y;cur.style.opacity=1;const n=performance.now();if(n-lastB>110&&!document.body.classList.contains('locked')){lastB=n;bub(x,y)}}
addEventListener('mousemove',e=>mv(e.clientX,e.clientY));
addEventListener('touchmove',e=>mv(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
addEventListener('pointerdown',e=>{if(!document.body.classList.contains('locked'))for(let n=0;n<8;n++)bub(e.clientX,e.clientY,1)});

frame();


/* ---------- 3D ASCII bouquet (drag to rotate) ---------- */
(()=>{
const cv=$('#bq'),cx=cv.getContext('2d');
let seed=11;const R=()=>(seed=seed*16807%2147483647)/2147483647;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const P=[],pt=(p,n,t,c,w=0,f=0)=>P.push({p,n,t,c,w,f});   // p=position n=normal/tangent t=type c=colour w=sway f=id
// flower colours: [outer petals, inner petals]  <- edit these to change the bouquet
const pal=[['#ff3b52','#ff7586'],['#d81e45','#ff6b85'],['#ffffff','#ffd0d6'],['#ffb300','#ffe082'],['#ff5fa2','#ffa6cb'],['#9b6bff','#cdb8ff'],['#ff6a45','#ffa386']];
const B=[0,-1.25,0],H=[],NF=12;                                   // NF = number of flowers
for(let i=0;i<NF;i++){const r=.14+.7*Math.sqrt(i/NF),th=i*2.39996,c=[r*Math.cos(th),.72-r*r*.6+R()*.06,r*Math.sin(th)];H.push({c,n:nm([c[0],c[1]+.35,c[2]]),s:.24+R()*.09,col:pal[i%7]})}
function leaf(p,i){const an=R()*6.28,d=nm([Math.cos(an),.35,Math.sin(an)]),q=nm(cr(d,[0,1,0]));
 for(let a=0;a<9;a++){const t=(a+1)/9,w=Math.sin(Math.PI*t)*.1;for(const s of[-1,0,1])pt(add(add(p,mul(d,t*.36)),add(mul(q,s*w),[0,-t*t*.08,0])),[0,1,0],3,'#2fb36b',.5,i)}}
H.forEach((h,i)=>{
 const a=Math.abs(h.n[1])<.9?[0,1,0]:[1,0,0],u=nm(cr(h.n,a)),v=cr(h.n,u);
 for(let L=0;L<3;L++){const np=7-L,len=h.s*(1-L*.25),lift=.05+L*.13,col=L?h.col[1]:h.col[0];
  for(let k=0;k<np;k++){const an=k/np*6.2832+L*.5+R()*.15,d=add(mul(u,Math.cos(an)),mul(v,Math.sin(an))),q=add(mul(u,-Math.sin(an)),mul(v,Math.cos(an)));
   for(let a2=0;a2<7;a2++){const t=(a2+1)/7,w=Math.sin(Math.PI*Math.min(1,t*.9+.1))*len*.4,r=t*len*(L==2?.75:1);
    for(const s of[-1,-.35,.35,1])pt(add(add(h.c,mul(d,r)),add(mul(q,s*w*.5),mul(h.n,t*t*lift+L*.02))),nm(add(h.n,mul(d,.7-t))),0,col,1,i)}}}
 for(let k=0;k<12;k++){const an=k/12*6.2832,rr=h.s*.14*Math.sqrt(R()+.1);pt(add(h.c,add(mul(u,Math.cos(an)*rr),mul(v,Math.sin(an)*rr))),h.n,1,'#ffc94d',1,i)}
 const M=[h.c[0]*.45,(h.c[1]+B[1])/2,h.c[2]*.45];
 for(let k=0;k<=24;k++){const t=k/24,a1=(1-t)*(1-t),b2=2*(1-t)*t,c2=t*t,p=[h.c[0]*a1+M[0]*b2+B[0]*c2,h.c[1]*a1+M[1]*b2+B[1]*c2,h.c[2]*a1+M[2]*b2+B[2]*c2];
  pt(p,nm([B[0]-h.c[0],B[1]-h.c[1],B[2]-h.c[2]]),2,'#3fbf76',1-t,i);if(k==13+(i%5)&&i%2==0)leaf(p,i)}
});
for(let k=0;k<22;k++){const an=k*2.4+R()*.5,d=nm([Math.cos(an),.25+R()*.2,Math.sin(an)]),s0=[Math.cos(an)*.18,-.1,Math.sin(an)*.18];   // pine sprigs
 for(let a=0;a<14;a++){const t=a/13;pt(add(s0,add(mul(d,t*.95),[0,-t*t*.25,0])),d,8,k%2?'#1f9e5a':'#35c878')}}
for(let k=0;k<12;k++){const an=R()*6.28,rad=.55+R()*.4,c=[Math.cos(an)*rad,.05+R()*.45,Math.sin(an)*rad];   // red berries
 for(let a=0;a<6;a++)pt(add(c,[R()*.07-.035,R()*.07-.035,R()*.07-.035]),nm(c),7,'#ff2d4a')}
for(let k=0;k<70;k++){const an=R()*6.28,rad=.2+R()*.85;pt([Math.cos(an)*rad,.78-rad*rad*.85+R()*.25,Math.sin(an)*rad],[0,1,0],9,'#ffffff')}   // baby's breath
const rW=y=>.14+(y+1.25)*.58;                                                                                       // wrapping cone
for(let a=0;a<80;a++){const an=a/80*6.2832;for(let k=0;k<=12;k++){const y=-1.25+k/12*.98,r=rW(y);pt([Math.cos(an)*r,y,Math.sin(an)*r],[Math.cos(an),.4,Math.sin(an)],4,Math.floor(a/5)%2?'#c0394b':'#f3e6c4')}}
{const y=-.62,r=rW(y)+.02;                                                                                          // ribbon + bow
 for(let a=0;a<90;a++){const an=a/90*6.2832;pt([Math.cos(an)*r,y,Math.sin(an)*r],[Math.cos(an),0,Math.sin(an)],5,'#f6d27a')}
 for(const sx of[-1,1])for(let a=0;a<26;a++){const an=a/26*6.2832;pt([sx*(.15+Math.cos(an)*.14),y+Math.sin(an)*.09,r+.04],[0,0,1],5,'#ff4d5e')}
 for(const sx of[-1,1])for(let a=0;a<8;a++)pt([sx*.05*a/2,y-.04-a*.045,r+.03+a*.004],[0,0,1],5,'#ff4d5e')}
for(let k=0;k<40;k++){const an=R()*6.28,ph=Math.acos(R()*2-1),rad=1.3+R()*.5;pt([rad*Math.sin(ph)*Math.cos(an),rad*Math.cos(ph)*.9+.1,rad*Math.sin(ph)*Math.sin(an)],[0,1,0],6,['#fff3c4','#ffd1d8','#ffffff'][k%3],0,k)}   // twinkles

let W,Hh,cols,rows,cw,chh,zb,vis=false,t0=0,ry=.7,rx=.32,vel=.004,drag=false,lx=0,ly=0,hx=0,hy=0,tx=0,ty=0,last=0;
function size(){const dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;Hh=cv.clientHeight;cv.width=W*dpr;cv.height=Hh*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
 cols=W<460?46:64;cw=W/cols;chh=cw*1.75;rows=Math.floor(Hh/chh);zb=new Float32Array(cols*rows);cx.font=`bold ${chh*.95}px "Courier New",monospace`;cx.textAlign='center';cx.textBaseline='middle'}
size();addEventListener('resize',size);
function render(now){
 requestAnimationFrame(render);
 if(!vis||now-last<28)return;last=now;
 const t=now/1000,k=Math.min(1,(now-t0)/3000),bl=1-Math.pow(1-k,3);
 if(!drag){ry+=vel;vel+=(.004-vel)*.02}
 hx+=(tx-hx)*.08;hy+=(ty-hy)*.08;
 const Y=ry+hx,X=rx+hy,cY=Math.cos(Y),sY=Math.sin(Y),cX=Math.cos(X),sX=Math.sin(X);
 const S=Math.min(W/2.5,Hh/2.55),ox=W/2,oy=Hh*.5+S*.1;
 zb.fill(-1e9);const cell=new Array(cols*rows);
 for(const q of P){
  let x=q.p[0],y=q.p[1],z=q.p[2];
  if(q.w){const ph=q.f*1.7;x+=Math.sin(t*1.3+ph)*.03*q.w;z+=Math.cos(t*1.1+ph)*.03*q.w;y+=Math.sin(t*1.7+ph)*.012*q.w}
  x*=bl;z*=bl;y=B[1]+(y-B[1])*bl;
  if(q.t==6&&Math.sin(t*2.2+q.f)<-.2)continue;
  const x1=x*cY+z*sY,z1=-x*sY+z*cY,y2=y*cX-z1*sX,z2=y*sX+z1*cX,f=3.4/(3.4-z2),c=Math.floor((ox+x1*S*f)/cw),r=Math.floor((oy-y2*S*f)/chh);
  if(c<0||c>=cols||r<0||r>=rows)continue;
  const i=r*cols+c;if(z2<=zb[i])continue;zb[i]=z2;
  const n=q.n,nx=n[0]*cY+n[2]*sY,n1z=-n[0]*sY+n[2]*cY,ny=n[1]*cX-n1z*sX,nz=n[1]*sX+n1z*cX,lum=Math.max(0,nx*-.35+ny*.6+nz*.72)*.75+.25;
  let ch;
  switch(q.t){
   case 0:ch=' .:-=+*#%@'[1+Math.min(8,Math.floor(lum*9))];break;
   case 1:ch='@';break;
   case 2:case 8:ch=Math.abs(ny)>2*Math.abs(nx)?'|':Math.abs(nx)>2*Math.abs(ny)?'-':nx*ny>0?'/':'\\';break;
   case 3:ch=lum>.6?'#':lum>.4?'%':'+';break;
   case 4:ch=lum>.6?'#':lum>.4?'%':':';break;
   case 5:ch=lum>.5?'=':'-';break;
   case 6:ch=lum>.5?'*':'+';break;
   case 7:ch=lum>.5?'O':'o';break;
   default:ch=lum>.5?'*':'.'}
  cell[i]=[ch,q.c,Math.round((.68+.32*lum)*(.82+.18*Math.min(1,(z2+1.4)/2.8))*5)/5,c,r];
 }
 cx.clearRect(0,0,W,Hh);
 const g={};for(const e of cell){if(!e)continue;const key=e[1]+'|'+e[2];(g[key]||(g[key]=[])).push(e)}
 for(const key in g){const[col,al]=key.split('|');cx.fillStyle=col;cx.globalAlpha=+al;for(const e of g[key])cx.fillText(e[0],(e[3]+.5)*cw,(e[4]+.5)*chh)}
 cx.globalAlpha=1}
// drag to rotate (mouse + touch); mouse hover also tilts it gently
cv.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();
 if(drag){const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;ry+=dx*.012;vel=dx*.012;rx=Math.max(-.5,Math.min(1.1,rx+dy*.008))}
 else if(e.pointerType==='mouse'){tx=((e.clientX-b.left)/b.width-.5)*.5;ty=((e.clientY-b.top)/b.height-.5)*.3}});
const up=()=>{drag=false};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{tx=ty=0});
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!t0)t0=performance.now()},{threshold:.1}).observe(cv);
requestAnimationFrame(render);
})();


/* ---------- OUR WATCHLIST: random pop-ups (edit the list in index.html) ---------- */
(()=>{
 const box=$('#watch'),sec=box.parentElement,items=$$('#watchlist li').map(li=>({t:li.textContent.trim(),k:li.dataset.k||'anime',i:li.dataset.i||'✨'}));
 let bag=[],vis=false;
 const next=()=>{if(!bag.length)bag=items.map((_,n)=>n).sort(()=>Math.random()-.5);return items[bag.pop()]};
 function pop(){
  if(!vis||!items.length||box.children.length>=6)return;
  const it=next(),e=document.createElement('div');
  e.className='wp '+it.k;
  e.innerHTML=`<i>${it.i}</i><span>${it.t}<small>${it.k==='more'?'':it.k}</small></span>`;
  e.style.cssText=`left:0;top:0;--r:${(Math.random()-.5)*10}deg;font-size:${.85+Math.random()*.3}rem`;
  box.appendChild(e);
  const sr=sec.getBoundingClientRect(),cr=sec.querySelector('.card').getBoundingClientRect(),w=e.offsetWidth,h=e.offsetHeight,
        tl=cr.left-sr.left,tr=cr.right-sr.left,tt=cr.top-sr.top,tb=cr.bottom-sr.top,W=sr.width,H=sr.height;
  const zones=[];                                            // free areas: beside the text, else above/below it
  if(tl-w-12>8)zones.push([8,tl-w-12,8,H-h-8]);
  if(W-w-8>tr+12)zones.push([tr+12,W-w-8,8,H-h-8]);
  if(!zones.length){if(tt-h-8>8)zones.push([6,W-w-6,8,tt-h-8]);if(tb+8<H-h-8)zones.push([6,W-w-6,tb+8,H-h-8])}
  const others=[...box.children].filter(o=>o!==e).map(o=>[o.offsetLeft,o.offsetTop,o.offsetWidth,o.offsetHeight]);
  for(let n=0;n<14&&zones.length;n++){
   const z=zones[Math.random()*zones.length|0],x=z[0]+Math.random()*(z[1]-z[0]),y=z[2]+Math.random()*(z[3]-z[2]);
   if(others.some(o=>x<o[0]+o[2]+10&&x+w+10>o[0]&&y<o[1]+o[3]+10&&y+h+10>o[1]))continue;   // don't overlap other pop-ups
   e.style.left=x+'px';e.style.top=y+'px';e.addEventListener('animationend',()=>e.remove(),{once:true});return;
  }
  e.remove();                                                // no free spot right now: skip this one
 }
 new IntersectionObserver(es=>{vis=es[0].isIntersecting},{threshold:.15}).observe(sec);
 setInterval(pop,1200);
})();


/* ---------- CHERRY BLOSSOMS (falling petals + little 5-petal flowers) ---------- */
(()=>{
 const box=$('#petals'),sec=box.parentElement;
 const flower='<svg viewBox="0 0 20 20"><g fill="#ffc2d6">'+[0,72,144,216,288].map(a=>`<ellipse cx="10" cy="5" rx="3.2" ry="4.6" transform="rotate(${a} 10 10)"/>`).join('')+'</g><circle cx="10" cy="10" r="1.7" fill="#ff7fa8"/></svg>';
 box.innerHTML=Array.from({length:30},(_,i)=>{const f=i%4===0,s=f?18+Math.random()*10:9+Math.random()*9;
  return `<i class="pt" style="left:${Math.random()*100}%;--s:${s}px;--t:${9+Math.random()*8}s;--d:${-Math.random()*16}s;--r:${2+Math.random()*3}s;--x:${(Math.random()-.5)*160}px">${f?flower:'<b></b>'}</i>`}).join('');
 const fit=()=>box.style.setProperty('--H',sec.offsetHeight+'px');fit();addEventListener('resize',fit);addEventListener('load',fit);
 new IntersectionObserver(es=>box.classList.toggle('off',!es[0].isIntersecting)).observe(sec);   // pause when off-screen
})();
