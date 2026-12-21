// Service worker: aplica los ajustes, bloquea acortadores, cierra pop-ups de publicidad.
// Las listas van incrustadas aquí para que el service worker no dependa de otros
// archivos (importScripts/fetch fallaban en algunos perfiles de Chrome).
// El bloque entre LISTAS-INICIO y LISTAS-FIN lo escribe tools/generar-reglas.js.

// LISTAS-INICIO
const L = {"adDomains":["33across.com","3lift.com","a-ads.com","ad-maven.com","adcash.com","adform.net","adition.com","admaven.com","adnxs-simple.com","adnxs.com","adroll.com","ads-twitter.com","ads.linkedin.com","ads.msn.com","ads.pinterest.com","ads.tiktok.com","ads.yahoo.com","ads1.msads.net","ads1.msn.com","adsafeprotected.com","adservice.google.com","adskeeper.co.uk","adskeeper.com","adsrvr.org","adsterra.com","adsterratools.com","adsyndication.msn.com","adtech.de","adtelligent.com","advertising.com","amazon-adsystem.com","an.facebook.com","bidswitch.net","bidvertiser.com","casalemedia.com","clickadu.com","clickaine.com","coinzilla.com","connatix.com","content.ad","contextweb.com","criteo.com","criteo.net","districtm.io","doubleclick.net","doubleverify.com","emxdgt.com","evadav.com","exoclick.com","exosrv.com","flashtalking.com","galaksion.com","googleadservices.com","googlesyndication.com","googletagservices.com","gumgum.com","hilltopads.com","hilltopads.net","improvedigital.com","indexww.com","infolinks.com","juicyads.com","ligatus.com","lijit.com","mathtag.com","media.net","mgid.com","moatads.com","monetag.com","msads.net","nativo.com","onclickads.net","onclkds.com","openx.net","outbrain.com","outlookads.live.com","pagead2.googlesyndication.com","plista.com","popads.net","popcash.net","popmyads.com","primis.tech","propellerads.com","propellerclick.com","pubmatic.com","push-ad.com","pushame.com","rad.msn.com","revcontent.com","rhythmone.com","richaudience.com","richpush.co","rubiconproject.com","seedtag.com","serving-sys.com","sharethrough.com","smaato.net","smartadserver.com","sovrn.com","spotx.tv","spotxchange.com","springserve.com","taboola.com","teads.tv","trafficjunky.net","trafficstars.com","triplelift.com","tsyndicate.com","undertone.com","vidoomy.com","yieldlab.net","yieldmanager.com","yieldmo.com","zedo.com","zergnet.com"],"adShorteners":["adf.ly","adfoc.us","adshort.co","adshrink.it","ay.gy","bc.vc","boost.ink","ceesty.com","clicksfly.com","clk.sh","corneey.com","cpmlink.net","cutty.app","cuty.io","destyy.com","direct-link.net","droplink.co","earnow.online","exe.app","exe.io","exey.io","ez4short.com","fc-lc.com","fc.lc","festyy.com","file-link.net","gestyy.com","gplinks.co","gplinks.in","j.gs","letsboost.net","link-center.net","link-hub.net","link-target.net","link-to.net","linkbucks.com","linkshrink.net","linkvertise.com","linkvertise.net","lnks.gd","mboost.me","oke.io","ouo.io","ouo.press","q.gs","rekonise.com","sh.st","short.pe","shorte.st","shortzon.com","shrinkearn.com","shrinkme.io","shrinkme.us","shrtfly.com","social-unlock.com","stfly.me","sub2unlock.com","sub2unlock.net","tinyurl.is","uii.io","up-to-down.net","za.gl"],"plainShorteners":["bit.ly","bitly.com","bitly.ws","bl.ink","buff.ly","cutt.ly","dlvr.it","goo.gl","is.gd","lnkd.in","ow.ly","rb.gy","rebrand.ly","s.id","short.io","shorturl.at","soo.gd","t.co","t.ly","tiny.cc","tinyurl.com","trib.al","v.gd"]};
// LISTAS-FIN

