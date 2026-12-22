(()=>{if(window.__SKILL_EXTENSION_READY__)return;window.__SKILL_EXTENSION_READY__=true;let layer=null,lastCount=0;
function ensure(){if(layer?.isConnected)return;layer=document.createElement("div");layer.id="skill-extension-markers";layer.style.cssText="position:fixed;inset:0;z-index:2147483646;pointer-events:none";document.documentElement.appendChild(layer);}
function label(x,y,text,color){const e=document.createElement("div");e.textContent=text;e.style.cssText="position:fixed;left:"+x+"px;top:"+Math.max(3,y)+"px;transform:translateX(-50%);padding:2px 4px;border-radius:4px;background:#101820ed;border:1px solid "+color+";color:"+color+";font: bold 10px Arial;white-space:nowrap;pointer-events:none";layer.appendChild(e);}
function analyse(dataUrl){
 ensure();layer.replaceChildren();const im=new Image();
 im.onload=()=>{try{
 const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(im,0,0);const W=c.width,H=c.height,d=ctx.getImageData(0,0,W,H).data;
 const xStep=Math.max(1,Math.floor(W/1400)),yStep=Math.max(1,Math.floor(H/1000)),x0=Math.floor(W*.09),x1=Math.floor(W*.89),y0=Math.floor(H*.16),y1=Math.floor(H*.91);
 const colAt=(x,y)=>{const k=(y*W+x)*4,R=d[k],G=d[k+1],B=d[k+2];if(G>65&&G>R*1.24&&G>B*1.1)return 1;if(R>85&&R>G*1.24&&R>B*1.1)return -1;return 0;};
 let columns=[];
 for(let x=x0;x<x1;x+=xStep){let ys=[],green=0,red=0;for(let y=y0;y<y1;y+=yStep){const z=colAt(x,y);if(z){ys.push(y);z===1?green++:red++;}}if(ys.length>=3)columns.push({x,ys,dir:green>=red?1:-1});}
 let groups=[];for(const p of columns){let q=groups[groups.length-1];if(!q||p.x-q.right>xStep*3||q.dir!==p.dir){q={left:p.x,right:p.x,points:[],dir:p.dir};groups.push(q);}q.right=p.x;q.points.push(...p.ys);}
 groups=groups.filter(q=>q.right-q.left<W*.025&&q.points.length>=6);
 const candles=groups.map(q=>{const ys=q.points.sort((a,b)=>a-b),top=ys[0],bottom=ys[ys.length-1],hist=new Map();for(const x of columns.filter(p=>p.x>=q.left&&p.x<=q.right)){for(const y of x.ys){const band=Math.round(y/yStep)*yStep;hist.set(band,(hist.get(band)||0)+1);}}const threshold=Math.max(1,Math.floor((q.right-q.left+1)/xStep*.42));const bodyYs=[...hist].filter(([y,n])=>n>=threshold).map(([y])=>y);let bodyTop=bodyYs.length?Math.min(...bodyYs):top,bodyBottom=bodyYs.length?Math.max(...bodyYs):bottom;if(bodyBottom<bodyTop){bodyTop=top;bodyBottom=bottom;}const body=Math.max(yStep,bodyBottom-bodyTop),range=Math.max(yStep,bottom-top);return {x:(q.left+q.right)/2,top,bottom,bodyTop,bodyBottom,body,upper:Math.max(0,bodyTop-top),lower:Math.max(0,bottom-bodyBottom),dir:q.dir,range};});
 const found=[];
 const add=(i,name,dir)=>found.push({i,name,dir});
 const frac=q=>q.body/q.range;
 for(let i=0;i<candles.length;i++){const q=candles[i],u=q.upper/q.body,l=q.lower/q.body,b=frac(q);
 if(b<.14)add(i,"Doji",0);
 if(l>2&&u<.7&&b<.5)add(i,"Hammer",1);
 if(u>2&&l<.7&&b<.5)add(i,q.dir===1?"Inverted Hammer":"Shooting Star",q.dir===1?1:-1);
 if(b>.88&&u<.15&&l<.15)add(i,"Marubozu",q.dir);
 if(i){const p=candles[i-1];if(q.dir===1&&p.dir===-1&&q.bodyTop<=p.bodyTop&&q.bodyBottom>=p.bodyBottom)add(i,"Bullish Engulfing",1);if(q.dir===-1&&p.dir===1&&q.bodyTop<=p.bodyTop&&q.bodyBottom>=p.bodyBottom)add(i,"Bearish Engulfing",-1);if(q.top>=p.top&&q.bottom<=p.bottom)add(i,"Inside Bar",q.dir);if(q.top<=p.top&&q.bottom>=p.bottom)add(i,"Outside Bar",q.dir);if(Math.abs(q.top-p.top)<=yStep*2)add(i,"Tweezer Top",-1);if(Math.abs(q.bottom-p.bottom)<=yStep*2)add(i,"Tweezer Bottom",1);}
 if(i>=2){const a=candles[i-2],m=candles[i-1];if(a.dir===-1&&frac(m)<.4&&q.dir===1&&q.bodyTop<=(a.bodyTop+a.bodyBottom)/2)add(i,"Morning Star",1);if(a.dir===1&&frac(m)<.4&&q.dir===-1&&q.bodyBottom>=(a.bodyTop+a.bodyBottom)/2)add(i,"Evening Star",-1);if(a.dir===1&&m.dir===1&&q.dir===1&&m.body>=a.body*.7&&q.body>=m.body*.7)add(i,"Three White Soldiers",1);if(a.dir===-1&&m.dir===-1&&q.dir===-1&&m.body>=a.body*.7&&q.body>=m.body*.7)add(i,"Three Black Crows",-1);}
 }
 const unique=[];const seen=new Set();for(const a of found){const k=a.i+"|"+a.name;if(!seen.has(k)){seen.add(k);unique.push(a);}}
 const sx=innerWidth/W,sy=innerHeight/H;for(const a of unique){const q=candles[a.i];label(q.x*sx,(a.dir===1?q.bottom+4:q.top-18)*sy,a.name,a.dir===1?"#42e89a":a.dir===-1?"#ff7479":"#ffe08a");}
 const note=document.createElement("div");note.textContent="SKILL scan · "+candles.length+" candles · "+unique.length+" possible patterns";note.style.cssText="position:fixed;top:8px;left:8px;z-index:2147483647;background:#101820ee;color:#7fffb4;padding:7px 9px;border:1px solid #287b55;border-radius:6px;font:12px Arial;pointer-events:none";layer.appendChild(note);
 }catch(e){console.warn("Skill analysis failed",e);}};im.src=dataUrl;
}
chrome.runtime.onMessage.addListener(m=>{if(m.type==="SKILL_FRAME")analyse(m.dataUrl);if(m.type==="SKILL_CLEAR"&&layer){layer.remove();layer=null;}});
})();