(() => {
  if (window.__SKILL_PREMIUM_READY__) return;
  window.__SKILL_PREMIUM_READY__ = true;

  const state = { running: false, scans: 0, patterns: 0, last: "Waiting for scan", sensitivity: "Balanced", interval: 2200 };
  let panel, markerLayer, logList, countEl, scanEl, statusEl, minimized = false;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  function buildPanel() {
    if (panel && panel.isConnected) return;
    panel = document.createElement("section");
    panel.id = "skill-premium-panel";
    panel.style.cssText = "position:fixed;right:12px;top:90px;width:286px;max-width:calc(100vw - 24px);z-index:2147483647;background:#07130f;color:#eafff4;border:1px solid #1c7550;border-radius:14px;box-shadow:0 12px 38px #0009;font:12px Arial,sans-serif;overflow:hidden;touch-action:pan-y";
    panel.innerHTML = `
      <div id="sk-head" style="display:flex;align-items:center;gap:9px;padding:11px 12px;background:linear-gradient(110deg,#0c3022,#091b14);cursor:move;user-select:none">
        <div style="width:29px;height:29px;border-radius:9px;background:linear-gradient(135deg,#00e58b,#08734f);display:grid;place-items:center;color:#00180d;font-size:16px;font-weight:900">S</div>
        <div style="flex:1"><div style="font-weight:900;letter-spacing:1px;font-size:12px">SKILL SCANNER</div><div style="font-size:9px;color:#70eab2;letter-spacing:1.4px">PREMIUM · LIVE VISUAL</div></div>
        <button id="sk-min" aria-label="Minimize" style="background:#163c2b;color:#baffd9;border:1px solid #286344;border-radius:7px;padding:5px 9px">—</button>
      </div>
      <div id="sk-body" style="padding:11px">
        <div style="display:flex;gap:7px;margin-bottom:10px">
          <div style="flex:1;background:#10251c;border:1px solid #1b4934;border-radius:9px;padding:8px"><div style="font-size:9px;color:#83b99d">SCANS</div><strong id="sk-scans" style="font-size:18px;color:#a7ffd0">0</strong></div>
          <div style="flex:1;background:#10251c;border:1px solid #1b4934;border-radius:9px;padding:8px"><div style="font-size:9px;color:#83b99d">PATTERNS</div><strong id="sk-count" style="font-size:18px;color:#a7ffd0">0</strong></div>
        </div>
        <div id="sk-status" style="padding:8px;border-radius:8px;background:#10251c;color:#8df2b8;margin-bottom:9px">● Ready — press Start Scan</div>
        <div style="display:flex;gap:7px">
          <button id="sk-start" style="flex:1;background:linear-gradient(90deg,#00d982,#00a96b);color:#031b10;border:0;border-radius:8px;padding:10px;font-weight:900">▶ START</button>
          <button id="sk-stop" style="flex:1;background:#1b3029;color:#e2fff0;border:1px solid #315b49;border-radius:8px;padding:10px;font-weight:800">■ STOP</button>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin:11px 0 6px"><b style="font-size:10px;letter-spacing:1px;color:#9fe8c1">DETECTION LOG</b><span style="font-size:9px;color:#6b9e83">LATEST FIRST</span></div>
        <div id="sk-log" style="max-height:130px;overflow:auto;background:#091a13;border:1px solid #1b4934;border-radius:8px;padding:7px;color:#c9f5dc"><div style="color:#70927f">No patterns detected yet.</div></div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:9px"><label for="sk-sens" style="font-size:10px;color:#8eb9a2">SENSITIVITY</label><select id="sk-sens" style="background:#10251c;color:#caffdf;border:1px solid #286344;border-radius:6px;padding:5px;font-size:10px"><option>Conservative</option><option selected>Balanced</option><option>Aggressive</option></select></div>
        <div style="font-size:9px;line-height:1.45;color:#8ca999;margin-top:9px">Visual estimates can be inaccurate. Confirm patterns manually; not a trading signal.</div>
      </div>`;
    document.documentElement.appendChild(panel);
    markerLayer = document.createElement("div");
    markerLayer.id = "skill-premium-markers";
    markerLayer.style.cssText = "position:fixed;inset:0;z-index:2147483646;pointer-events:none";
    document.documentElement.appendChild(markerLayer);
    logList = panel.querySelector("#sk-log"); countEl = panel.querySelector("#sk-count"); scanEl = panel.querySelector("#sk-scans"); statusEl = panel.querySelector("#sk-status");
    panel.querySelector("#sk-start").onclick = startScan;
    panel.querySelector("#sk-stop").onclick = stopScan;
    panel.querySelector("#sk-min").onclick = () => { minimized = !minimized; panel.querySelector("#sk-body").style.display = minimized ? "none" : "block"; panel.querySelector("#sk-min").textContent = minimized ? "+" : "—"; };
    panel.querySelector("#sk-sens").onchange = e => state.sensitivity = e.target.value;
    makeDraggable(panel, panel.querySelector("#sk-head"));
  }

  function makeDraggable(el, handle) {
    let sx=0, sy=0, left=0, top=0, dragging=false;
    const down = e => { if (e.target.closest("button")) return; dragging=true; const p=e.touches?e.touches[0]:e; const r=el.getBoundingClientRect(); sx=p.clientX; sy=p.clientY; left=r.left; top=r.top; e.preventDefault(); };
    const move = e => { if(!dragging)return; const p=e.touches?e.touches[0]:e; el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,left+p.clientX-sx))+"px"; el.style.top=Math.max(0,Math.min(innerHeight-45,top+p.clientY-sy))+"px"; el.style.right="auto"; };
    const up=()=>dragging=false;
    handle.addEventListener("mousedown",down); handle.addEventListener("touchstart",down,{passive:false});
    document.addEventListener("mousemove",move); document.addEventListener("touchmove",move,{passive:false});
    document.addEventListener("mouseup",up); document.addEventListener("touchend",up);
  }

  function updateStatus(s) { if(statusEl) statusEl.textContent = s; }
  function addStructure(candles) {
    if(candles.length<7)return[]; const highs=[],lows=[];
    for(let i=2;i<candles.length-2;i++){const q=candles[i];if(q.top<candles[i-1].top&&q.top<candles[i-2].top&&q.top<=candles[i+1].top&&q.top<=candles[i+2].top)highs.push({i,y:q.top});if(q.bottom>candles[i-1].bottom&&q.bottom>candles[i-2].bottom&&q.bottom>=candles[i+1].bottom&&q.bottom>=candles[i+2].bottom)lows.push({i,y:q.bottom});}
    const marks=[];for(let j=1;j<highs.length;j++)marks.push({i:highs[j].i,name:highs[j].y<highs[j-1].y?"HH":"LH",dir:0,y:highs[j].y});for(let j=1;j<lows.length;j++)marks.push({i:lows[j].i,name:lows[j].y>lows[j-1].y?"HL":"LL",dir:0,y:lows[j].y});
    let trend="range",lastHigh=highs[highs.length-1],lastLow=lows[lows.length-1];for(let i=0;i<candles.length;i++){const q=candles[i];if(lastHigh&&i>lastHigh.i&&q.top<lastHigh.y){marks.push({i,name:trend==="down"?"BOS":"CHoCH",dir:-1,y:q.top});trend="down";lastHigh=null;}if(lastLow&&i>lastLow.i&&q.bottom>lastLow.y){marks.push({i,name:trend==="up"?"BOS":"CHoCH",dir:1,y:q.bottom});trend="up";lastLow=null;}}return marks;
  }
  function startScan() { buildPanel(); state.running=true; updateStatus("● Live scan running"); chrome.runtime.sendMessage({type:"SKILL_START"}).catch(()=>updateStatus("Capture API unavailable in this browser")); }
  function stopScan() { state.running=false; chrome.runtime.sendMessage({type:"SKILL_STOP"}).catch(()=>{}); if(markerLayer)markerLayer.replaceChildren(); updateStatus("■ Scan stopped"); }

  function addLog(name, dir) {
    if(!logList)return;
    const item=document.createElement("div"); item.style.cssText="display:flex;justify-content:space-between;gap:8px;padding:6px 3px;border-bottom:1px solid #183326";
    const tone=dir===1?"#55f0a3":dir===-1?"#ff8b91":"#ffe29a";
    item.innerHTML="<span>"+esc(name)+"</span><b style='color:"+tone+"'>"+(dir===1?"BULLISH":dir===-1?"BEARISH":"NEUTRAL")+"</b>";
    if(logList.firstChild&&logList.firstChild.textContent==="No patterns detected yet.")logList.replaceChildren();
    logList.prepend(item); while(logList.children.length>12)logList.lastChild.remove();
  }

  function analyse(dataUrl) {
    buildPanel();
    const im=new Image();
    im.onload=()=>{
      try {
        const c=document.createElement("canvas"); c.width=im.width; c.height=im.height;
        const ctx=c.getContext("2d",{willReadFrequently:true}); ctx.drawImage(im,0,0);
        const W=c.width,H=c.height,d=ctx.getImageData(0,0,W,H).data;
        const xs=Math.max(1,Math.floor(W/1600)),ys=Math.max(1,Math.floor(H/1200)),x0=Math.floor(W*.015),x1=Math.floor(W*.855),y0=Math.floor(H*.09),y1=Math.floor(H*.91);
        const colAt=(x,y)=>{const k=(y*W+x)*4,R=d[k],G=d[k+1],B=d[k+2];const green=G>85&&G>R*1.35&&G>B*1.12&&G-R>35;const red=R>125&&R>G*1.45&&R>B*1.35&&R-G>55;return green?1:red?-1:0;};
        let cols=[];
        for(let x=x0;x<x1;x+=xs){let arr=[],g=0,r=0;for(let y=y0;y<y1;y+=ys){const z=colAt(x,y);if(z){arr.push(y);z===1?g++:r++;}}if(arr.length>=3)cols.push({x,ys:arr,dir:g>=r?1:-1});}
        let groups=[];for(const p of cols){let q=groups[groups.length-1];if(!q||p.x-q.right>xs*3||q.dir!==p.dir){q={left:p.x,right:p.x,points:[],dir:p.dir};groups.push(q);}q.right=p.x;q.points.push(...p.ys);}
        groups=groups.filter(q=>q.right-q.left<Math.max(22,W*.022)&&q.points.length>=7);
        const candles=groups.map(q=>{const sorted=q.points.sort((a,b)=>a-b),top=sorted[0],bottom=sorted[sorted.length-1],hist=new Map();for(const p of cols.filter(v=>v.x>=q.left&&v.x<=q.right))for(const y of p.ys){const b=Math.round(y/ys)*ys;hist.set(b,(hist.get(b)||0)+1);}const threshold=Math.max(2,Math.floor((q.right-q.left+1)/xs*.48));const by=[...hist].filter(v=>v[1]>=threshold).map(v=>v[0]);const bt=by.length?Math.min(...by):top,bb=by.length?Math.max(...by):bottom;return{x:(q.left+q.right)/2,top,bottom,bt,bb,body:Math.max(ys,bb-bt),upper:Math.max(0,bt-top),lower:Math.max(0,bottom-bb),dir:q.dir,range:Math.max(ys,bottom-top)};});
        const hits=[];const add=(i,n,d)=>hits.push({i,n,d});const minBody=state.sensitivity==="Conservative"?.18:state.sensitivity==="Aggressive"?.10:.14;
        for(let i=0;i<candles.length;i++){const q=candles[i],u=q.upper/q.body,l=q.lower/q.body,b=q.body/q.range;
          if(b<minBody)add(i,"Doji",0);
          if(l>2&&u<.7&&b<.5)add(i,"Hammer",1);
          if(u>2&&l<.7&&b<.5)add(i,q.dir===1?"Inverted Hammer":"Shooting Star",q.dir===1?1:-1);
          if(b>.88&&u<.15&&l<.15)add(i,"Marubozu",q.dir);
          if(i){const p=candles[i-1];if(q.dir===1&&p.dir===-1&&q.bt<=p.bt&&q.bb>=p.bb)add(i,"Bullish Engulfing",1);if(q.dir===-1&&p.dir===1&&q.bt<=p.bt&&q.bb>=p.bb)add(i,"Bearish Engulfing",-1);if(q.top>=p.top&&q.bottom<=p.bottom)add(i,"Inside Bar",q.dir);if(q.top<=p.top&&q.bottom>=p.bottom)add(i,"Outside Bar",q.dir);}
          if(i>=2){const a=candles[i-2],m=candles[i-1];if(a.dir===-1&&m.body/m.range<.4&&q.dir===1&&q.bt<=(a.bt+a.bb)/2)add(i,"Morning Star",1);if(a.dir===1&&m.body/m.range<.4&&q.dir===-1&&q.bb>=(a.bt+a.bb)/2)add(i,"Evening Star",-1);if(a.dir===1&&m.dir===1&&q.dir===1)add(i,"Three White Soldiers",1);if(a.dir===-1&&m.dir===-1&&q.dir===-1)add(i,"Three Black Crows",-1);}
        }
        const unique=[...new Map(hits.map(h=>[h.i+"|"+h.n,h])).values()];
        const structure=addStructure(candles); markerLayer.replaceChildren(); const sx=innerWidth/W,sy=innerHeight/H;
        unique.concat(structure).forEach(h=>{const q=candles[h.i];if(!q)return;const el=document.createElement("div");el.textContent=h.n;const color=h.d===1?"#55f0a3":h.d===-1?"#ff8b91":"#ffe29a";const yy=h.y!==undefined?h.y:(h.d===1?q.bottom+4:q.top-19);el.style.cssText="position:fixed;left:"+(q.x*sx)+"px;top:"+Math.max(3,yy*sy)+"px;transform:translateX(-50%);padding:3px 5px;border-radius:5px;background:#07130fee;border:1px solid "+color+";color:"+color+";font:bold 10px Arial;white-space:nowrap";markerLayer.appendChild(el);addLog(h.n,h.d);});
        state.scans++;state.patterns+=unique.length+structure.length;scanEl.textContent=state.scans;countEl.textContent=state.patterns;
        updateStatus("● Scan complete · "+candles.length+" candles · "+(unique.length+structure.length)+" labels");
      } catch(e){updateStatus("Could not read chart image");}
    };
    im.onerror=()=>updateStatus("Screenshot could not be loaded");
    im.src=dataUrl;
  }

  chrome.runtime.onMessage.addListener(m=>{
    if(m.type==="SKILL_FRAME"){ state.running=true; analyse(m.dataUrl); }
    if(m.type==="SKILL_STOPPED"){state.running=false;updateStatus("■ Scan stopped");}
    if(m.type==="SKILL_ERROR"){state.running=false;updateStatus("Capture failed: "+m.message);}
  });
  buildPanel();
})();