const L = self.AP_LISTS;
const $ = (id) => document.getElementById(id);

const original = location.hash.slice(1);
let originalUrl = null;
try { originalUrl = new URL(original); } catch {}

const hostMatches = (h, d) => h === d || h.endsWith("." + d);
const shortHost = originalUrl ? originalUrl.hostname.toLowerCase() : "";
const isAdShortener = L.adShorteners.some((d) => hostMatches(shortHost, d));

// Muestra una URL con el dominio resaltado (sin usar innerHTML con datos externos).
function showUrl(el, href) {
  el.textContent = "";
  el.classList.remove("muted");
  try {
    const u = new URL(href);
    const i = href.indexOf(u.host);
    el.append(href.slice(0, i));
    const b = document.createElement("b");
    b.textContent = u.host;
    el.append(b, href.slice(i + u.host.length));
  } catch {
    el.textContent = href;
  }
}

function isHttpUrl(s) {
  return typeof s === "string" && /^https?:\/\/[^\s/]+\.[^\s]+/i.test(s);
}

function tryBase64(s) {
  try {
    const norm = s.replace(/-/g, "+").replace(/_/g, "/");
    const txt = atob(norm + "===".slice((norm.length + 3) % 4));
    return isHttpUrl(txt) ? txt : null;
  } catch { return null; }
}

// Muchos acortadores llevan el destino dentro de la URL (a veces en base64).
function extractFromUrl(u) {
  if (!u) return null;
  const candidates = [...u.searchParams.values()];
  if (u.hash.length > 1) candidates.push(decodeURIComponent(u.hash.slice(1)));
  candidates.push(...u.pathname.split("/").filter((p) => p.length > 12));
  for (const c of candidates) {
    if (isHttpUrl(c)) return c;
    const b = tryBase64(c);
    if (b) return b;
  }
  return null;
}

function setDestination(href) {
  showUrl($("dest"), href);
  const btn = $("go-dest");
  btn.hidden = false;
  btn.onclick = () => location.replace(href);
}

async function init() {
  if (!originalUrl) {
    $("original").textContent = "(no disponible)";
    $("dest-box").hidden = true;
    $("go-anyway").hidden = true;
    return;
  }

  showUrl($("original"), original);

  if (!isAdShortener) {
    $("title").textContent = "Enlace acortado";
    $("desc").textContent = "Este es un enlace acortado. Revisa a dónde lleva antes de abrirlo.";
    $("go-anyway").textContent = "Abrir el enlace acortado";
  }

  let dest = extractFromUrl(originalUrl);
  if (!dest) {
    const res = await chrome.runtime.sendMessage({ type: "resolve", url: original }).catch(() => null);
    if (res && res.url) {
      try {
        if (!hostMatches(new URL(res.url).hostname.toLowerCase(), shortHost)) dest = res.url;
      } catch {}
    }
  }

  if (dest) setDestination(dest);
  else {
    $("dest").textContent = isAdShortener
      ? "No se pudo averiguar el destino sin pasar por la publicidad."
      : "No se pudo averiguar el destino.";
  }
}

$("go-back").addEventListener("click", () => {
  if (history.length > 1) history.back();
  else chrome.tabs.getCurrent((t) => t && chrome.tabs.remove(t.id));
});

$("go-anyway").addEventListener("click", async () => {
  const res = await chrome.runtime.sendMessage({ type: "allowOnce", url: original }).catch(() => null);
  if (res && res.ok) location.replace(original);
  else alert("No se pudo abrir el enlace.");
});

init();
