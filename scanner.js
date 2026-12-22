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
  if(!cv){$("#sk-status").textContent=canv.length?"CANVAS BLOCKED":"NO CHART CANVAS";$("#sk-detail").textContent="চার্ট Canvas পড়া বন্ধ। আগে Share Chart Tab চাপুন এবং বর্তমান ট্যাবটি নির্বাচন করে Share দিন।";$("#sk-log").textContent="Bookmarklet সরাসরি cross-origin canvas পড়তে পারে না; tab screen capture অনুমতি প্রয়োজন।";return;}
  src=cv;const r=cv.getBoundingClientRect();sw=cv.width;sh=cv.height;scaleX=r.width/sw;scaleY=r.height/sh;offsetX=r.left;offsetY=r.top;
 }
 try{
  const data=src.getContext("2d",{willReadFrequently:true}).getImageData(0,0,sw,sh).data,sx=Math.max(1,Math.floor(sw/1000)),sy=Math.max(1,Math.floor(sh/700)),cols=[];
  for(let x=0;x<sw;x+=sx){let min=sh,max=0,g=0,rn=0,total=0;for(let y=Math.floor(sh*.08);y<Math.floor(sh*.92);y+=sy){const p=(y*sw+x)*4,R=data[p],G=data[p+1],B=data[p+2],a=data[p+3];if(a<100)continue;const green=G>65&&G>R*1.28&&G>B*1.12,red=R>90&&R>G*1.28&&R>B*1.12;if(green||red){min=Math.min(min,y);max=Math.max(max,y);green?g++:rn++;total++;}}if(total>=3)cols.push({x,min,max,g,rn,total});}
  const groups=[];for(const q of cols){let z=groups[groups.length-1];if(!z||q.x-z.last>sx*4){z={x:q.x,last:q.x,min:q.min,max:q.max,g:q.g,rn:q.rn,total:q.total};groups.push(z);}else{z.last=q.x;z.min=Math.min(z.min,q.min);z.max=Math.max(z.max,q.max);z.g+=q.g;z.rn+=q.rn;z.total+=q.total;}}
  const candles=groups.filter(z=>z.max-z.min>sh*.006&&z.last-z.x<sw*.035);
  if(candles.length<4){$("#sk-status").textContent="NO CANDLES FOUND";$("#sk-detail").textContent="শেয়ার করা দৃশ্যে যথেষ্ট ক্যান্ডেল-রঙ পাওয়া যায়নি। চার্টটি দৃশ্যমান রাখুন।";return;}
  candles.forEach(q=>{const bullish=q.g>=q.rn,x=offsetX+((q.x+q.last)/2)*scaleX,y=offsetY+q.min*scaleY,tag=document.createElement("div");tag.textContent=bullish?"▲":"▼";tag.title="Visual candle-colour estimate only; not a named candlestick pattern";tag.style.cssText="position:fixed;left:"+x+"px;top:"+Math.max(offsetY,y-17)+"px;transform:translateX(-50%);font:bold 12px Arial;color:"+(bullish?"#23e58a":"#ff5c62")+";text-shadow:0 1px 3px #000;pointer-events:none";marks.appendChild(tag);});
  $("#sk-status").textContent="VISUAL CAPTURE ACTIVE";$("#sk-detail").textContent="স্ক্রিনশট থেকে "+candles.length+"টি candle-like shape দেখা গেছে। এগুলো শুধু রঙভিত্তিক মার্কার—Hammer/Engulfing বা OHLC pattern নিশ্চিত নয়।";
  $("#sk-log").textContent="Tab capture সফল। ক্যান্ডেলের রঙভিত্তিক মার্কার বসানো হয়েছে; named pattern শনাক্তকরণ এখনো চালু নয়।";
 }catch(e){$("#sk-status").textContent="CAPTURE READ ERROR";$("#sk-detail").textContent="শেয়ার করা ফ্রেম পড়া যায়নি: "+e.message;}
}
$("#sk-share").onclick=enableCapture;
$("#sk-start").onclick=()=>{running=true;scan();clearInterval(scanTimer);scanTimer=setInterval(()=>{if(running)scan();},2500);};$("#sk-stop").onclick=()=>{running=false;clearInterval(scanTimer);clearMarks();$("#sk-status").textContent="STOPPED";$("#sk-log").textContent="Visual scanning stopped.";};$("#sk-refresh").onclick=()=>running?scan():($("#sk-log").textContent="Start Scan first.");
$("#sk-all").onclick=()=>box.querySelectorAll("input").forEach(x=>x.checked=true);$("#sk-none").onclick=()=>box.querySelectorAll("input").forEach(x=>x.checked=false);$("#sk-open").style.display="none";$("#sk-all").style.display="none";$("#sk-none").style.display="none";$("#sk-open").style.display="none";
$("#sk-close").onclick=()=>{running=false;clearInterval(scanTimer);if(captureStream)captureStream.getTracks().forEach(t=>t.stop());clearMarks();marks.remove();panel.remove();style.remove();delete window[KEY];};
$("#sk-min").onclick=()=>{min=!min;$("#sk-main").style.display=min?"none":"block";$("#sk-min").textContent=min?"Restore":"Minimize";panel.style.width=min?"190px":"340px";};
const h=$("#sk-head");let drag=false,sx=0,sy=0,ox=0,oy=0;h.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;drag=true;sx=e.clientX;sy=e.clientY;const r=panel.getBoundingClientRect();ox=r.left;oy=r.top;h.setPointerCapture(e.pointerId);});h.addEventListener("pointermove",e=>{if(!drag)return;panel.style.left=Math.max(0,ox+e.clientX-sx)+"px";panel.style.top=Math.max(0,oy+e.clientY-sy)+"px";panel.style.right="auto";});h.addEventListener("pointerup",()=>drag=false);
paint();panel.__skCleanup=()=>{running=false;clearInterval(scanTimer);clearMarks();marks.remove();};window[KEY]=panel;
})();