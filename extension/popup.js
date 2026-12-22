document.getElementById("start").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;
  try {
    const result = await chrome.runtime.sendMessage({ type: "SKILL_START", tabId: tab.id });
    document.getElementById("status").textContent = result && result.ok ? "● Scanner running on active tab" : "Could not start scanner";
  } catch (e) { document.getElementById("status").textContent = "Capture API unavailable in this browser"; }
});
document.getElementById("stop").addEventListener("click", async () => {
  try { await chrome.runtime.sendMessage({ type: "SKILL_STOP" }); } catch (e) {}
  document.getElementById("status").textContent = "● Scanner stopped";
});