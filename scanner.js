(() => {
  const ID = "skill-market-scanner-panel";
  const old = document.getElementById(ID);
  if (old) { old.remove(); return; }

  const panel = document.createElement("section");
  panel.id = ID;
  panel.style.cssText = "position:fixed;z-index:2147483647;top:90px;right:16px;width:290px;max-width:calc(100vw - 24px);background:#101820;color:#eaf2f5;border:1px solid #2b4653;border-radius:12px;box-shadow:0 10px 35px #0008;font:13px Arial,sans-serif;overflow:hidden";
  panel.innerHTML = `
    <header id="skill-scan-head" style="padding:12px;background:#142b25;border-bottom:1px solid #285346;display:flex;justify-content:space-between;align-items:center;cursor:move;touch-action:none">
      <b style="color:#65e6a5">SKILL MARKET SCANNER</b>
      <span style="display:flex;gap:6px">
        <button id="skill-scan-min" style="background:#34434a;color:#fff;border:0;border-radius:6px;padding:5px 8px">−</button>
        <button id="skill-scan-close" style="background:#263b40;color:#fff;border:0;border-radius:6px;padding:5px 8px">×</button>
      </span>
    </header>
    <div id="skill-scan-body" style="padding:12px">
      <div style="display:flex;justify-content:space-between;margin-bottom:10px"><span>Scanner status</span><b style="color:#ffc66d">SETUP</b></div>
      <div style="padding:10px;background:#1b2930;border-radius:8px;line-height:1.5">
        <b>Chart adapter not connected</b><br>
        This build does not read candle OHLC data yet. No BUY/SELL signal or pattern will be fabricated.
      </div>
      <button id="skill-scan-refresh" style="width:100%;margin-top:12px;padding:9px;border:0;border-radius:7px;background:#176b4b;color:white">Check chart</button>
      <small id="skill-scan-info" style="display:block;margin-top:10px;color:#a8bac1">Waiting for a supported chart-data adapter.</small>
    </div>`;
  document.body.appendChild(panel);

  const info = panel.querySelector("#skill-scan-info");
  const check = () => {
    const canvases = document.querySelectorAll("canvas").length;
    const svgs = document.querySelectorAll("svg").length;
    info.textContent = "Page elements found: " + canvases + " canvas, " + svgs + " SVG. These do not provide verified OHLC data.";
  };
  panel.querySelector("#skill-scan-refresh").onclick = check;
  panel.querySelector("#skill-scan-close").onclick = () => panel.remove();
  const body = panel.querySelector("#skill-scan-body");
  const min = panel.querySelector("#skill-scan-min");
  min.onclick = () => {
    const hidden = body.style.display === "none";
    body.style.display = hidden ? "block" : "none";
    min.textContent = hidden ? "−" : "+";
    panel.style.width = hidden ? "290px" : "190px";
  };

  const head = panel.querySelector("#skill-scan-head");
  let sx=0, sy=0, ox=0, oy=0, moving=false;
  head.addEventListener("pointerdown", e => {
    if (e.target.closest("button")) return;
    moving=true; sx=e.clientX; sy=e.clientY;
    const r=panel.getBoundingClientRect(); ox=r.left; oy=r.top;
    head.setPointerCapture(e.pointerId);
  });
  head.addEventListener("pointermove", e => {
    if (!moving) return;
    panel.style.left=Math.max(0,ox+e.clientX-sx)+"px";
    panel.style.top=Math.max(0,oy+e.clientY-sy)+"px";
    panel.style.right="auto";
  });
  head.addEventListener("pointerup", () => moving=false);
  check();
})();