let activeTabId = null;
let timer = null;
let busy = false;

async function captureFrame() {
  if (activeTabId === null || busy) return;
  busy = true;
  try {
    const dataUrl = await chrome.tabs.captureVisibleTab(undefined, { format: "png" });
    await chrome.tabs.sendMessage(activeTabId, { type: "SKILL_FRAME", dataUrl });
  } catch (e) {
    console.warn("Skill Scanner capture failed:", e && e.message);
  } finally {
    busy = false;
  }
}

function stop(tabId) {
  if (timer) clearInterval(timer);
  timer = null;
  const oldTab = activeTabId;
  activeTabId = null;
  if (oldTab !== null) chrome.tabs.sendMessage(oldTab, { type: "SKILL_STOPPED" }).catch(() => {});
}

chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type === "SKILL_START") {
    const id = sender.tab && sender.tab.id !== undefined ? sender.tab.id : m.tabId;
    if (id === undefined) { reply({ ok: false, error: "No active tab" }); return; }
    if (timer) clearInterval(timer);
    activeTabId = id;
    captureFrame();
    timer = setInterval(captureFrame, 2200);
    reply({ ok: true });
  } else if (m.type === "SKILL_STOP") {
    stop();
    reply({ ok: true });
  }
  return true;
});

chrome.tabs.onRemoved.addListener(id => {
  if (id === activeTabId) stop();
});
chrome.tabs.onActivated.addListener(info => {
  if (activeTabId !== null && info.tabId !== activeTabId) stop();
});