const DEFAULTS = {
  enabled: true,               // interruptor general
  blockTrackers: true,         // bloquear rastreadores
  blockAdShorteners: true,     // bloquear acortadores con publicidad
  interceptPlainShorteners: false, // mostrar destino de bit.ly, tinyurl, etc.
  cleanLinks: true,            // quitar redirecciones y parámetros de rastreo
  blockPopups: true,           // cerrar pop-ups de redes publicitarias
  whitelist: []                // sitios donde la extensión no actúa
};

const RULE_PRIORITY = { redirect: 1, allowOnce: 50, whitelist: 100 };

// ---------- utilidades ----------
function hostMatches(host, domain) {
  host = (host || "").toLowerCase();
  return host === domain || host.endsWith("." + domain);
}
function hostIn(host, list) {
  return list.some((d) => hostMatches(host, d));
}
function hostOf(url) {
  try { return new URL(url).hostname.toLowerCase(); } catch { return ""; }
}
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
async function getSettings() {
  const s = await chrome.storage.sync.get(DEFAULTS);
  return { ...DEFAULTS, ...s };
}
function isWhitelisted(settings, host) {
  return (settings.whitelist || []).some((d) => hostMatches(host, d));
}

// ---------- aplicar ajustes a las reglas ----------
let applying = Promise.resolve();
function applySettings() {
  applying = applying.then(doApplySettings).catch((e) => console.error("[AntiPublicidad]", e));
  return applying;
}

async function doApplySettings() {
  const s = await getSettings();

  // 1) Listas estáticas
  const enable = [], disable = [];
  (s.enabled ? enable : disable).push("ads");
  (s.enabled && s.blockTrackers ? enable : disable).push("trackers");
  (s.enabled && s.blockAdShorteners ? enable : disable).push("shorteners");
  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: enable,
    disableRulesetIds: disable
  });

  // 2) Reglas dinámicas: se reconstruyen desde cero
  const old = await chrome.declarativeNetRequest.getDynamicRules();
  const rules = [];
  let id = 1;

  if (s.enabled) {
    const blockedPage = `chrome-extension://${chrome.runtime.id}/blocked/blocked.html#\\0`;
    const shorteners = [
      ...(s.blockAdShorteners ? L.adShorteners : []),
      ...(s.interceptPlainShorteners ? L.plainShorteners : [])
    ];
    for (const d of new Set(shorteners)) {
      rules.push({
        id: id++,
        priority: RULE_PRIORITY.redirect,
        action: { type: "redirect", redirect: { regexSubstitution: blockedPage } },
        condition: {
          regexFilter: `^https?://([a-z0-9-]+\\.)*${escapeRegex(d)}(?:[/:?#].*)?$`,
          resourceTypes: ["main_frame"]
        }
      });
    }

    for (const d of new Set(s.whitelist || [])) {
      rules.push({
        id: id++,
        priority: RULE_PRIORITY.whitelist,
        action: { type: "allowAllRequests" },
        condition: { requestDomains: [d], resourceTypes: ["main_frame", "sub_frame"] }
      });
    }
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: old.map((r) => r.id),
    addRules: rules
  });
}

// ---------- "Continuar de todos modos" (permiso temporal por pestaña) ----------
async function allowOnce(tabId, url) {
  const host = hostOf(url);
  if (!host) throw new Error("URL no válida");
  const existing = await chrome.declarativeNetRequest.getSessionRules();
  let next = existing.reduce((m, r) => Math.max(m, r.id), 0) + 1;
  await chrome.declarativeNetRequest.updateSessionRules({
    addRules: [
      { // deja pasar la página principal (anula la redirección)
        id: next++,
        priority: RULE_PRIORITY.allowOnce,
        action: { type: "allow" },
        condition: { tabIds: [tabId], requestDomains: [host], resourceTypes: ["main_frame"] }
      },
      { // deja cargar los recursos del propio acortador (la publicidad sigue bloqueada)
        id: next++,
        priority: RULE_PRIORITY.allowOnce,
        action: { type: "allow" },
        condition: { tabIds: [tabId], requestDomains: [host] }
      }
    ]
  });
}

