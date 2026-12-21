// Genera rules/ads.json, rules/trackers.json y rules/shorteners.json a partir de lists.js.
// Uso:  node tools/generar-reglas.js
const fs = require("fs");
const path = require("path");
const L = require("../lists.js");

const outDir = path.join(__dirname, "..", "rules");
fs.mkdirSync(outDir, { recursive: true });

const uniq = (arr) => [...new Set(arr.map((d) => d.toLowerCase().trim()))].sort();

function blockRule(id, domains, extra = {}) {
  return {
    id,
    priority: 1,
    action: { type: "block" },
    condition: {
      requestDomains: uniq(domains),
      // La página principal no se bloquea aquí (eso lo gestiona background.js).
      excludedResourceTypes: ["main_frame"],
      ...extra
    }
  };
}

const trackerPathRules = L.trackerUrlFilters.map((urlFilter, i) => ({
  id: 2 + i,
  priority: 1,
  action: { type: "block" },
  condition: { urlFilter, domainType: "thirdParty", excludedResourceTypes: ["main_frame"] }
}));

const files = {
  "ads.json": [blockRule(1, L.adDomains, { domainType: "thirdParty" })],
  "trackers.json": [blockRule(1, L.trackerDomains, { domainType: "thirdParty" }), ...trackerPathRules],
  "shorteners.json": [blockRule(1, L.adShorteners)]
};

for (const [name, rules] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, name), JSON.stringify(rules, null, 2) + "\n");
  console.log(`rules/${name}: ${rules[0].condition.requestDomains.length} dominios`);
}

// Listas que necesita background.js: se escriben dentro del propio archivo, entre
// las marcas LISTAS-INICIO y LISTAS-FIN, para que no dependa de otros archivos.
const bg = {
  adDomains: uniq(L.adDomains),
  adShorteners: uniq(L.adShorteners),
  plainShorteners: uniq(L.plainShorteners)
};
const bgFile = path.join(__dirname, "..", "background.js");
const src = fs.readFileSync(bgFile, "utf8");
const re = /(\/\/ LISTAS-INICIO\r?\n)[\s\S]*?(\r?\n\/\/ LISTAS-FIN)/;
if (!re.test(src)) throw new Error("No se encontraron las marcas LISTAS-INICIO / LISTAS-FIN en background.js");
const block = `const L = ${JSON.stringify(bg)};`;
fs.writeFileSync(bgFile, src.replace(re, (_, a, b) => a + block + b));
console.log("background.js: listas incrustadas");
