// Script de contenido: oculta anuncios visibles, limpia enlaces de rastreo
// y aplica reglas especiales para Gmail y Outlook.
(() => {
  if (window.__antiPublicidad) return;
  window.__antiPublicidad = true;

  const L = self.AP_LISTS;
  const HOST = location.hostname.toLowerCase();
  const IS_GMAIL = HOST === "mail.google.com";
  const IS_OUTLOOK = /(^|\.)outlook\.(live|office|office365)\.com$|(^|\.)outlook\.com$/.test(HOST);
  const IS_FACEBOOK = /(^|\.)facebook\.com$/.test(HOST);
  const HIDDEN_ATTR = "data-ap-hidden";
  const AD_LABELS = new Set(L.adLabels.map((t) => t.toLowerCase()));

  const DEFAULTS = { enabled: true, cleanLinks: true, whitelist: [] };
  let settings = { ...DEFAULTS };
  let active = false;
  let styleEl = null;
  let observer = null;

  // ---------- CSS genérico (patrones comunes de anuncios) ----------
  const GENERIC_SELECTORS = [
    "ins.adsbygoogle", ".adsbygoogle", "[id^='google_ads_iframe']", "[id^='div-gpt-ad']",
    "[id^='gpt-ad-']", "[data-google-query-id]", "iframe[id^='aswift_']",
    "iframe[src*='doubleclick.net']", "iframe[src*='googlesyndication.com']",
    "iframe[src*='adnxs.com']", "iframe[src*='amazon-adsystem.com']",
    "[id^='taboola-']", ".trc_related_container", ".trc_rbox_container",
    ".OUTBRAIN", ".ob-widget", "[id^='rc-widget-']", ".mgbox", "[id^='ScriptRoot']",
    "[data-ad-slot]", "[data-ad-unit]", "[data-adunit]", "[data-ad-client]",
    ".ad-banner", ".ad-container", ".ad-slot", ".ad-wrapper", ".ad-unit",
    ".adsbox", ".advertisement", ".advertisment", ".sponsored-ad", ".banner-ads",
    "#ad-banner", "#ad-container", "#ad-slot",
    "[aria-label='Advertisement']", "[aria-label='Anuncio']", "[aria-label='Anuncios']",
    "[aria-label='Publicidad']", "[aria-label='Sponsored']"
  ];
  const GENERIC_CSS_SELECTOR = `:is(${GENERIC_SELECTORS.join(",")}):not(html):not(body)`;
  const CSS = `${GENERIC_CSS_SELECTOR}, [${HIDDEN_ATTR}] { display: none !important; }`;

  // ---------- utilidades ----------
  const hostMatches = (host, domain) => host === domain || host.endsWith("." + domain);
  const hostIn = (host, list) => list.some((d) => hostMatches(host, d));

  function isWhitelisted() {
    return (settings.whitelist || []).some((d) => hostMatches(HOST, d));
  }

  function normalizeLabel(text) {
    return (text || "").replace(/[·•|:() ]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  }

  // ¿El elemento contiene una etiqueta "Anuncio"/"Ad"/"Patrocinado" como insignia propia?
  function hasAdBadge(container) {
    const els = container.querySelectorAll("span, div, b, strong, small");
    for (const el of els) {
      if (el.childElementCount > 0) continue;
      const t = normalizeLabel(el.textContent);
      if (!t || t.length > 20 || !AD_LABELS.has(t)) continue;
      // Gmail: ignorar las etiquetas que crea el usuario (por ejemplo, una etiqueta "Publicidad").
      if (IS_GMAIL && el.closest(".ar, .at, .av, [data-legacy-label-id]")) continue;
      return true;
    }
    return false;
  }

  function hide(el) {
    if (el && !el.hasAttribute(HIDDEN_ATTR)) {
      el.setAttribute(HIDDEN_ATTR, "");
      return 1;
    }
    return 0;
  }

  // ---------- Gmail ----------
  function scanGmail() {
    let n = 0;
    // Correos patrocinados en la bandeja (pestañas Principal, Promociones, Social...).
    for (const row of document.querySelectorAll("tr.zA, div[role='main'] tr[role='row']")) {
      if (!row.hasAttribute(HIDDEN_ATTR) && hasAdBadge(row)) n += hide(row);
    }
    // Respaldo: cualquier insignia "Anuncio" dentro de la lista de correos.
    const main = document.querySelector("div[role='main']");
    if (main) {
      for (const badge of findAdBadges(main)) {
        if (badge.closest(".ar, .at, .av, [data-legacy-label-id], [role='listitem'] .a3s, .ii")) continue;
        const row = badge.closest("tr");
        if (row && row.closest("table") && !row.querySelector("table")) n += hide(row);
      }
    }
    return n;
  }

  // ---------- Outlook ----------
  const AD_NAME_RE = /(^|[^a-z])ads?([^a-z]|$)|advert|anuncio|publicidad|sponsor/i;

  // Zonas donde NO se busca: el cuerpo del correo abierto, carpetas, menús y cuadros de texto.
  const OUTLOOK_SKIP =
    "#ReadingPaneContainerId, [role='document'], [aria-label='Cuerpo del mensaje'], " +
    "[aria-label='Message body'], [contenteditable='true'], [role='tree'], [role='navigation'], " +
    "[role='menu'], [role='dialog'], [role='toolbar'], [role='tablist'], [role='heading']";

  const ROW_SELECTOR =
    "[role='option'], [role='row'], [role='listitem'], [data-convid], [data-item-index]";

  // Busca textos cortos exactamente iguales a "Anuncio", "Ad", "Patrocinado"…
  function findAdBadges(root) {
    const found = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const v = node.nodeValue;
        if (!v || v.length > 30) return NodeFilter.FILTER_REJECT;
        return AD_LABELS.has(normalizeLabel(v)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement;
      if (el && !el.closest(`[${HIDDEN_ATTR}]`)) found.push(el);
    }
    return found;
  }

  // Desde la insignia "Anuncio", sube hasta la fila completa del correo.
  function findOutlookRow(badge) {
    const byRole = badge.closest(ROW_SELECTOR);
    if (byRole && !byRole.querySelector("[role='listbox'], [role='grid'], [role='main']")) return byRole;

    // Sin rol: la fila es el contenedor más alto que sigue midiendo lo mismo que una fila.
    let el = badge;
    let rowHeight = 0;
    while (el.parentElement && el.parentElement !== document.body) {
      const p = el.parentElement;
      if (p.querySelector("[role='listbox'], [role='grid'], [role='main'], [role='tree']")) break;
      const h = p.getBoundingClientRect().height;
      if (!rowHeight) {
        if (h >= 28) rowHeight = h; // primera caja con altura de fila
        if (h > 160) return null;
      } else if (h > rowHeight + 12) {
        break; // ya es más alto que una fila: el anterior era la fila
      }
      el = p;
    }
    return rowHeight ? el : null;
  }

  function scanOutlook() {
    let n = 0;
    // Correos patrocinados en la lista de mensajes (vista normal, compacta o de tabla).
    for (const badge of findAdBadges(document.body)) {
      if (badge.closest(OUTLOOK_SKIP)) continue;
      const row = findOutlookRow(badge);
      if (row) {
        n += hide(row);
        console.info("[Anti Publicidad] correo patrocinado ocultado en Outlook");
      }
    }
    // Contenedores marcados como anuncio.
    for (const el of document.querySelectorAll("[aria-label]")) {
      if (el.hasAttribute(HIDDEN_ATTR)) continue;
      const label = normalizeLabel(el.getAttribute("aria-label"));
      if (!AD_LABELS.has(label) || el.childElementCount === 0) continue;
      // No tocar botones ni carpetas/menús del usuario (p. ej. una carpeta llamada "Anuncios").
      if (el.matches("button, a, [role='button'], [role='treeitem']")) continue;
      if (el.closest("[role='tree'], [role='navigation'], [role='menu'], [role='dialog']")) continue;
      {
        n += hide(el);
      }
    }
    // Banners de anuncios (iframes): se oculta el iframe y el hueco que lo envuelve.
    for (const frame of document.querySelectorAll("iframe")) {
      if (frame.hasAttribute(HIDDEN_ATTR)) continue;
      let host = "";
      try { host = new URL(frame.src, location.href).hostname; } catch {}
      const name = `${frame.id} ${frame.name} ${frame.title} ${frame.className}`;
      if ((host && hostIn(host, L.adDomains)) || AD_NAME_RE.test(name)) {
        let target = frame;
        for (let i = 0; i < 5; i++) {
          const p = target.parentElement;
          if (!p || p === document.body || p.childElementCount !== 1 || p.querySelector("[role='main'], [role='listbox']")) break;
          target = p;
        }
        n += hide(target);
      }
    }
    return n;
  }

  // ---------- Facebook ----------
  // Los anuncios salen del propio Facebook, así que se detectan por la etiqueta
  // "Publicidad" / "Patrocinado" / "Sponsored" en la cabecera de cada publicación.
  // Facebook suele disfrazar esa palabra (letras sueltas, letras ocultas, texto SVG…).
  const lettersOf = (s) => (s || "").toLowerCase().replace(/[^a-záéíóúüñ]/g, "");
  const sortLetters = (s) => [...s].sort().join("");
  const LONG_LABELS = [...AD_LABELS].map(lettersOf).filter((t) => t.length >= 6);
  const LABEL_ANAGRAMS = new Set(LONG_LABELS.map(sortLetters));

  const isLabel = (text) => {
    const t = normalizeLabel(text);
    if (!t || t.length > 40) return false;
    if (AD_LABELS.has(t)) return true;
    const l = lettersOf(t);
    return l.length >= 6 && LABEL_ANAGRAMS.has(sortLetters(l)); // letras desordenadas
  };

  // ¿El texto contiene (con letras de sobra) todas las letras de alguna etiqueta?
  function mayHideLabel(text) {
    const l = lettersOf(text);
    if (l.length < 6 || l.length > 40) return false;
    return LONG_LABELS.some((lab) => {
      const pool = [...l];
      for (const ch of lab) {
        const i = pool.indexOf(ch);
        if (i < 0) return false;
        pool.splice(i, 1);
      }
      return true;
    });
  }

  // Texto que de verdad se ve en pantalla, en orden visual: descarta letras falsas
  // ocultas (display:none, transparentes, tamaño 0 o movidas fuera) y respeta el orden CSS.
  function visibleText(el) {
    const box = el.getBoundingClientRect();
    const parts = [];
    const range = document.createRange();
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const node = w.currentNode;
      const p = node.parentElement;
      if (!p || !node.nodeValue.trim()) continue;
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.right <= box.left || r.left >= box.right || r.bottom <= box.top || r.top >= box.bottom) continue;
      const cs = getComputedStyle(p);
      if (cs.visibility !== "visible" || parseFloat(cs.opacity) === 0 || parseFloat(cs.fontSize) === 0) continue;
      parts.push({ x: r.left, y: r.top, t: node.nodeValue });
    }
    parts.sort((a, b) => (Math.abs(a.y - b.y) > 4 ? a.y - b.y : a.x - b.x));
    return parts.map((p) => p.t).join("");
  }

  const FB_POST_SEL =
    "[aria-posinset], div[data-pagelet^='FeedUnit'], div[data-pagelet^='TimelineFeedUnit']";
  const FB_STOP =
    "[role='main'], [role='feed'], [role='complementary'], [role='banner'], [role='navigation']";

  // Desde la etiqueta "Publicidad", sube hasta la publicación completa.
  // Usa las marcas internas de Facebook (data-ad-rendering-role).
  const FB_LIKE = "[data-ad-rendering-role='like_button']";
  const FB_NAME = "[data-ad-rendering-role='profile_name']";
  const FB_CTA = "[data-ad-rendering-role^='cta']";
  const FB_LIMIT =
    "[role='feed'], [role='main'], [role='complementary'], [role='banner'], [role='navigation']";
  const FB_MARK = "data-ap-fb";

  // Tarjeta: el contenedor más pequeño que incluye el nombre de quien publica y el "Me gusta".
  function fbCard(el) {
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      if (p.matches(FB_LIMIT)) return null;
      if (p.querySelector(FB_NAME) && p.querySelector(FB_LIKE)) return p;
    }
    return null;
  }

  // Desde la tarjeta, sube por las envolturas mientras no se sume otra publicación.
  function fbOuterPost(card) {
    if (!card) return null;
    const names = card.querySelectorAll(FB_NAME).length;
    const likes = card.querySelectorAll(FB_LIKE).length;
    const h = card.getBoundingClientRect().height;
    let post = card;
    for (let p = card.parentElement; p && p !== document.body; p = p.parentElement) {
      if (p.matches(FB_LIMIT)) break;
      if (p.querySelectorAll(FB_NAME).length !== names || p.querySelectorAll(FB_LIKE).length !== likes) break;
      if (p.getBoundingClientRect().height > h + 80) break;
      post = p;
    }
    return post;
  }

  function fbPostByRoles(el) {
    return fbOuterPost(fbCard(el));
  }

  // Cabecera de la publicación (avatar + nombre + línea "Publicidad · 🌐").
  // En los anuncios, Facebook deja un carácter invisible (U+2060) donde dibuja "Publicidad".
  function fbHeaderLooksAd(name) {
    let hdr = name;
    for (let i = 0; i < 5 && hdr.parentElement; i++) hdr = hdr.parentElement;
    const t = hdr.textContent || "";
    return t.length < 300 && t.includes("⁠");
  }

  function fbCardIsAd(card) {
    return !!card.querySelector(FB_CTA) || [...card.querySelectorAll(FB_NAME)].some(fbHeaderLooksAd);
  }

  function findFbPost(el) {
    const byRoles = fbPostByRoles(el);
    if (byRoles) return byRoles;
    let p = el;
    while (p && p.parentElement && p !== document.body) {
      if (p.matches(FB_POST_SEL)) return p;
      const parent = p.parentElement;
      if (parent.matches("[role='feed']")) return p;
      if (parent === document.body || parent.matches(FB_STOP)) return null;
      const h = p.getBoundingClientRect().height;
      // Una publicación es una caja alta con otras cajas altas al lado (las demás publicaciones).
      if (h >= 250 && h < 4000) {
        let big = 0;
        for (const s of parent.children) {
          if (s !== p && s.getBoundingClientRect().height >= 150) big++;
        }
        if (big >= 2) return p;
      }
      p = parent;
    }
    return null;
  }

  // La etiqueta tiene que estar en la cabecera (no en un comentario de más abajo).
  function inHeader(label, post) {
    // Los comentarios de Facebook son "artículos" dentro de la publicación: se ignoran.
    const article = label.closest("[role='article']");
    if (article && article !== post && post.contains(article)) return false;
    // Si la etiqueta ya está oculta (mide 0), se usa la posición de su contenedor visible.
    let el = label;
    let r = el.getBoundingClientRect();
    while (!r.height && el.parentElement && el !== post) {
      el = el.parentElement;
      r = el.getBoundingClientRect();
    }
    const d = r.top - post.getBoundingClientRect().top;
    return d >= -5 && d < 100;
  }

  function findFbLabels(root) {
    const out = new Set();
    // 1) Texto "Publicidad" tal cual
    for (const el of findAdBadges(root)) out.add(el);
    // 2) aria-label / aria-labelledby
    for (const el of root.querySelectorAll("[aria-label]")) {
      if (el.childElementCount < 20 && isLabel(el.getAttribute("aria-label"))) out.add(el);
    }
    for (const el of root.querySelectorAll("[aria-labelledby]")) {
      for (const id of el.getAttribute("aria-labelledby").split(/\s+/)) {
        const ref = id && document.getElementById(id);
        if (ref && isLabel(ref.textContent)) out.add(el);
      }
    }
    // 3) Texto dibujado con SVG (<use href="#id"> apunta a un <text> con la palabra)
    //    Se siguen cadenas de <use> (un SVG que apunta a otro que apunta a otro…).
    for (const use of root.querySelectorAll("svg use")) {
      let ref = use;
      for (let i = 0; i < 4 && ref; i++) {
        const id = (ref.getAttribute("href") || ref.getAttribute("xlink:href") || "").replace(/^#/, "");
        ref = id ? document.getElementById(id) : null;
        if (ref && isLabel(ref.textContent)) { out.add(use.closest("svg")); break; }
        ref = ref && (ref.matches("use") ? ref : ref.querySelector("use"));
      }
    }
    // 4) Palabra repartida en letras, con letras falsas ocultas o desordenadas
    //    Se buscan textos de 1 a 4 letras y se revisa el grupo que los contiene.
    const groups = new Set();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const len = node.nodeValue.trim().length;
        return len > 0 && len <= 4 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      if (parent) groups.add(parent.parentElement || parent);
    }
    for (const g of groups) {
      for (const el of [g, g.parentElement]) {
        if (!el || el.childElementCount > 60) continue;
        const tc = el.textContent;
        if (!tc || tc.length > 80 || !mayHideLabel(tc)) continue;
        if (isLabel(tc) || isLabel(visibleText(el))) { out.add(el); break; }
      }
    }
    return out;
  }

  function scanFacebook() {
    let n = 0;
    const root = document.querySelector("[role='main']") || document.body;

    // Autocorrección: si algo que ocultamos ahora contiene una publicación normal
    // (era la lista, no solo el anuncio), se vuelve a mostrar y abajo se oculta solo el anuncio.
    for (const el of document.querySelectorAll(`[${FB_MARK}]`)) {
      const normal = [...el.querySelectorAll(FB_NAME)].some((name) => {
        const card = fbCard(name);
        return card && !fbCardIsAd(card);
      });
      if (normal) {
        el.removeAttribute(HIDDEN_ATTR);
        el.removeAttribute(FB_MARK);
      }
    }

    // Señales de anuncio:
    //  - botón de acción ("Más información", "Enviar mensaje"…): data-ad-rendering-role="cta…"
    //  - carácter invisible en la cabecera donde Facebook dibuja "Publicidad"
    const done = new Set();
    for (const el of document.querySelectorAll(`${FB_CTA}, ${FB_NAME}`)) {
      if (el.closest(`[${HIDDEN_ATTR}], [role='complementary']`)) continue;
      if (!el.matches(FB_CTA) && !fbHeaderLooksAd(el)) continue;
      const card = fbCard(el);
      if (!card || done.has(card)) continue;
      done.add(card);
      const post = fbOuterPost(card);
      if (post && !post.hasAttribute(HIDDEN_ATTR)) {
        post.setAttribute(FB_MARK, "");
        n += hide(post);
        console.info("[Anti Publicidad] anuncio de Facebook ocultado:", el.matches(FB_CTA) ? "botón de acción" : "etiqueta invisible");
      }
    }

    // Publicaciones patrocinadas en el inicio, grupos, perfiles, Marketplace y Watch.
    for (const label of findFbLabels(root)) {
      if (label.closest(`[${HIDDEN_ATTR}], [role='complementary'], [role='dialog'], [contenteditable='true']`)) continue;
      const post = findFbPost(label);
      if (post && !post.hasAttribute(HIDDEN_ATTR) && inHeader(label, post)) {
        n += hide(post);
        console.info("[Anti Publicidad] publicación patrocinada ocultada en Facebook");
      }
    }
    // Enlaces "Información del anuncio": son anuncio sin duda.
    for (const a of root.querySelectorAll("a[href*='/ads/about'], a[href^='/ads/'], a[href*='facebook.com/ads/']")) {
      if (a.closest(`[${HIDDEN_ATTR}]`)) continue;
      const post = findFbPost(a);
      if (post) n += hide(post);
    }

    // Bloque "Patrocinado" de la columna derecha.
    for (const rail of document.querySelectorAll("[role='complementary'], div[data-pagelet='RightRail']")) {
      for (const title of findAdBadges(rail)) {
        let el = title;
        let block = null;
        while (el.parentElement && el.parentElement !== rail) {
          el = el.parentElement;
          // El bloque de anuncios es el primer contenedor que ya incluye enlaces de los anunciantes.
          if (el.querySelector("a[target='_blank'], a[href*='l.facebook.com'], a[rel*='nofollow']")) {
            block = el;
            break;
          }
        }
        if (block) n += hide(block);
      }
    }
    return n;
  }

  // ---------- limpieza de enlaces ----------
  function matchWrapper(url) {
    const h = url.hostname.toLowerCase();
    return L.redirectWrappers.find((w) => {
      const hostOk = w.host instanceof RegExp ? w.host.test(h) : hostMatches(h, w.host);
      return hostOk && (!w.path || w.path.test(url.pathname));
    });
  }

  function unwrapOnce(url) {
    const w = matchWrapper(url);
    if (!w) return null;
    let target = null;
    const h = url.hostname.toLowerCase();
    if (hostMatches(h, "href.li")) {
      target = decodeURIComponent(url.search.slice(1));
    } else if (hostMatches(h, "urldefense.com")) {
      const m = url.href.match(/\/v3\/__(.+?)__;/);
      if (m) target = m[1];
    } else {
      for (const p of w.params) {
        const v = url.searchParams.get(p);
        if (v) { target = v; break; }
      }
      if (target && hostMatches(h, "disq.us")) target = target.replace(/:[\w-]{10,}$/, "");
    }
    if (!target || !/^https?:\/\//i.test(target)) return null;
    try { return new URL(target); } catch { return null; }
  }

  function stripTracking(url) {
    let changed = false;
    for (const key of [...url.searchParams.keys()]) {
      if (L.trackingParams.includes(key.toLowerCase()) || /^utm_/i.test(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    return changed;
  }

  // Devuelve la URL limpia, o null si no hay nada que cambiar.
  function cleanUrl(href) {
    let url;
    try { url = new URL(href, location.href); } catch { return null; }
    if (!/^https?:$/.test(url.protocol)) return null;
    let changed = false;
    for (let i = 0; i < 5; i++) {
      const next = unwrapOnce(url);
      if (!next) break;
      url = next;
      changed = true;
    }
    // Solo se quitan parámetros de rastreo en enlaces a otros sitios.
    if (url.hostname.toLowerCase() !== HOST && stripTracking(url)) changed = true;
    return changed ? url.href : null;
  }

  function fixLink(e) {
    if (!active || !settings.cleanLinks) return;
    const a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    // Gmail sustituye el enlace por uno de google.com/url al pulsar; se lo impedimos.
    a.removeAttribute("data-saferedirecturl");
    const clean = cleanUrl(a.href);
    if (clean) a.href = clean;
  }

  for (const type of ["mouseover", "mousedown", "focusin", "touchstart", "click", "auxclick"]) {
    window.addEventListener(type, fixLink, { capture: true, passive: true });
  }

  // ---------- escaneo y contador ----------
  let hiddenTotal = 0;
  let lastReported = -1;
  let scanTimer = null;

  // Al recargar o actualizar la extensión, las pestañas abiertas siguen con esta copia
  // vieja, que ya no puede hablar con la extensión ("Extension context invalidated").
  // En ese caso se sigue ocultando anuncios, pero sin enviar mensajes.
  let orphan = false;
  function extensionAlive() {
    if (orphan) return false;
    try {
      if (chrome.runtime && chrome.runtime.id) return true;
    } catch { /* contexto invalidado */ }
    orphan = true;
    return false;
  }

  function report(count) {
    if (!extensionAlive()) return;
    try {
      chrome.runtime.sendMessage({ type: "hiddenCount", count }).catch(() => {});
    } catch {
      orphan = true;
    }
  }

  function runScanner(fn) {
    try {
      return fn();
    } catch (e) {
      console.debug("[Anti Publicidad] error al revisar la página:", e);
      return 0;
    }
  }

  function scan() {
    scanTimer = null;
    if (!active) return;
    if (IS_GMAIL) hiddenTotal += runScanner(scanGmail);
    if (IS_OUTLOOK) hiddenTotal += runScanner(scanOutlook);
    if (IS_FACEBOOK) hiddenTotal += runScanner(scanFacebook);
    const genericCount = document.querySelectorAll(GENERIC_CSS_SELECTOR).length;
    const total = hiddenTotal + genericCount;
    if (total !== lastReported) {
      lastReported = total;
      report(total);
    }
  }

  function scheduleScan(delay = 250) {
    if (!scanTimer) scanTimer = setTimeout(scan, delay);
  }

  function activate() {
    if (active) return;
    active = true;
    styleEl = document.createElement("style");
    styleEl.id = "anti-publicidad-css";
    styleEl.textContent = CSS;
    (document.head || document.documentElement).appendChild(styleEl);

    observer = new MutationObserver(() => scheduleScan(IS_FACEBOOK ? 300 : IS_GMAIL || IS_OUTLOOK ? 200 : 1000));
    const start = () => {
      observer.observe(document.documentElement, { childList: true, subtree: true });
      scheduleScan(0);
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  }

  function deactivate() {
    if (!active) return;
    active = false;
    if (observer) observer.disconnect();
    if (styleEl) styleEl.remove();
    for (const el of document.querySelectorAll(`[${HIDDEN_ATTR}]`)) el.removeAttribute(HIDDEN_ATTR);
    hiddenTotal = 0;
    lastReported = -1;
    report(0);
  }

  function refresh() {
    if (settings.enabled && !isWhitelisted()) activate();
    else deactivate();
  }

  chrome.storage.sync.get(DEFAULTS).then((s) => {
    settings = { ...DEFAULTS, ...s };
    refresh();
  }).catch(() => {});

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync" || !extensionAlive()) return;
    for (const [k, { newValue }] of Object.entries(changes)) settings[k] = newValue;
    refresh();
  });
})();
