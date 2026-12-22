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
function analyse(C){
 const n=C.length-1,av=C.reduce((s,c)=>s+c.h-c.l,0)/C.length,m=[],lines=[],sw=[];let H,L,dir=0;
 for(let i=1;i<n;i++){const c=C[i],p=C[i-1],j=i-2;
  if(j>=2){const w=C.slice(j-2,j+3),s=C[j];
   if(s.h===Math.max(...w.map(v=>v.h))){m.push(['SWINGS',j,H?(s.h>H.v?'HH':'LH'):'SH',1,B]);H={v:s.h,i:j,t:1};sw.push(H)}
   if(s.l===Math.min(...w.map(v=>v.l))){m.push(['SWINGS',j,L?(s.l>L.v?'HL':'LL'):'SL',0,B]);L={v:s.l,i:j,t:-1};sw.push(L)}}
  for(const s of[H,L]){if(!s||s.used)continue;const k=s.t;
   if((c.c-s.v)*k>0){const ch=dir===-k;lines.push([s.i,i,s.v]);m.push(['SWINGS',i,(k>0?'BREAKOUT ↑ ':'BREAKDOWN ↓ ')+(ch?'CHoCH':'BOS'),k>0,ch?P:k>0?G:R]);dir=k;s.used=1}
   else if(((k>0?c.h:c.l)-s.v)*k>0)m.push(['SWINGS',i,'FAKEOUT',k>0,Y])}
  const body=Math.abs(c.c-c.o),rg=c.h-c.l||1,up=c.h-Math.max(c.o,c.c),dn=Math.min(c.o,c.c)-c.l;
  const add=(t,bull)=>m.push(['BARS',i,t,bull<0,bull>0?G:bull<0?R:Y,bull]);
  if(body<rg*.1)add('Doji',0);else if(dn>body*2&&up<rg*.2)add('Hammer',1);else if(up>body*2&&dn<rg*.2)add('Shooting Star',-1);
  if(p.c<p.o&&c.c>c.o&&c.c>=p.o&&c.o<=p.c&&body>p.o-p.c)add('Bull Engulf',1);
  if(p.c>p.o&&c.c<c.o&&c.c<=p.o&&c.o>=p.c&&body>p.c-p.o)add('Bear Engulf',-1);
 }
 const price=C[n-1].c,z=[];
 for(const above of[true,false]){const cl=[];
  for(const s of sw.filter(s=>above?s.v>price:s.v<=price).sort((a,b)=>Math.abs(a.v-price)-Math.abs(b.v-price))){const q=cl.find(q=>Math.abs(q.v-s.v)<av*.7);if(q){q.n++;q.i=Math.min(q.i,s.i)}else cl.push({v:s.v,i:s.i,n:1,above})}
  z.push(...cl.slice(0,2))}
 return{m,z,lines:lines.slice(-4),av};
}
function signal(C,a){
 const n=C.length-2,c=C[n],why=[];let sc=0;const add=(v,t)=>{sc+=v;why.push(t)};
 const cl=C.slice(0,n+1).map(v=>v.c),ema=p=>cl.reduce((e,v)=>v*2/(p+1)+e*(1-2/(p+1)));
 const t=ema(9)-ema(21);if(t)add(t>0?1:-1,t>0?'আপট্রেন্ড':'ডাউনট্রেন্ড');
 for(const z of a.z)if(Math.abs((z.above?c.h:c.l)-z.v)<a.av*.5)add(z.above?-2:2,z.above?'রেজিস্ট্যান্সে':'সাপোর্টে');
 for(const m of a.m)if(m[1]===n){if(m[5])add(m[5]*1.5,m[2]);if(m[2].startsWith('BREAK'))add(m[3]?2:-2,'ব্রেক');if(m[2]==='FAKEOUT')add(m[3]?-2:2,'ফেকআউট')}
 let up=0,dn=0;for(let i=Math.max(1,n-13);i<=n;i++){const d=cl[i]-cl[i-1];d>0?up+=d:dn-=d}
 const rsi=100*up/(up+dn||1);if(rsi<30)add(1,'Oversold');if(rsi>70)add(-1,'Overbought');
 return{side:sc>=3?'CALL ▲':sc<=-3?'PUT ▼':'WAIT',dir:Math.sign(sc),sc:Math.abs(sc),why:why.join(' + ')};
}
if(typeof document==='undefined'){W.T={fromBoxes,analyse,signal};return}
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
   const C=pixels(g.getImageData(0,0,t.width,t.height).data,t.width,t.height);if(C.length>best.C.length)best={C,r}}catch(e){}}
 if(best.C.length>=20)return best;
 for(const[cv,s]of store){if(!cv.isConnected)continue;const r=cv.getBoundingClientRect();if(r.width<200||r.height<120)continue;
  const kx=r.width/cv.width,ky=r.height/cv.height,C=fromBoxes([...s.values()].map(o=>({x:o.x*kx,w:o.w*kx,t:o.t*ky,b:o.b*ky,k:o.k})));
  if(C.length>best.C.length)best={C,r}}
 return best;
}
const el=document.createElement('div'),ov=document.createElement('canvas'),F='position:fixed;z-index:2147483646;';
ov.style.cssText=F+'pointer-events:none';
el.style.cssText=F+'left:8px;top:60px;width:220px;max-height:85vh;overflow:auto;background:linear-gradient(160deg,#141c33,#0a0f1e);color:#eef2ff;border:1px solid #c9a34e;border-radius:14px;box-shadow:0 8px 30px #000a;font:12px/1.5 system-ui;padding:10px';
el.innerHTML='<div id=h style="cursor:move;touch-action:none;font-weight:700;color:#f0cc73">◆ SKILL SCANNER PRO</div><div id=s style="font-size:20px;font-weight:800;margin:6px 0">—</div><div id=i>SCAN চাপুন</div><div id=b></div>';
const $=q=>el.querySelector('#'+q),h=$('h');
h.onpointerdown=e=>{const x=e.clientX-el.offsetLeft,y=e.clientY-el.offsetTop;h.setPointerCapture(e.pointerId);h.onpointermove=v=>{el.style.left=v.clientX-x+'px';el.style.top=v.clientY-y+'px'};h.onpointerup=()=>h.onpointermove=null};
const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='margin:4px 4px 0 0;padding:5px 8px;border-radius:8px;border:1px solid #33436e;background:#1b2745;color:#eef2ff';b.onclick=()=>f(b);$('b').append(b)};
let mode='FULL',timer,trade,last,wins=0,loss=0,TF=60;const banned=new Set;
for(const k of['FULL','ZONES','SWINGS','BARS','LIST'])btn(k,()=>{mode=k;requestAnimationFrame(tick)});
function draw(C,a,r){
 const d=devicePixelRatio||1;Object.assign(ov.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});ov.width=r.width*d;ov.height=r.height*d;
 if(mode==='LIST')return;const g=ov.getContext('2d');g.scale(d,d);
 const rr=(...v)=>old.fillRect.apply(g,v),used={};
 const tag=(t,x,y,col)=>{g.font='bold 9px system-ui';const w=g.measureText(t).width+8;g.fillStyle='#0a0f1eee';rr(x-w/2,y-9,w,13);g.strokeStyle=col;g.strokeRect(x-w/2,y-9,w,13);g.fillStyle=col;g.fillText(t,x-w/2+4,y+1)};
 if(mode!=='BARS'&&mode!=='SWINGS')for(const z of a.z){const col=z.above?R:G,y=-z.v;g.fillStyle=col+'30';rr(C[z.i].x,y-4,r.width,8);g.fillStyle=col;rr(C[z.i].x,y,r.width,1);tag((z.n>1?'STRONG ':'')+(z.above?'RESISTANCE':'SUPPORT'),r.width-90,y-4,col)}
 if(mode==='ZONES')return;
 if(mode!=='BARS')for(const[i,j,v]of a.lines){g.fillStyle=B;rr(C[i].x,-v,C[j].x-C[i].x,1)}
 for(const[cat,i,t,top,col]of a.m){if(i<C.length-30||(mode!=='FULL'&&mode!==cat))continue;const key=i+':'+!!top,k=used[key]=(used[key]||0)+1;tag(t,C[i].x,top?-C[i].h-6-(k-1)*15:-C[i].l+13*k,col)}
}
function tick(){
 const{C,r}=read();
 if(C.length<20){$('i').textContent=`ক্যান্ডেল ধরা পড়েছে ${C.length}টা। চার্ট একটু সরান বা জুম করুন।`;return}
 const a=analyse(C),sec=Math.floor(Date.now()/1000),into=sec%TF,slot=sec-into;draw(C,a,r);
 if(trade&&slot>trade.slot&&into>=2){const c=C.at(-2),res=(c.c-c.o)*trade.dir;if(res>0)wins++;else if(res<0){loss++;banned.add(trade.why)}last=res>0?'✅ WIN':res<0?'❌ LOSS':'➖ DRAW';trade=0}
 if(!trade&&into>=2&&into<12){const s=signal(C,a);if(s.side!=='WAIT'&&!banned.has(s.why))trade={...s,slot}}
 const s=trade||{side:'WAIT',why:'পরিষ্কার সেটআপ নেই'};
 $('s').textContent=s.side;$('s').style.color=s.dir&&trade?(s.dir>0?G:R):Y;
 $('i').style.whiteSpace='pre-line';
 $('i').textContent=`⏱ ${TF-into}s | ক্যান্ডেল ${C.length}\n${s.why}${trade?'\nস্কোর '+s.sc:''}\nশেষ ফল: ${last||'—'}\nWIN ${wins} | LOSS ${loss} | ${wins+loss?Math.round(100*wins/(wins+loss)):0}%`+(mode==='LIST'?'\n\n'+a.m.slice(-10).reverse().map(m=>`• ${m[2]} (${C.length-1-m[1]} ক্যান্ডেল আগে)`).join('\n'):'');
}
btn('▶ SCAN',()=>{clearInterval(timer);timer=setInterval(()=>requestAnimationFrame(tick),1000);requestAnimationFrame(tick)});
btn('■ STOP',()=>{clearInterval(timer);trade=0});
btn('—',()=>{for(const q of['s','i'])$(q).hidden=!$(q).hidden});
document.body.append(ov,el);
W.__SK3={toggle(){const off=el.style.display!=='none';el.style.display=off?'none':'';if(off){clearInterval(timer);trade=0}}};
})();
