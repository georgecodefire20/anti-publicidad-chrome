// Listas compartidas por el service worker, el script de contenido y el generador de reglas.
// Si agregas o quitas dominios aquí, ejecuta:  node tools/generar-reglas.js
// para regenerar los archivos de /rules y luego recarga la extensión en chrome://extensions.

(function (root) {
  const AP_LISTS = {
    // Redes de publicidad (se bloquean scripts, iframes, imágenes, etc.).
    adDomains: [
      // Google
      "doubleclick.net", "googlesyndication.com", "googleadservices.com",
      "adservice.google.com", "pagead2.googlesyndication.com", "googletagservices.com",
      // Microsoft / Outlook / MSN
      "adnxs.com", "adnxs-simple.com", "ads.msn.com", "adsyndication.msn.com",
      "rad.msn.com", "ads1.msn.com", "ads1.msads.net", "msads.net",
      "outlookads.live.com", "ads.yahoo.com", "advertising.com",
      // Exchanges y SSP/DSP
      "adsrvr.org", "criteo.com", "criteo.net", "pubmatic.com", "rubiconproject.com",
      "openx.net", "casalemedia.com", "amazon-adsystem.com", "media.net",
      "adform.net", "smartadserver.com", "yieldmo.com", "sharethrough.com",
      "teads.tv", "33across.com", "indexww.com", "contextweb.com", "lijit.com",
      "sovrn.com", "bidswitch.net", "triplelift.com", "3lift.com", "gumgum.com",
      "spotxchange.com", "spotx.tv", "springserve.com", "smaato.net",
      "serving-sys.com", "flashtalking.com", "adroll.com", "mathtag.com",
      "adtech.de", "yieldmanager.com", "zedo.com", "adtelligent.com",
      "districtm.io", "emxdgt.com", "rhythmone.com", "undertone.com",
      "yieldlab.net", "adition.com", "improvedigital.com", "connatix.com",
      "primis.tech", "vidoomy.com", "seedtag.com", "richaudience.com",
      // Anuncios "nativos" / recomendados
      "taboola.com", "outbrain.com", "revcontent.com", "mgid.com",
      "zergnet.com", "adskeeper.com", "adskeeper.co.uk", "content.ad",
      "nativo.com", "plista.com", "ligatus.com",
      // Pop-ups, pop-unders y redes agresivas
      "popads.net", "popcash.net", "propellerads.com", "propellerclick.com",
      "adsterra.com", "adsterratools.com", "exoclick.com", "exosrv.com",
      "juicyads.com", "trafficjunky.net", "hilltopads.net", "hilltopads.com",
      "adcash.com", "onclickads.net", "onclkds.com", "clickadu.com",
      "admaven.com", "ad-maven.com", "bidvertiser.com", "infolinks.com",
      "popmyads.com", "clickaine.com", "a-ads.com", "coinzilla.com",
      "richpush.co", "pushame.com", "push-ad.com", "evadav.com",
      "galaksion.com", "monetag.com", "trafficstars.com", "tsyndicate.com",
      // Verificación de anuncios
      "adsafeprotected.com", "doubleverify.com", "moatads.com",
      // Redes sociales (solo publicidad)
      "ads-twitter.com", "ads.linkedin.com", "ads.pinterest.com",
      "an.facebook.com", "ads.tiktok.com"
    ],

    // Rastreadores y analítica de terceros.
    trackerDomains: [
      "google-analytics.com", "analytics.google.com", "googletagmanager.com",
      "scorecardresearch.com", "quantserve.com", "quantcount.com",
      "hotjar.com", "hotjar.io", "mouseflow.com", "clarity.ms", "fullstory.com",
      "crazyegg.com", "chartbeat.com", "chartbeat.net", "bat.bing.com",
      "analytics.tiktok.com", "ct.pinterest.com", "px.ads.linkedin.com",
      "bluekai.com", "krxd.net", "everesttech.net", "eyeota.net", "tapad.com",
      "agkn.com", "rlcdn.com", "crwdcntrl.net", "adsymptotic.com",
      "omtrdc.net", "2o7.net", "exelator.com", "addthis.com", "sharethis.com",
      "mxpnl.com", "luckyorange.com", "inspectlet.com", "smartlook.com",
      "yandex-metrica.ru", "mc.yandex.ru", "statcounter.com", "histats.com"
    ],

    // Rastreadores que comparten dominio con servicios útiles: se bloquean por ruta.
    // (El píxel de Facebook en otras webs, sin afectar a facebook.com.)
    trackerUrlFilters: [
      "||facebook.com/tr/", "||facebook.com/tr?", "||connect.facebook.net^*/fbevents.js",
      "||connect.facebook.net/signals/"
    ],

    // Acortadores que muestran publicidad antes del enlace real.
    // Se bloquean y se muestra una página para decidir si continuar.
    adShorteners: [
      "adf.ly", "j.gs", "q.gs", "ay.gy", "ouo.io", "ouo.press",
      "linkvertise.com", "linkvertise.net", "link-to.net", "up-to-down.net",
      "direct-link.net", "file-link.net", "link-center.net", "link-hub.net",
      "link-target.net", "shorte.st", "sh.st", "gestyy.com", "ceesty.com",
      "corneey.com", "destyy.com", "festyy.com", "bc.vc", "adfoc.us",
      "exe.io", "exey.io", "exe.app", "shrinkme.io", "shrinkme.us",
      "shrinkearn.com", "za.gl", "cuty.io", "cutty.app", "clk.sh", "fc.lc",
      "fc-lc.com", "gplinks.co", "gplinks.in", "adshrink.it", "cpmlink.net",
      "linkshrink.net", "oke.io", "stfly.me", "uii.io", "boost.ink",
      "sub2unlock.com", "sub2unlock.net", "rekonise.com", "mboost.me",
      "social-unlock.com", "letsboost.net", "shrtfly.com", "clicksfly.com",
      "linkbucks.com", "adshort.co", "shortzon.com", "earnow.online",
      "short.pe", "droplink.co", "tinyurl.is", "ez4short.com", "lnks.gd"
    ],

    // Acortadores comunes SIN publicidad (opcional, desactivado por defecto).
    // Si se activa la opción, se muestra el destino real antes de abrirlos.
    plainShorteners: [
      "bit.ly", "bitly.com", "tinyurl.com", "t.co", "goo.gl", "ow.ly",
      "is.gd", "v.gd", "buff.ly", "rebrand.ly", "cutt.ly", "shorturl.at",
      "tiny.cc", "rb.gy", "s.id", "t.ly", "lnkd.in", "bl.ink", "short.io",
      "soo.gd", "bitly.ws", "trib.al", "dlvr.it"
    ],

    // Servicios que "envuelven" enlaces para rastrear clics.
    // host (texto = dominio o subdominio; RegExp = patrón) -> parámetros donde viene la URL real.
    redirectWrappers: [
      { host: /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/, path: /^\/url$/, params: ["q", "url"] },
      { host: "safelinks.protection.outlook.com", path: null, params: ["url"] },
      { host: "statics.teams.cdn.office.net", path: /evergreen-assets\/safelinks/, params: ["url"] },
      { host: "l.facebook.com", path: /^\/l\.php$/, params: ["u"] },
      { host: "lm.facebook.com", path: /^\/l\.php$/, params: ["u"] },
      { host: "l.messenger.com", path: /^\/l\.php$/, params: ["u"] },
      { host: "l.instagram.com", path: null, params: ["u"] },
      { host: "youtube.com", path: /^\/redirect$/, params: ["q"] },
      { host: "t.umblr.com", path: /^\/redirect$/, params: ["z"] },
      { host: "steamcommunity.com", path: /^\/linkfilter\/?$/, params: ["url", "u"] },
      { host: "slack-redir.net", path: /^\/link$/, params: ["url"] },
      { host: "linkedin.com", path: /^\/safety\/go\/?$/, params: ["url"] },
      { host: "disq.us", path: /^\/url$/, params: ["url"] },
      { host: "away.vk.com", path: /^\/away\.php$/, params: ["to"] },
      { host: "vk.com", path: /^\/away\.php$/, params: ["to"] },
      { host: "exit.sc", path: null, params: ["url"] },
      { host: "deref-gmx.net", path: /^\/mail\/client\/.*\/dereferrer/, params: ["redirectUrl"] },
      { host: "deref-web.de", path: /^\/mail\/client\/.*\/dereferrer/, params: ["redirectUrl"] },
      { host: "href.li", path: null, params: [] },
      { host: "urldefense.com", path: /^\/v3\//, params: [] }
    ],

    // Parámetros de rastreo que se eliminan de los enlaces externos.
    trackingParams: [
      "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
      "utm_id", "utm_name", "utm_reader", "utm_social", "utm_brand",
      "fbclid", "gclid", "dclid", "gbraid", "wbraid", "msclkid", "yclid",
      "mc_cid", "mc_eid", "igshid", "_hsenc", "_hsmi", "mkt_tok", "ttclid",
      "twclid", "li_fat_id", "oly_anon_id", "oly_enc_id", "vero_id", "rb_clickid",
      "s_cid", "ncid", "ref_src", "spm"
    ],

    // Etiquetas que Gmail y Outlook ponen a los correos patrocinados.
    adLabels: [
      "Ad", "Ads", "Anuncio", "Anuncios", "Publicidad", "Patrocinado",
      "Patrocinada", "Sponsored", "Promoted", "Annonce", "Sponsorisé",
      "Anzeige", "Gesponsert", "Annuncio", "Sponsorizzato", "Anúncio",
      "Patrocinado(a)", "Reklama", "Advertentie", "Gesponsord"
    ]
  };

  root.AP_LISTS = AP_LISTS;
  if (typeof module !== "undefined") module.exports = AP_LISTS;
})(typeof self !== "undefined" ? self : globalThis);
