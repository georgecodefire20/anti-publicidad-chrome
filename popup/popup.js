const $ = (id) => document.getElementById(id);

let tab = null;
let host = "";
let settings = {};

function baseHost(h) {
  return h.replace(/^www\./, "");
}

function hostMatches(h, d) {
  return h === d || h.endsWith("." + d);
}

function showReloadHint() {
  $("hint").hidden = false;
  $("reload").hidden = !tab;
}

function render() {
  $("enabled").checked = !!settings.enabled;
  document.body.classList.toggle("off", !settings.enabled);

  for (const input of document.querySelectorAll("[data-key]")) {
    input.checked = !!settings[input.dataset.key];
  }

  const btn = $("toggle-site");
  if (!host) {
    $("site-host").textContent = "Esta página no se puede filtrar";
    btn.disabled = true;
    return;
  }
  $("site-host").textContent = host;
  const listed = (settings.whitelist || []).some((d) => hostMatches(host, d));
  btn.textContent = listed ? "Activar en este sitio" : "Desactivar en este sitio";
  btn.classList.toggle("warn", listed);
}

async function save(patch) {
  settings = { ...settings, ...patch };
  await chrome.storage.sync.set(patch);
  render();
  showReloadHint();
}

async function loadStats() {
  if (!tab) return;
  const stats = await chrome.runtime.sendMessage({ type: "getStats", tabId: tab.id }).catch(() => null);
  if (stats) {
    $("stat-blocked").textContent = stats.blocked;
    $("stat-hidden").textContent = stats.hidden;
  }
}

async function init() {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const u = new URL(tab.url);
    if (/^https?:$/.test(u.protocol)) host = baseHost(u.hostname.toLowerCase());
  } catch { /* página interna de Chrome */ }

  settings = await chrome.storage.sync.get(null);
  render();
  loadStats();

  $("enabled").addEventListener("change", (e) => save({ enabled: e.target.checked }));

  for (const input of document.querySelectorAll("[data-key]")) {
    input.addEventListener("change", () => save({ [input.dataset.key]: input.checked }));
  }

  $("toggle-site").addEventListener("click", () => {
    const list = settings.whitelist || [];
    const listed = list.some((d) => hostMatches(host, d));
    const whitelist = listed ? list.filter((d) => !hostMatches(host, d)) : [...list, host];
    save({ whitelist });
  });

  $("reload").addEventListener("click", () => {
    chrome.tabs.reload(tab.id);
    window.close();
  });
}

init();
