(() => {
const KEY="__SKILL_MARKET_SCANNER__";
if(window[KEY]){window[KEY].__skCleanup?.();window[KEY].remove();delete window[KEY];return;}
const cats=[
["Market Structure","HH, HL, LH, LL, BOS, CHoCH, MSS, Uptrend, Downtrend, Sideways, Range"],
["Support & Resistance","Support, Resistance, Strong/Minor S/R, Horizontal/Dynamic S/R, Zones, PDH, PDL, PWH, PWL"],
["Breakout & Breakdown","Bull/Bear Breakout, Breakdown, Fakeout, False Breakout, Retest, Confirmation, Failure, Bull/Bear Trap, Range/Momentum Breakout"],
["Candlestick Patterns","Doji, Hammer, Inverted Hammer, Shooting Star, Bull/Bear Engulfing, Morning/Evening Star, Three Soldiers/Crows, Pin Bar, Inside/Outside Bar, Marubozu, Tweezer"],
["SMC","Order Block, Bull/Bear OB, FVG, Imbalance, Liquidity Zone/Sweep, BSL, SSL, Inducement, Mitigation/Breaker Block, Premium/Discount, EQH, EQL"],
["Technical Indicators","RSI, MACD, EMA20/50/200, SMA, Bollinger Bands, Stochastic, ATR, ADX, VWAP, Ichimoku"],
["Volume Analysis","Volume Spike/Breakout, Buying/Selling Pressure, Volume Divergence, Accumulation, Distribution, Volume Confirmation"],
["Divergence","Regular/Hidden Bullish/Bearish, RSI Divergence, MACD Divergence"],
["Fibonacci","Retracement, Extension, 0.236, 0.382, 0.500, 0.618, 0.786, Golden Zone"],
["Risk & Trade Setup","Entry, Stop Loss, Take Profit, Risk-to-Reward, Position Sizing, Risk %, Trailing SL, Break-even, Reversal Point, Invalidation"],
["Market Conditions","High/Low Volatility, Consolidation, Bull/Bear Momentum, Overbought/Oversold, News Volatility, Sessions, Price Rejection"]];
const panel=document.createElement("aside");panel.id="skill-market-scanner";
panel.style.cssText="position:fixed;z-index:2147483647;top:70px;right:12px;width:245px;max-width:calc(100vw - 20px);max-height:calc(100vh - 90px);overflow:hidden;background:#101820;color:#eaf2f5;border:1px solid #36515a;border-radius:13px;box-shadow:0 12px 40px #0009;font:12px/1.35 Arial,sans-serif";
const style=document.createElement("style");style.textContent="#skill-market-scanner button{cursor:pointer;border:0;border-radius:7px;padding:7px 9px;background:#263b43;color:#eef}#skill-market-scanner .primary{background:#08794e}#skill-market-scanner .muted{color:#a9bbc2}#skill-market-scanner details{border-top:1px solid #263941;padding:8px 0}#skill-market-scanner summary{cursor:pointer;font-weight:bold}#skill-market-scanner label{display:inline-flex;gap:6px;align-items:center;margin:5px}#skill-market-scanner input{accent-color:#23c982}";
panel.innerHTML='<header id="sk-head" style="position:sticky;top:0;background:#142b25;padding:11px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #315747;z-index:2;touch-action:none;cursor:move"><b style="color:#6df0ad">SKILL MARKET SCANNER</b><span><button id="sk-min">Minimize</button> <button id="sk-close">×</button></span></header><main id="sk-main" style="padding:10px"><div style="background:#1c3038;padding:8px;border-radius:7px;display:flex;justify-content:space-between"><b>Data status</b><b id="sk-status" style="color:#ffc66d">WAITING FOR OHLC</b></div><p id="sk-detail" class="muted">Actual candle data not verified. No signals will be fabricated.</p><div style="display:flex;gap:5px;margin:8px 0"><button id="sk-share">Share Chart Tab</button><button class="primary" id="sk-start">Start Scan</button><button id="sk-stop">Stop</button><button id="sk-refresh">Refresh Scan</button></div><b>Display Mode</b><div id="sk-modes" style="display:flex;gap:4px;margin:7px 0;flex-wrap:wrap"></div><div><label><input type="checkbox" id="sk-dir" checked>Direction</label><label><input type="checkbox" id="sk-mark" checked>Chart Markings</label><label><input type="checkbox" id="sk-alert">Instant Alerts</label></div><label>Sensitivity <select id="sk-sens"><option>Low</option><option selected>Medium</option><option>High</option></select></label><div style="margin:8px 0"><button id="sk-all">Enable All</button> <button id="sk-none">Disable All</button> <button id="sk-open">Expand Categories</button></div><section id="sk-cats"></section><div style="background:#1c3038;padding:8px;border-radius:7px;margin-top:8px"><b>Analysis / Data Quality</b><p id="sk-log" class="muted">No verified candles available.</p></div></main>';
document.body.appendChild(style);document.body.appendChild(panel);
const $=s=>panel.querySelector(s);let running=false,min=false,mode="FULL";
["FULL","ZONES","SWINGS","BARS","LIST"].forEach(m=>{const b=document.createElement("button");b.textContent=m;b.onclick=()=>{mode=m;paint();};$("#sk-modes").appendChild(b);});
function paint(){$("#sk-modes").querySelectorAll("button").forEach(b=>b.style.background=b.textContent===mode?"#08794e":"#263b43");}
const box=$("#sk-cats");box.style.display="none";cats.forEach((c,i)=>{const d=document.createElement("details");d.open=true;const s=document.createElement("summary");const l=document.createElement("label");const cb=document.createElement("input");cb.type="checkbox";cb.checked=true;cb.dataset.cat=i;l.appendChild(cb);l.appendChild(document.createTextNode(c[0]));s.appendChild(l);d.appendChild(s);const p=document.createElement("p");p.className="muted";p.style.margin="5px 0 0 24px";p.textContent=c[1];d.appendChild(p);box.appendChild(d);});
let scanTimer=null,marks=document.createElement("div");marks.id="sk-visual-marks";marks.style.cssText="position:fixed;inset:0;z-index:2147483000;pointer-events:none";document.body.appendChild(marks);
function clearMarks(){marks.innerHTML="";}
let captureStream=null,captureVideo=null,captureCanvas=document.createElement("canvas"),captureCtx=captureCanvas.getContext("2d",{willReadFrequently:true});
async function enableCapture(){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){$("#sk-status").textContent="SCREEN CAPTURE UNAVAILABLE";$("#sk-detail").textContent="এই ব্রাউজারে ট্যাব শেয়ারিং API পাওয়া যায়নি।";return;}
 try{
  if(captureStream)captureStream.getTracks().forEach(t=>t.stop());
  captureStream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:10},audio:false});
  captureVideo=document.createElement("video");captureVideo.muted=true;captureVideo.playsInline=true;captureVideo.srcObject=captureStream;await captureVideo.play();
  captureStream.getVideoTracks()[0].addEventListener("ended",()=>{captureStream=null;captureVideo=null;$("#sk-status").textContent="SCREEN SHARE ENDED";});
  $("#sk-status").textContent="SCREEN SHARE READY";$("#sk-detail").textContent="শেয়ার করা ট্যাবের দৃশ্যমান ছবি থেকে ক্যান্ডেল-রঙ শনাক্ত করা হবে। চার্টের নাম/প্যাটার্ন এখনো নিশ্চিত OHLC নয়।";
  if(running)scan();
 }catch(e){$("#sk-status").textContent="SCREEN SHARE CANCELLED";$("#sk-detail").textContent="স্ক্রিন/ট্যাব শেয়ার করার অনুমতি দেওয়া হয়নি।";}
}
function scan(){
 clearMarks();
 let src=null,sw=0,sh=0,scaleX=1,scaleY=1,offsetX=0,offsetY=0;
 if(captureVideo&&captureVideo.readyState>=2){
  sw=captureVideo.videoWidth;sh=captureVideo.videoHeight;if(!sw||!sh)return;
  captureCanvas.width=sw;captureCanvas.height=sh;captureCtx.drawImage(captureVideo,0,0,sw,sh);src=captureCanvas;
  scaleX=innerWidth/sw;scaleY=innerHeight/sh;
 }else{
  const canv=[...document.querySelectorAll("canvas")].filter(x=>{const r=x.getBoundingClientRect();return r.width>250&&r.height>130&&r.bottom>0&&r.top<innerHeight;}).sort((a,b)=>b.width*b.height-a.width*a.height);
  let cv=null;for(const x of canv){try{x.getContext("2d",{willReadFrequently:true}).getImageData(0,0,2,2);cv=x;break;}catch(e){}}
  if(!cv){$("#sk-status").textContent=canv.length?"CANVAS BLOCKED":"NO CHART CANVAS";$("#sk-detail").textContent="আগে Share Chart Tab চাপুন এবং চার্ট ট্যাবটি শেয়ার করুন।";$("#sk-log").textContent="চার্টের ছবি পাওয়া যায়নি; কোনো অনুমানভিত্তিক সিগন্যাল দেখানো হয়নি।";return;}
  src=cv;const r=cv.getBoundingClientRect();sw=cv.width;sh=cv.height;scaleX=r.width/sw;scaleY=r.height/sh;offsetX=r.left;offsetY=r.top;
 }
 try{
  const data=src.getContext("2d",{willReadFrequently:true}).getImageData(0,0,sw,sh).data;
  const rgb=(x,y)=>{const p=(Math.max(0,Math.min(sh-1,y))*sw+Math.max(0,Math.min(sw-1,x)))*4;return [data[p],data[p+1],data[p+2],data[p+3]]};
  const classify=(x,y)=>{const [R,G,B,A]=rgb(x,y);if(A<100)return 0;if(G>65&&G>R*1.25&&G>B*1.12)return 1;if(R>90&&R>G*1.25&&R>B*1.12)return -1;return 0;};
  const step=Math.max(1,Math.floor(sw/1200)),yStep=Math.max(1,Math.floor(sh/900)),x0=Math.floor(sw*.07),x1=Math.floor(sw*.88),y0=Math.floor(sh*.12),y1=Math.floor(sh*.94);
  let runs=[];
  for(let x=x0;x<x1;x+=step){
   let y=y0;
   while(y<y1){
    const col=classify(x,y);if(!col){y+=yStep;continue;}
    let top=y,bot=y,ct=0,yy=y;
    while(yy<y1&&classify(x,yy)===col){bot=yy;ct++;yy+=yStep;}
    if(ct>=2&&bot-top>=Math.max(3,sh*.004))runs.push({x,top,bot,col});
    y=Math.max(yy,y+yStep);
   }
  }
  // Merge vertical body runs seen across neighboring columns into individual candle bodies.
  let bodies=[];
  runs.sort((a,b)=>a.x-b.x||a.top-b.top);
  for(const r of runs){
   let hit=null;
   for(let j=bodies.length-1;j>=0;j--){const q=bodies[j];if(r.x-q.right>step*3)break;if(q.col===r.col&&Math.abs((q.top+q.bot)/2-(r.top+r.bot)/2)<Math.max(5,sh*.025)&&r.x<=q.right+step*3){hit=q;break;}}
   if(hit){hit.left=Math.min(hit.left,r.x);hit.right=Math.max(hit.right,r.x);hit.top=Math.min(hit.top,r.top);hit.bot=Math.max(hit.bot,r.bot);hit.samples++;}
   else bodies.push({left:r.x,right:r.x,top:r.top,bot:r.bot,col:r.col,samples:1});
  }
  bodies=bodies.filter(q=>q.samples>=2&&q.right-q.left<sw*.035&&q.bot-q.top>sh*.004).sort((a,b)=>a.left-b.left);
  // Estimate each wick by searching same-colour pixels just above/below the body.
  const candles=[];
  for(const q of bodies){
   const cx=Math.round((q.left+q.right)/2),bodyH=q.bot-q.top+1;
   let hi=q.top,lo=q.bot,found=0;
   for(let y=q.top-yStep;y>=y0;y-=yStep){let ok=0;for(let dx=-Math.max(1,Math.floor((q.right-q.left)/2));dx<=Math.max(1,Math.floor((q.right-q.left)/2));dx++)if(classify(cx+dx,y)===q.col)ok++;if(ok){hi=y;found++;}else if(found>1)break;}
   found=0;
   for(let y=q.bot+yStep;y<y1;y+=yStep){let ok=0;for(let dx=-Math.max(1,Math.floor((q.right-q.left)/2));dx<=Math.max(1,Math.floor((q.right-q.left)/2));dx++)if(classify(cx+dx,y)===q.col)ok++;if(ok){lo=y;found++;}else if(found>1)break;}
   const upper=q.top-hi,lower=lo-q.bot;
   candles.push({x:cx,left:q.left,right:q.right,top:hi,bottom:lo,bodyTop:q.top,bodyBottom:q.bot,body:bodyH,upper,lower,col:q.col,range:lo-hi});
  }
  if(candles.length<5){$("#sk-status").textContent="CANDLES NOT CLEAR";$("#sk-detail").textContent="স্ক্রিনশটে পর্যাপ্ত আলাদা ক্যান্ডেল শনাক্ত হয়নি। চার্ট জুম/দৃশ্যমানতা ঠিক করে আবার Scan করুন।";$("#sk-log").textContent="Detected candle bodies: "+candles.length+"; কোনো অনুমানভিত্তিক নাম দেখানো হয়নি.";return;}
  const signals=[];
  const add=(i,name,side)=>signals.push({i,name,side});
  const bodyFrac=c=>c.body/Math.max(1,c.range),bull=c=>c.col===1;
  for(let i=0;i<candles.length;i++){
   const c=candles[i],bf=bodyFrac(c),up=c.upper/Math.max(1,c.body),dn=c.lower/Math.max(1,c.body);
   if(bf<.12)add(i,"Doji","neutral");
   if(dn>=c.body*2.1&&up<Math.max(3,c.body*.7)&&bf<.48)add(i,"Hammer",bull(c)?"bull":"bear");
   if(up>=c.body*2.1&&dn<Math.max(3,c.body*.7)&&bf<.48)add(i,bull(c)?"Inverted Hammer":"Shooting Star",bull(c)?"bull":"bear");
   if(bf>.88&&up< c.body*.12&&dn<c.body*.12)add(i,"Marubozu",bull(c)?"bull":"bear");
   if(i>0){
    const p=candles[i-1],pTop=Math.min(p.bodyTop,p.bodyBottom),pBot=Math.max(p.bodyTop,p.bodyBottom),cTop=Math.min(c.bodyTop,c.bodyBottom),cBot=Math.max(c.bodyTop,c.bodyBottom);
    if(bull(c)&&!bull(p)&&cTop<=pTop&&cBot>=pBot)add(i,"Bullish Engulfing","bull");
    if(!bull(c)&&bull(p)&&cTop<=pTop&&cBot>=pBot)add(i,"Bearish Engulfing","bear");
    if(c.top>=p.top&&c.bottom<=p.bottom)add(i,"Inside Bar",bull(c)?"bull":"bear");
    if(c.top<=p.top&&c.bottom>=p.bottom)add(i,"Outside Bar",bull(c)?"bull":"bear");
    if(Math.abs(c.top-p.top)<Math.max(3,sh*.006))add(i,"Tweezer Top","bear");
    if(Math.abs(c.bottom-p.bottom)<Math.max(3,sh*.006))add(i,"Tweezer Bottom","bull");
   }
   if(i>=2){
    const a=candles[i-2],m=candles[i-1],prev=candles[i-2];
    const midA=(a.bodyTop+a.bodyBottom)/2,midC=(c.bodyTop+c.bodyBottom)/2;
    if(!bull(a)&&bodyFrac(m)<.35&&bull(c)&&midC<midA)add(i,"Morning Star","bull");
    if(bull(a)&&bodyFrac(m)<.35&&!bull(c)&&midC>midA)add(i,"Evening Star","bear");
    if(bull(a)&&bull(m)&&bull(c)&&m.body>=a.body*.7&&c.body>=m.body*.7)add(i,"Three White Soldiers","bull");
    if(!bull(a)&&!bull(m)&&!bull(c)&&m.body>=a.body*.7&&c.body>=m.body*.7)add(i,"Three Black Crows","bear");
   }
  }
  // Basic visible swing structure labels; avoid printing labels for unconfirmed non-price indicators.
  const pivots=[];
  for(let i=2;i<candles.length-2;i++){
   const q=candles[i],near=candles.slice(i-2,i+3);
   if(q.top===Math.min(...near.map(z=>z.top)))pivots.push({i,kind:"H",v:q.top});
   if(q.bottom===Math.max(...near.map(z=>z.bottom)))pivots.push({i,kind:"L",v:q.bottom});
  }
  let lastH=null,lastL=null;
  for(const p of pivots){if(p.kind==="H"){if(lastH)add(p.i,p.v<lastH.v?"LH":"HH",p.v<lastH.v?"bear":"bull");lastH=p;}else{if(lastL)add(p.i,p.v>lastL.v?"HL":"LL",p.v>lastL.v?"bull":"bear");lastL=p;}}
  const unique=[];const seen=new Set();
  for(const s of signals){const k=s.i+"|"+s.name;if(!seen.has(k)){seen.add(k);unique.push(s);}}
  unique.forEach(s=>{
   const q=candles[s.i],x=offsetX+q.x*scaleX,y=offsetY+(s.side==="bull"?q.bottom+5:s.side==="bear"?q.top-20:q.top-12)*scaleY;
   const tag=document.createElement("div");tag.textContent=s.name;tag.style.cssText="position:fixed;left:"+x+"px;top:"+Math.max(0,y)+"px;transform:translateX(-50%);padding:2px 4px;border-radius:4px;background:#101820e8;color:"+(s.side==="bull"?"#46ed9b":s.side==="bear"?"#ff7777":"#ffe08a")+";font:bold 10px Arial;white-space:nowrap;border:1px solid currentColor;pointer-events:none";marks.appendChild(tag);
  });
  $("#sk-status").textContent="VISUAL CANDLE SCAN";
  $("#sk-detail").textContent=candles.length+"টি ক্যান্ডেল পড়া হয়েছে; "+unique.length+"টি সম্ভাব্য প্যাটার্ন/সুইং লেবেল পাওয়া গেছে।";
  $("#sk-log").textContent="দৃশ্যমান Body ও Wick থেকে ক্যান্ডেল প্যাটার্ন এবং swing labels খোঁজা হয়েছে। RSI/MACD/Volume/Fibonacci/SMC-এর মতো তথ্য ছবিতে যথেষ্ট না থাকলে সেগুলো দেখানো হবে না।";
 }catch(e){$("#sk-status").textContent="IMAGE ANALYSIS ERROR";$("#sk-detail").textContent="স্ক্রিনশট বিশ্লেষণ করা যায়নি: "+e.message;}
}
$("#sk-share").onclick=enableCapture;
$("#sk-start").onclick=()=>{running=true;scan();clearInterval(scanTimer);scanTimer=setInterval(()=>{if(running)scan();},2500);};$("#sk-stop").onclick=()=>{running=false;clearInterval(scanTimer);clearMarks();$("#sk-status").textContent="STOPPED";$("#sk-log").textContent="Visual scanning stopped.";};$("#sk-refresh").onclick=()=>running?scan():($("#sk-log").textContent="Start Scan first.");
$("#sk-all").onclick=()=>box.querySelectorAll("input").forEach(x=>x.checked=true);$("#sk-none").onclick=()=>box.querySelectorAll("input").forEach(x=>x.checked=false);$("#sk-open").style.display="none";$("#sk-all").style.display="none";$("#sk-none").style.display="none";$("#sk-open").style.display="none";
$("#sk-close").onclick=()=>{running=false;clearInterval(scanTimer);if(captureStream)captureStream.getTracks().forEach(t=>t.stop());clearMarks();marks.remove();panel.remove();style.remove();delete window[KEY];};
$("#sk-min").onclick=()=>{min=!min;$("#sk-main").style.display=min?"none":"block";$("#sk-min").textContent=min?"Restore":"Minimize";panel.style.width=min?"190px":"340px";};
const h=$("#sk-head");let drag=false,sx=0,sy=0,ox=0,oy=0;h.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;drag=true;sx=e.clientX;sy=e.clientY;const r=panel.getBoundingClientRect();ox=r.left;oy=r.top;h.setPointerCapture(e.pointerId);});h.addEventListener("pointermove",e=>{if(!drag)return;panel.style.left=Math.max(0,ox+e.clientX-sx)+"px";panel.style.top=Math.max(0,oy+e.clientY-sy)+"px";panel.style.right="auto";});h.addEventListener("pointerup",()=>drag=false);
paint();panel.__skCleanup=()=>{running=false;clearInterval(scanTimer);clearMarks();marks.remove();};window[KEY]=panel;
})();