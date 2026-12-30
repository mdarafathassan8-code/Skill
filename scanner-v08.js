(()=>{
const W=typeof window!=='undefined'?window:globalThis;
if(W.__SK3){W.__SK3.toggle();return}
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],G='#19d991',R='#ff5d6c',Y='#ffcf5c',B='#55a7ff',P='#b98cff';
const hue=s=>{if(typeof s!=='string')return 0;let r,g,b;if(s[0]==='#'){const h=s.length<6?[...s.slice(1,4)].map(c=>c+c):s.slice(1).match(/../g);[r,g,b]=h.map(v=>parseInt(v,16))}else[r,g,b]=(s.match(/[\d.]+/g)||[]).map(Number);return g>90&&g>r*1.4&&g>b*1.1?1:r>130&&r>g*1.5&&r>b*1.2?-1:0};
// boxes {x,t,b,w,k} -> candles (price = -pixel y)
function fromBoxes(list){
 const col=[];for(const s of list.sort((a,b)=>a.x-b.x)){const l=col.at(-1);if(l&&Math.abs(s.x-l.x)<2.5){l.t=Math.min(l.t,s.t);l.b=Math.max(l.b,s.b);if(s.w>l.w){l.w=s.w;l.bt=s.t;l.bb=s.b;l.k=s.k;l.x=s.x}}else col.push({...s,bt:s.t,bb:s.b})}
 if(!col.length)return[];const mw=med(col.map(c=>c.w));
 return col.filter(c=>c.w>mw*.6&&c.w<mw*1.6).map(c=>({x:c.x,o:c.k>0?-c.bb:-c.bt,c:c.k>0?-c.bt:-c.bb,h:-c.t,l:-c.b}));
}
function pat(C,i,av){
 const F=x=>{const b=Math.abs(x.c-x.o),r=x.h-x.l||1e-9,u=x.h-Math.max(x.o,x.c),d=Math.min(x.o,x.c)-x.l;return{...x,b,r,u,d,g:x.c>x.o,R:x.c<x.o,dj:b<=r*.08,L:b>av*.6&&b>r*.5,m:(x.o+x.c)/2}};
 const[e,f,a,p,c]=C.slice(i-4,i+1).map(F),eq=(x,y)=>Math.abs(x-y)<=av*.07;
 const ctx=n=>{const s=i-n+1,t=C[s-1].c-C[s-6].c,P=C.slice(s,i+1),B=C.slice(s-8,i+1);return{dn:t<-av&&Math.min(...P.map(v=>v.l))<=Math.min(...B.map(v=>v.l)),up:t>av&&Math.max(...P.map(v=>v.h))>=Math.max(...B.map(v=>v.h))}};
 const in_=(x,y)=>Math.max(x.o,x.c)<=Math.max(y.o,y.c)&&Math.min(x.o,x.c)>=Math.min(y.o,y.c)&&x.b<y.b*.6;
 const eng=(x,y)=>x.g!==y.g&&!x.dj&&Math.max(x.o,x.c)>=Math.max(y.o,y.c)-av*.07&&Math.min(x.o,x.c)<=Math.min(y.o,y.c)+av*.07&&x.b>y.b*1.15&&x.r>av*.7;
 let k=ctx(5);const mid=[f,a,p],hold=mid.every(v=>v.b<e.b*.6&&v.h<=e.h&&v.l>=e.l);
 if(e.L&&c.L&&hold){if(e.g&&c.g&&c.c>e.c&&mid.filter(v=>v.R).length>1)return['Rise 3',1,5];if(e.R&&c.R&&c.c<e.c&&mid.filter(v=>v.g).length>1)return['Fall 3',-1,5]}
 k=ctx(3);const W=[a,p,c],G=W.every(v=>v.g),R=W.every(v=>v.R),star=p.b<a.b*.4;
 if(k.dn&&a.R&&a.L&&star&&Math.max(p.o,p.c)<=a.c+av*.15&&c.g&&c.c>a.m)return[p.dj?'Morn Doji★':'Morn★',1,3];
 if(k.up&&a.g&&a.L&&star&&Math.min(p.o,p.c)>=a.c-av*.15&&c.R&&c.c<a.m)return[p.dj?'Eve Doji★':'Eve★',-1,3];
 if(G&&p.c>a.c&&c.c>p.c){if(k.up&&p.b<a.b&&c.b<p.b&&c.u>c.b*.5&&p.u>p.b*.3)return['Adv Block',-1,3];if(k.up&&a.L&&p.L&&c.b<p.b*.4)return['Deliber',-1,3];if(W.every(v=>v.L&&v.u<v.b*.3))return['3 Soldiers',1,3]}
 if(R&&p.c<a.c&&c.c<p.c&&W.every(v=>v.L&&v.d<v.b*.3))return['3 Crows',-1,3];
 if(k.dn&&a.R&&a.L&&p.g&&in_(p,a)&&c.g&&c.c>a.o)return['3 In Up',1,3];
 if(k.up&&a.g&&a.L&&p.R&&in_(p,a)&&c.R&&c.c<a.o)return['3 In Dn',-1,3];
 if(k.dn&&a.R&&p.g&&eng(p,a)&&c.g&&c.c>p.c)return['3 Out Up',1,3];
 if(k.up&&a.g&&p.R&&eng(p,a)&&c.R&&c.c<p.c)return['3 Out Dn',-1,3];
 if(k.dn&&a.R&&p.g&&c.R&&p.c>a.o&&eq(c.c,a.c))return['Stick Sand',1,3];
 k=ctx(2);
 if(k.dn&&p.R&&c.g&&eng(c,p))return['Bull Eng',1,2];
 if(k.up&&p.g&&c.R&&eng(c,p))return['Bear Eng',-1,2];
 if(k.dn&&p.R&&p.L&&c.g&&c.o<=p.c+av*.07&&c.c>p.m&&c.c<p.o)return['Piercing',1,2];
 if(k.up&&p.g&&p.L&&c.R&&c.o>=p.c-av*.07&&c.c<p.m&&c.c>p.o)return['Dark Cloud',-1,2];
 if(k.dn&&p.R&&c.g&&eq(c.l,p.l))return['Tweezer Bot',1,2];
 if(k.up&&p.g&&c.R&&eq(c.h,p.h))return['Tweezer Top',-1,2];
 if(k.dn&&p.R&&c.R&&p.L&&eq(c.c,p.c))return['Match Low',1,2];
 if(k.up&&p.g&&c.g&&p.L&&eq(c.c,p.c))return['Match High',-1,2];
 if(p.L&&in_(c,p)){if(k.dn&&p.R&&(c.g||c.dj))return[c.dj?'Harami✚':'Bull Harami',1,2];if(k.up&&p.g&&(c.R||c.dj))return[c.dj?'Harami✚':'Bear Harami',-1,2]}
 k=ctx(1);const real=c.r>av*.6;
 if(c.dj&&real){if(c.d>c.r*.65&&c.u<c.r*.1)return['Dragonfly',k.dn?1:0,1];if(c.u>c.r*.65&&c.d<c.r*.1)return['Gravestone',k.up?-1:0,1];if(c.r>av*1.4&&c.u>c.r*.3&&c.d>c.r*.3)return['LongLeg Doji',0,1];return['Doji',0,1]}
 if(real&&c.b>c.r*.08){if(c.d>=c.b*2&&c.u<=c.r*.15){if(k.dn)return['Hammer',1,1];if(k.up)return['Hang Man',-1,1]}if(c.u>=c.b*2&&c.d<=c.r*.15){if(k.up)return['Shoot Star',-1,1];if(k.dn)return['Inv Hammer',1,1]}}
 if(c.r>av&&c.b>c.r*.95)return[c.g?'Bull Maru':'Bear Maru',c.g?1:-1,1];
 const oW=c.g?c.d:c.u,cW=c.g?c.u:c.d;
 if(c.L&&c.r>av){if(cW<c.r*.03&&oW<c.r*.25)return['Close Maru',c.g?1:-1,1];if(oW<c.r*.03&&(c.g?k.dn:k.up))return['Belt Hold',c.g?1:-1,1]}
 if(c.b>av*1.2)return[c.g?'Long Green':'Long Red',c.g?1:-1,1];
 if(c.h<p.h&&c.l>p.l&&p.L)return['Inside',0,1];
 if(c.h>p.h&&c.l<p.l&&c.r>av)return['Outside',c.g?1:-1,1];
 if(c.b<c.r*.3&&c.u>c.r*.3&&c.d>c.r*.3)return c.r>av*1.5?['High Wave',0,1]:['Spin Top',0,1];
}
function analyse(C){
 const n=C.length-1,av=C.reduce((s,c)=>s+c.h-c.l,0)/C.length,m=[],lines=[],sw=[],K=3;let H,L,dir=0;
 for(let i=1;i<n;i++){const c=C[i],p=C[i-1],q=C[i-2],j=i-K;
  if(j>=K){const w=C.slice(j-K,j+K+1),s=C[j];
   if(s.h===Math.max(...w.map(v=>v.h))&&!(H&&j-H.i<=K&&H.v===s.h)){H&&m.push(['SWINGS',j,s.h>H.v?'HH':'LH',1,B]);H={v:s.h,i:j,t:1};sw.push(H)}
   if(s.l===Math.min(...w.map(v=>v.l))&&!(L&&j-L.i<=K&&L.v===s.l)){L&&m.push(['SWINGS',j,s.l>L.v?'HL':'LL',0,B]);L={v:s.l,i:j,t:-1};sw.push(L)}}
  const body=Math.abs(c.c-c.o),rg=c.h-c.l||1,up=c.h-Math.max(c.o,c.c),dn=Math.min(c.o,c.c)-c.l;
  for(const s of[H,L]){if(!s||s.used)continue;const k=s.t;
   if((c.c-s.v)*k>av*.2&&body>rg*.5){const ch=dir===-k;lines.push([s.i,i,s.v]);m.push(['SWINGS',i,(k>0?'BREAKOUT ↑':'BREAKDOWN ↓')+(ch?' CHoCH':''),k>0,ch?P:k>0?G:R]);dir=k;s.used=1}
   else if(!s.fk&&((k>0?c.h:c.l)-s.v)*k>av*.3&&(s.v-c.c)*k>0){m.push(['SWINGS',i,'FAKEOUT/SWEEP',k>0,Y]);s.fk=1}}
  const y=i>=12&&pat(C,i,av);if(y)m.push(['BARS',i,y[0],y[1]<0,y[1]>0?G:y[1]<0?R:Y,y[1],y[2]]);
 }
 // zones: at least 2 swing touches, highs and lows together
 const price=C[n].c,cl=[];
 for(const s of[...sw].sort((a,b)=>a.v-b.v)){const q=cl.at(-1);if(q&&s.v-q.lo<av*.8){q.v=(q.v*q.n+s.v)/(q.n+1);q.n++;q.i=Math.min(q.i,s.i)}else cl.push({lo:s.v,v:s.v,n:1,i:s.i})}
 const z=[];for(const above of[true,false])z.push(...cl.filter(q=>q.n>=2&&(q.v>price)===above).sort((a,b)=>Math.abs(a.v-price)-Math.abs(b.v-price)).slice(0,3).map(q=>({...q,above})));
 // trendlines: 3+ touches, no close beyond the line
 const tl=[];
 for(const t of[1,-1]){const p=sw.filter(s=>s.t===t).slice(-12);let best;
  for(let a=0;a<p.length;a++)for(let b=a+1;b<p.length;b++){const sl=(p[b].v-p[a].v)/(p[b].i-p[a].i),at=i=>p[a].v+sl*(i-p[a].i);let ok=1;
   for(let i=p[a].i;i<n;i++)if((C[i].c-at(i))*t>av*.4){ok=0;break}
   if(!ok||sl*t>=0||Math.abs(at(n)-price)>av*6)continue;const hits=p.filter(s=>s.i>=p[a].i&&Math.abs(s.v-at(s.i))<av*.4).length,score=hits*100+p[b].i;
   if(hits>=3&&(!best||score>best.score))best={score,i:p[a].i,v:p[a].v,sl,t,hits}}
  if(best)tl.push(best)}
 const boxes=[],ob=[],fvg=[],stats={};
 for(const[,b,v]of lines){const k=C[b].c>v?1:-1;
  for(let j=b+2;j<n;j++){const x=C[j];if((x.c-v)*k<-av*.2)break;if(((k>0?x.l:x.h)-v)*k<av*.25){m.push(['SWINGS',j,'RETEST',k<0,Y]);break}}
  for(let j=b-1;j>=Math.max(0,b-8);j--)if((C[j].c-C[j].o)*k<0){if(!C.slice(b+1,n).some(x=>k>0?x.c<C[j].l:x.c>C[j].h))ob.push({i:j,hi:C[j].h,lo:C[j].l,dir:k,t:k>0?'DEMAND · ORDER BLOCK':'SUPPLY · ORDER BLOCK',col:k>0?G:R});break}}
 for(let i=1;i<n-1;i++)for(const k of[1,-1]){const lo=k>0?C[i-1].h:C[i+1].h,hi=k>0?C[i+1].l:C[i-1].l;
  if(hi-lo>av*.3&&!C.slice(i+2,n).some(x=>k>0?x.l<=lo:x.h>=hi))fvg.push({i,hi,lo,dir:k,t:'FVG',col:P})}
 boxes.push(...ob.slice(-2),...fvg.slice(-3));
 for(const x of m)if(x[0]==='BARS'&&x[5]&&x[1]+1<n){const d=C[x[1]+1],q=stats[x[2]]||(stats[x[2]]=[0,0]);q[1]++;if((d.c-d.o)*x[5]>0)q[0]++}
 const eq=H&&L?{v:(H.v+L.v)/2,i:Math.min(H.i,L.i)}:0;
 return{m,z,lines:lines.slice(-6),av,tl,boxes,stats,eq};
}
function signal(C,a){
 const n=C.length-2,c=C[n],why=[];let sc=0;const add=(v,t)=>{sc+=v;why.push(`${t} ${v>0?'▲':'▼'}${Math.abs(v)}`)};
 const cl=C.slice(0,n+1).map(v=>v.c),ema=p=>cl.reduce((e,v)=>v*2/(p+1)+e*(1-2/(p+1)));
 const t=ema(9)-ema(21);if(t)add(t>0?1:-1,t>0?'আপট্রেন্ড':'ডাউনট্রেন্ড');
 for(const z of a.z)if(Math.abs((z.above?c.h:c.l)-z.v)<a.av*.5)add(z.above?-2:2,z.above?'রেজিস্ট্যান্সে':'সাপোর্টে');
 for(const q of a.boxes)if(q.i<n-1&&c.l<=q.hi&&c.h>=q.lo)add(q.dir,q.t);
 for(const m of a.m)if(m[1]===n){if(m[5]){const h=a.stats[m[2]];add(m[5]*1.5,m[2]+(h?` (এই চার্টে ${h[0]}/${h[1]})`:''))}if(m[2].startsWith('BREAK'))add(m[3]?2:-2,'ব্রেক');if(m[2].startsWith('FAKEOUT'))add(m[3]?-2:2,'ফেকআউট')}
 let up=0,dn=0;for(let i=Math.max(1,n-13);i<=n;i++){const d=cl[i]-cl[i-1];d>0?up+=d:dn-=d}
 const rsi=100*up/(up+dn||1);if(rsi<30)add(1,'Oversold');if(rsi>70)add(-1,'Overbought');
 return{side:sc>=3?'CALL ▲':sc<=-3?'PUT ▼':'WAIT',dir:Math.sign(sc),sc:Math.abs(sc),why:why.join('\n• ')};
}
if(typeof document==='undefined'){W.T={fromBoxes,analyse,signal,pat,markC,pixels,judge};return}
// capture red/green shapes while the site draws (no pixel reading needed)
const X=CanvasRenderingContext2D.prototype,store=new Map,path=new WeakMap,old={};
const pt=(g,x,y)=>{const m=g.getTransform();return[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]};
const put=(g,pts,k,lw)=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs),w=Math.max(...xs)-x,t=Math.min(...ys),b=Math.max(...ys);if(w>80||b-t>g.canvas.height*.95)return;let s=store.get(g.canvas);if(!s)store.set(g.canvas,s=new Map);const W2=Math.max(w,lw||1);s.set([x|0,t|0,W2|0].join(),{x:x+w/2,t,b,w:W2,k})};
const hook=(n,f)=>{old[n]=X[n];X[n]=function(...a){try{f(this,a)}catch(e){}return old[n].apply(this,a)}};
const wipe=(g,w,h)=>{const m=g.getTransform();if(Math.abs(w*m.a)>g.canvas.width*.8&&Math.abs(h*m.d)>g.canvas.height*.8)store.get(g.canvas)?.clear()};
hook('clearRect',(g,[x,y,w,h])=>wipe(g,w,h));
hook('fillRect',(g,[x,y,w,h])=>{const k=hue(g.fillStyle);k?put(g,[pt(g,x,y),pt(g,x+w,y+h)],k):wipe(g,w,h)});
hook('beginPath',g=>path.set(g,[]));
for(const n of['moveTo','lineTo'])hook(n,(g,[x,y])=>{let p=path.get(g);if(!p)path.set(g,p=[]);if(n==='moveTo'||!p.length)p.push([]);p.at(-1).push(pt(g,x,y))});
hook('rect',(g,[x,y,w,h])=>{let p=path.get(g);if(!p)path.set(g,p=[]);p.push([pt(g,x,y),pt(g,x+w,y+h)])});
for(const[n,key]of[['fill','fillStyle'],['stroke','strokeStyle']])hook(n,g=>{const k=hue(g[key]);if(k)for(const s of path.get(g)||[])if(s.length<8)put(g,s,k,n==='stroke'?g.lineWidth:0)});
function pixels(d,w,h){
 const col=[];
 for(let x=0;x<w;x++){let best=null;
  for(const k of[1,-1]){let s=-1,last=-9;
   for(let y=0;y<=h;y++){let hit=false;if(y<h){const i=(y*w+x)*4,r=d[i],g=d[i+1],b=d[i+2];hit=k>0?g>90&&g>r*1.4&&g>b*1.1:r>130&&r>g*1.5&&r>b*1.2}
    if(hit){if(s<0)s=y;last=y}else if(s>=0&&(y-last>2||y==h)){if(!best||last-s>best.b-best.t)best={x,k,t:s,b:last};s=-1}}}
  col.push(best)}
 let g=[],cur=[];
 col.concat(null).forEach(c=>{if(cur.length&&(!c||c.k!==cur[0].k)){g.push(cur);cur=[]}if(c)cur.push(c)});
 g=g.filter(a=>a.length>=3&&Math.max(...a.map(c=>c.b))-Math.min(...a.map(c=>c.t))>=4);if(!g.length)return[];
 const mw=med(g.map(a=>a.length));
 return g.filter(a=>a.length>mw*.6&&a.length<mw*1.6).map(a=>{const k=a[0].k,t=med(a.map(c=>c.t)),b=med(a.map(c=>c.b));
  return{x:(a[0].x+a.at(-1).x)/2,o:k>0?-b:-t,c:k>0?-t:-b,h:-Math.min(...a.map(c=>c.t)),l:-Math.max(...a.map(c=>c.b))}});
}
function read(){
 let best={C:[]};
 for(const cv of document.querySelectorAll('canvas')){if(cv===ov)continue;const r=cv.getBoundingClientRect();if(r.width<200||r.height<150)continue;
  try{const t=document.createElement('canvas');t.width=r.width|0;t.height=r.height|0;const g=t.getContext('2d',{willReadFrequently:true});g.drawImage(cv,0,0,t.width,t.height);
   const C=pixels(g.getImageData(0,0,t.width,t.height).data,t.width,t.height);if(C.length>best.C.length)best={C,r,im:g.getImageData(0,0,t.width,t.height).data,w:t.width,h:t.height}}catch(e){}}
 if(best.C.length>=20)return best;
 for(const[cv,s]of store){if(!cv.isConnected)continue;const r=cv.getBoundingClientRect();if(r.width<200||r.height<120)continue;
  const kx=r.width/cv.width,ky=r.height/cv.height,C=fromBoxes([...s.values()].map(o=>({x:o.x*kx,w:o.w*kx,t:o.t*ky,b:o.b*ky,k:o.k})));
  if(C.length>best.C.length)best={C,r,im:g.getImageData(0,0,t.width,t.height).data,w:t.width,h:t.height}}
 return best;
}
const el=document.createElement('div'),ov=document.createElement('canvas'),F='position:fixed;z-index:2147483646;';
ov.style.cssText=F+'pointer-events:none';
el.id='sk3';el.style.cssText=F+'left:8px;top:60px;width:244px;max-height:85vh;overflow:auto';
const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;600;700&display=swap';document.head.append(font);
const st=document.createElement('style');st.textContent=`#sk3{box-sizing:border-box;padding:10px;border-radius:22px;background:#14050a;color:#f7eef0;border:1px solid #6a4a2a;box-shadow:0 0 24px #8e1f3c88,inset 0 0 50px #8e1f3c33;font:12px/1.55 'Anek Bangla',system-ui,sans-serif}
#sk3 .c{background:#240b12;border:1px solid #6a4a2a;border-radius:14px;padding:9px 11px;margin-top:8px;box-shadow:0 0 16px #8e1f3c55}
#sk3 #h{display:flex;gap:9px;align-items:center;margin:0;border-radius:18px;cursor:move}
#sk3 .logo{width:34px;height:34px;border-radius:50%;background:#4a1a24;color:#f0c36d;display:flex;align-items:center;justify-content:center;font-weight:700}
#sk3 #s{font-size:21px;font-weight:700}#sk3 #w{white-space:pre-line;color:#f3dfb4}
#sk3 #b{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#sk3 button{flex:1 0 auto;min-height:34px;padding:4px 9px;border-radius:11px;border:1px solid #6a4a2a;background:#240b12;color:#f7eef0;font:600 12px 'Anek Bangla',system-ui,sans-serif;box-shadow:0 0 9px #8e1f3c44}
#sk3 button.on{background:#4a1a24;border-color:#f0c36d}#sk3 button.go{flex:2;background:#f0c36d;color:#1a0a05;border-color:#f0c36d}
#sk3 [hidden]{display:none}`;document.head.append(st);
el.innerHTML='<div id=h class=c><div class=logo>SK</div><div><b style="font-size:14px;color:#f0c36d">SKILL SCANNER</b><div id=ck style="opacity:.7"></div></div></div><div class=c><div id=s>—</div><div id=i>SCAN চাপুন</div></div><div id=w class=c>—</div><div id=b></div>';
const clock=setInterval(()=>{const c=el.querySelector('#ck');if(c)c.textContent=new Date().toLocaleTimeString('en-GB')},1000);
const $=q=>el.querySelector('#'+q),h=$('h');
el.style.touchAction='none';el.onpointerdown=e=>{if(e.target.closest('button'))return;const x=e.clientX-el.offsetLeft,y=e.clientY-el.offsetTop;el.setPointerCapture(e.pointerId);el.onpointermove=v=>{el.style.left=v.clientX-x+'px';el.style.top=v.clientY-y+'px'};el.onpointerup=el.onpointercancel=()=>el.onpointermove=null};
const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;if(t.includes('SCAN'))b.className='go';if(t==='FULL')b.className='on';b.onclick=()=>{if(['FULL','ZONES','SWINGS','BARS','LIST'].includes(t)){$('b').querySelector('.on')?.classList.remove('on');b.classList.add('on')}f(b)};$('b').append(b)};
let mode='FULL',timer,trade,last,wins=0,loss=0,TF=60,N=60;const banned=new Set;
for(const k of['FULL','ZONES','SWINGS','BARS','LIST'])btn(k,()=>{mode=k;requestAnimationFrame(tick)});
function draw(C,a,r){
 const d=devicePixelRatio||1;Object.assign(ov.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});ov.width=r.width*d;ov.height=r.height*d;
 if(mode==='LIST')return;const g=ov.getContext('2d');g.scale(d,d);
 const rr=(...v)=>old.fillRect.apply(g,v),boxes=[];
 const tag=(t,x,y,col)=>{g.font='bold 9px system-ui';const w=g.measureText(t).width+8,step=y<r.height/2?-14:14;for(let k=0;k<6&&boxes.some(b=>Math.abs(b.x-x)<(b.w+w)/2&&Math.abs(b.y-y)<14);k++)y+=step;boxes.push({x,y,w});g.fillStyle='#0a0f1eee';rr(x-w/2,y-9,w,13);g.strokeStyle=col;g.strokeRect(x-w/2,y-9,w,13);g.fillStyle=col;g.fillText(t,x-w/2+4,y+1);return y};
 if(mode!=='BARS'&&mode!=='SWINGS'){for(const q of a.boxes){g.fillStyle=q.col+'26';rr(C[q.i].x,-q.hi,r.width-C[q.i].x,q.hi-q.lo);tag(q.t,C[q.i].x+55,-q.hi+4,q.col)}
 if(a.eq){g.fillStyle=Y+'99';for(let x=C[a.eq.i].x;x<r.width;x+=8)rr(x,-a.eq.v,4,1);tag('PREMIUM ▲ / DISCOUNT ▼',C[a.eq.i].x+70,-a.eq.v+4,Y)}}
 if(mode!=='BARS'&&mode!=='SWINGS')for(const z of a.z){const col=z.above?R:G,y=-z.v;g.fillStyle=col+'30';rr(C[z.i].x,y-4,r.width,8);g.fillStyle=col;rr(C[z.i].x,y,r.width,1);tag((z.n>2?'STRONG ':'')+(z.above?'RESISTANCE':'SUPPORT'),r.width-90,y-4,col)}
 if(mode!=='BARS')for(const t of a.tl){const col=t.t>0?R:G,end=C.length-1,y2=-(t.v+t.sl*(end-t.i));g.strokeStyle=col;g.lineWidth=1.5;g.beginPath();g.moveTo.call(g,C[t.i].x,-t.v);g.lineTo.call(g,C[end].x,y2);old.stroke.call(g);tag(t.t>0?'DOWN TRENDLINE ×'+t.hits:'UP TRENDLINE ×'+t.hits,C[end].x-60,y2+(t.t>0?-6:14),col)}g.lineWidth=1;
 if(mode==='ZONES')return;
 if(mode!=='BARS')for(const[i,j,v]of a.lines){g.fillStyle=B;rr(C[i].x,-v,C[j].x-C[i].x,1)}
 for(const[cat,i,t,top,col,bull,len]of a.m){if((N&&i<C.length-N)||(mode!=='FULL'&&mode!==cat))continue;const tip=top?-C[i].h:-C[i].l;let ok='';
  if(cat==='BARS'&&bull&&i+1<C.length-1){const P=C.slice(i-len+1,i+1),n=C[i+1];if(bull>0?n.c>Math.max(...P.map(v=>v.h)):n.c<Math.min(...P.map(v=>v.l)))ok=' ✓'}
  const y=tag(cat==='BARS'?t+(bull>0?' ▲':bull<0?' ▼':' ?')+ok:t,C[i].x,tip+(top?-24:28),col),end=top?y+4:y-9;
  g.fillStyle=col;rr(C[i].x,Math.min(tip,end),1,Math.abs(end-tip));rr(C[i].x-2,tip-2,5,5);
  if(len>1)rr(C[i-len+1].x,tip+(top?-4:4),C[i].x-C[i-len+1].x,2)}
}
function autoTF(){for(const e of document.querySelectorAll('div,span,button')){if(e.childElementCount||el.contains(e))continue;const x=/^(\d+)([smh])$/.exec(e.textContent.trim());if(!x||!e.getClientRects().length)continue;const v=x[1]*{s:1,m:60,h:3600}[x[2]];if(v>=5&&v<=3600)return v}return 0}
// marker only: ignore red/green shapes wider than one candle slot (trade circles, lines)
function markC(B){
 const C=B.C;if(!B.im||C.length<5)return C;
 const gap=med(C.slice(1).map((c,i)=>c.x-C[i].x)),{w,h}=B,d=new Uint8ClampedArray(B.im);
 const col=i=>{const r=d[i],g=d[i+1],b=d[i+2];return g>90&&g>r*1.4&&g>b*1.1||r>130&&r>g*1.5&&r>b*1.2};
 for(let y=0;y<h;y++)for(let x=0,s=-1;x<=w;x++){if(x<w&&col((y*w+x)*4)){if(s<0)s=x}else if(s>=0){if(x-s>gap*1.05)d.fill(0,(y*w+s)*4,(y*w+x)*4);s=-1}}
 const M=pixels(d,w,h);return M.length>=5?M:C;
}
function shape(x,av){const r=x.h-x.l||1;return[(x.o-x.l)/r,(x.c-x.l)/r,r/av]}
function dist(a,b){return a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)}
// find the trade candle from the two closed candles remembered at signal time
function judge(M,t,slot){
 const m=M.length-1,av=M.reduce((s,x)=>s+x.h-x.l,0)/M.length,exp=slot-t.slot+2;let best;
 for(let k=1;k<=Math.min(6,m-1);k++){const sc=dist(shape(M[m-k],av),t.ref[0])+dist(shape(M[m-k-1],av),t.ref[1]),cost=sc+.02*Math.abs(k-exp);
  if(sc<.35&&(!best||cost<best.cost))best={k,cost}}
 if(!best||best.k<3)return null; // trade candle not closed yet
 const q=M[m-best.k+2],r=(q.c-q.o)*t.dir;return r>0?'WIN':r<0?'LOSS':'DRAW';
}
function tick(){
 const f=manual||autoTF();if(f&&f!==TF){TF=f;next=live=0;trade=0;wins=loss=0;last=0;banned.clear()}
 const B=read(),{C,r}=B;
 if(C.length<20){$('i').textContent=`ক্যান্ডেল ধরা পড়েছে ${C.length}টা। চার্ট একটু সরান বা জুম করুন।`;return}
 const a=analyse(C),now=Date.now()/1000,n=C.length-1,c=C[n];
 // timer: 1) chart countdown 2) SYNC 3) new-candle detection 4) device clock
 const rd=domRem()||cvRem;
 if(rd&&now-rd.at<1.5&&rd.v<=TF){if(prevRd&&prevRd.v-rd.v===1){off=(rd.at+rd.v)%TF;src='চার্ট টাইমার'}if(!prevRd||prevRd.v!==rd.v)prevRd=rd}
 const gap=n>0?c.x-C[n-1].x:8,rg=c.h-c.l;
 if(src!=='চার্ট টাইমার'&&src!=='SYNC'&&px&&(c.x-px.x>gap*.6||(rg<a.av*.15&&px.rg>a.av*.5))){off=now%TF;src='নতুন ক্যান্ডেল'}
 px={x:c.x,rg};
 const t=now-off,slot=Math.floor(t/TF),into=t-slot*TF,rem=Math.ceil(TF-into);
 if(next&&slot>=next.slot){live=slot===next.slot?next:0;next=0}
 const M=markC(B),m=M.length-1,av=M.reduce((t,x)=>t+x.h-x.l,0)/M.length,D=[...C,c],A=analyse(D),cur=signal(D,A); // running candle treated as closing
 if(live&&slot>live.slot)live=0;
 if(rem<=6&&rem>=2){const ok=cur.side!=='WAIT'&&!banned.has(cur.why);if(ok)next={...cur,slot:slot+1,ref:[shape(M[m-1],av),shape(M[m-2],av)]};else if(next){next=0;note='সেটআপ বাতিল'}if(ok)note=''}
 draw(C,a,r);
 const s=next||live;
 if(s){const g=ov.getContext('2d'),d=devicePixelRatio||1;g.setTransform(d,0,0,d,0,0);
  const col=s.dir>0?G:R,sp=med(M.slice(1).map((v,i)=>v.x-M[i].x)),w=Math.max(sp*.8,7),score=k=>dist(shape(M[m-k],av),s.ref[0])+dist(shape(M[m-k-1],av),s.ref[1]);
  // has the trade candle appeared yet? if not, hold its own slot
  const formed=!next&&score(2)<score(1),t=M[m],x=formed?t.x:t.x+sp,y1=formed?-t.h-3:-t.c-8,y2=formed?-t.l+3:-t.c+8;
  if(next){g.fillStyle=col+'33';old.fillRect.call(g,x-w/2-2,y1,w+4,y2-y1);g.strokeStyle=col;g.lineWidth=2;g.strokeRect(x-w/2-2,y1,w+4,y2-y1)}
  const txt=(next?'পরের':'এই')+' ক্যান্ডেল '+s.side;g.font='bold 12px system-ui';const tw=g.measureText(txt).width+12,tx=Math.max(2,Math.min(x-tw/2,r.width-tw-2)),ty=s.dir>0?y2+6:y1-26;
  g.fillStyle=col;old.fillRect.call(g,tx,ty,tw,20);if(next)old.fillRect.call(g,x-.5,s.dir>0?y2:y1-6,1,6);g.fillStyle='#07101f';g.fillText(txt,tx+6,ty+14)}
 $('s').textContent=next?`পরের ক্যান্ডেল: ${next.side}`:live?`এই ক্যান্ডেল: ${live.side}`:'WAIT';$('s').style.color=s?(s.dir>0?G:R):Y;
 $('w').textContent=s?`কেন:\n• ${s.why}\nস্কোর ${s.sc} (লাগে 3)`:`${note||'সিগন্যাল ক্যান্ডেল শেষের ৬ সেকেন্ড আগে'}\n• ${cur.why||'কিছু নেই'}\nস্কোর ${cur.sc} / 3`;
 $('i').style.whiteSpace='pre-line';
 $('i').textContent=`⏱ বাকি ${rem}s | TF ${TF<60?TF+'s':TF/60+'m'} | ক্যান্ডেল ${C.length}\nটাইম: ${src}`+(mode==='LIST'?'\n\n'+a.m.slice(-8).reverse().map(m=>`• ${m[2]} (${n-m[1]} আগে)`).join('\n'):'');
}
let off=0,src='ফোনের ঘড়ি (আন্দাজ)',px,prevRd,cvRem,next,live,note='',manual=0;
const parseRem=s=>{const x=/^0(\d):([0-5]\d)$/.exec(s);return x?x[1]*60+ +x[2]:-1};
function domRem(){for(const e of document.querySelectorAll('div,span')){if(e.childElementCount||el.contains(e))continue;const v=parseRem(e.textContent.trim());if(v>=0&&e.getClientRects().length)return{v,at:Date.now()/1000}}}
hook('fillText',(g,[s])=>{const v=parseRem(String(s));if(v>=0&&g.canvas!==ov)cvRem={v,at:Date.now()/1000}});
btn('SYNC',()=>{off=(Date.now()/1000)%TF;src='SYNC';next=live=0});
btn('TF অটো',b=>{manual={0:30,30:60,60:300,300:15,15:0}[manual];b.textContent=manual?'TF '+(manual<60?manual+'s':manual/60+'m'):'TF অটো';if(manual)TF=manual;next=live=0;prevRd=0;src='ফোনের ঘড়ি (আন্দাজ)'});
btn('লেবেল 60',b=>{N={60:0,0:30,30:60}[N];b.textContent='লেবেল '+(N||'সব');requestAnimationFrame(tick)});
btn('▶ SCAN',()=>{clearInterval(timer);timer=setInterval(()=>requestAnimationFrame(tick),500);requestAnimationFrame(tick)});
btn('■ STOP',()=>{clearInterval(timer);next=live=0});
btn('—',()=>{for(const q of['s','i','w'])$(q).hidden=!$(q).hidden});
document.body.append(ov,el);
W.__SK3={toggle(){const off=el.style.display!=='none';el.style.display=off?'none':'';if(off){clearInterval(timer);next=live=0}}};
})();