async function removeTabSessionRules(tabId) {
  const rules = await chrome.declarativeNetRequest.getSessionRules();
  const ids = rules.filter((r) => (r.condition.tabIds || []).includes(tabId)).map((r) => r.id);
  if (ids.length) await chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: ids });
}

// ---------- descubrir el destino real de un enlace corto ----------
async function resolveUrl(url) {
  const opts = { redirect: "follow", credentials: "omit", cache: "no-store" };
  let res;
  try {
    res = await fetch(url, { ...opts, method: "HEAD" });
    if (!res.ok && res.status !== 405) throw new Error(String(res.status));
    if (res.status === 405) res = await fetch(url, { ...opts, method: "GET" });
  } catch {
    res = await fetch(url, { ...opts, method: "GET" });
  }
  return res.url && res.url !== url ? res.url : null;
}

// ---------- pop-ups de publicidad ----------
const recentPopups = new Map(); // tabId -> momento de creación

chrome.webNavigation.onCreatedNavigationTarget.addListener(async (d) => {
  const s = await getSettings();
  if (!s.enabled || !s.blockPopups) return;
  try {
    const source = await chrome.tabs.get(d.sourceTabId);
    if (isWhitelisted(s, hostOf(source.url))) return;
  } catch { /* la pestaña de origen ya no existe */ }
  recentPopups.set(d.tabId, Date.now());
  checkPopup(d.tabId, d.url);
});

async function checkPopup(tabId, url) {
  const created = recentPopups.get(tabId);
  if (!created) return;
  if (Date.now() - created > 15000) { recentPopups.delete(tabId); return; }
  const host = hostOf(url);
  if (host && hostIn(host, L.adDomains)) {
    recentPopups.delete(tabId);
    chrome.tabs.remove(tabId).catch(() => {});
  }
}

chrome.webNavigation.onBeforeNavigate.addListener((d) => {
  if (d.frameId === 0) checkPopup(d.tabId, d.url);
});
chrome.webNavigation.onCommitted.addListener((d) => {
  if (d.frameId === 0) checkPopup(d.tabId, d.url);
});

// ---------- contador de elementos ocultados ----------
const hiddenCounts = new Map();

chrome.tabs.onRemoved.addListener((tabId) => {
  hiddenCounts.delete(tabId);
  recentPopups.delete(tabId);
  removeTabSessionRules(tabId).catch(() => {});
});
chrome.webNavigation.onCommitted.addListener((d) => {
  if (d.frameId === 0) hiddenCounts.set(d.tabId, 0);
});

// ---------- mensajes ----------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    switch (msg && msg.type) {
      case "hiddenCount":
        if (sender.tab) hiddenCounts.set(sender.tab.id, msg.count);
        return { ok: true };
      case "getStats": {
        const badge = await chrome.action.getBadgeText({ tabId: msg.tabId }).catch(() => "");
        return { hidden: hiddenCounts.get(msg.tabId) || 0, blocked: parseInt(badge, 10) || 0 };
      }
      case "allowOnce":
        await allowOnce(sender.tab.id, msg.url);
        return { ok: true };
      case "resolve":
        return { url: await resolveUrl(msg.url).catch(() => null) };
      default:
        return { ok: false };
    }
  })().then(sendResponse, (e) => sendResponse({ ok: false, error: String(e) }));
  return true; // respuesta asíncrona
});

// ---------- arranque ----------
async function init() {
  const stored = await chrome.storage.sync.get(null);
  const missing = {};
  for (const [k, v] of Object.entries(DEFAULTS)) if (!(k in stored)) missing[k] = v;
  if (Object.keys(missing).length) await chrome.storage.sync.set(missing);

  await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: true });
  await chrome.action.setBadgeBackgroundColor({ color: "#d93025" });
  await applySettings();
}

chrome.runtime.onInstalled.addListener(init);
chrome.runtime.onStartup.addListener(init);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync") applySettings();
});
