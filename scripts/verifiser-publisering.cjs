"use strict";
const fs = require("node:fs");
const {selectCandidates,mandatoryAtlas}=require("./publisering-klisjemeter.cjs");

const origin = "https://paradispartiet.github.io/Paradisavisa/";
const sha = process.env.GITHUB_SHA || "manual";
const eventPath = process.env.GITHUB_EVENT_PATH;
const required = ["index.html", "styles.css", "avisdesign.css",
  "qa/radio-media-session.html",
  "script.js", "service-worker.js", "notiser.json", "Nyhetshjul.json",
  "Sportshjul.json",
  // Kulturhjul og filmanbefaling skal være identiske med den publiserte versjonen.
  "Kulturhjul.json",
  "artikler/2026-11-11-surplus-filmanbefaling.html",
  "Bilder/Kultur/2026-11-11-surplus-forbruk.svg",
  "Nyhetshjul2.json",
  "artikler/2026-11-10-bankene-tjener-milliarder.html",
  "artikler/2026-11-10-norden-teknologigigantene.html",
  "Bilder/Artikler/feature06-bankene-hovedbilde-2026.webp",
  "Bilder/Artikler/feature06-bankene-sekundaerillustrasjon-2026.webp",
  "Bilder/Artikler/feature07-nordisk-digital-suverenitet-hovedbilde-2026.webp",
  "Bilder/Artikler/feature07-nordisk-digital-suverenitet-sekundaerillustrasjon-2026.webp",
  "artikler/2026-11-05-ronaldo-landslagsavskjed.html",
  "Bilder/Artikler/2026-11-07-ronaldo-hovedbilde-portrett.webp",
  "Bilder/Artikler/2026-11-06-ronaldo-symbolmettet-analyse.webp"];
required.push(...["artikler/2026-12-09-norske-kritiske-raavarer-20261209.html","Bilder/Artikler/2026-12-09-norske-kritiske-raavarer-20261209.webp","artikler/2026-12-09-pressefrihet-rsf-20261209.html","Bilder/Artikler/2026-12-09-pressefrihet-rsf-20261209.webp","artikler/2026-12-09-spotify-nedbemanning-20261209.html","Bilder/Artikler/2026-12-09-spotify-nedbemanning-20261209.webp","artikler/2026-12-09-flyruter-midtosten-20261209.html","Bilder/Artikler/2026-12-09-flyruter-midtosten-20261209.webp","bilder/notiser/notis-okologisk-jordbruk-20261209.webp","bilder/notiser/notis-hongkong-tordenvaer-20261209.webp"]);
// Fire godkjente hovedbilder fra PR #316.
required.push(...["artikler/2026-12-09-storbritannia-sosiale-medier-20261209.html","Bilder/Artikler/2026-12-09-storbritannia-sosiale-medier-20261209-situasjon.webp","artikler/2026-12-08-fn-generalsekretaer-20261208.html","Bilder/Artikler/2026-12-08-fn-generalsekretaer-20261208-situasjon.webp","artikler/2026-12-08-norge-wales-vm-20261205.html","Bilder/Artikler/2026-12-08-norge-wales-vm-20261205-situasjon.webp","artikler/2026-12-08-new-york-times-grok-soksmal-20261208.html","Bilder/Artikler/2026-12-08-new-york-times-grok-soksmal-20261208-situasjon.webp"]);
required.push(...["artikler/2026-12-09-norske-kritiske-raavarer-20261209.html","Bilder/Artikler/2026-12-09-norske-kritiske-raavarer-20261209-heroeya.webp","Bilder/Artikler/2026-12-09-norske-kritiske-raavarer-20261209-fensfeltet.webp","artikler/2026-12-08-juleroser-20261203.html","Bilder/Artikler/2026-12-08-juleroser-20261203-juleroser.jpg"]);
required.push(...["artikler/2026-12-08-statsbudsjettet-2027-20261207.html", "Bilder/Artikler/2026-12-08-statsbudsjettet-2027-20261207-pressekonferanse.webp"]);
// Obligatorisk bytekontroll av alle offentlige artikkel- og bildefiler i desemberpulje 5 og 6.
const mandatoryEditorial = ["artikler/2026-12-11-prisveksten-november-20261210.html","Bilder/Artikler/2026-12-11-prisveksten-november-20261210.webp","artikler/2026-12-11-eu-produktsikkerhet-netthandel-20261210.html","Bilder/Artikler/2026-12-11-eu-produktsikkerhet-netthandel-20261210.webp","artikler/2026-12-11-europeiske-bildeleprodusenter-20261210.html","Bilder/Artikler/2026-12-11-europeiske-bildeleprodusenter-20261210.webp","bilder/notiser/notis-telia-ice-nettverk-20261210.webp","bilder/notiser/notis-eu-langtidsbudsjett-20261210.webp","bilder/notiser/notis-eu-militaer-mobilitet-20261210.webp","bilder/notiser/notis-pillay-straffedomstolen-20261210.webp","bilder/notiser/notis-kreftceller-sukkerstoffskifte-20261210.webp","bilder/notiser/notis-verdens-tareskoger-20261210.webp","bilder/notiser/notis-nih-forskningsbevilgninger-20261212.webp","artikler/2026-12-12-trondheim-spektrum-brann-20261212.html","Bilder/Artikler/2026-12-12-trondheim-spektrum-brann-20261212.webp","artikler/2026-12-12-tre-uloste-matematiske-problemer-20261212.html","Bilder/Artikler/2026-12-12-tre-uloste-matematiske-problemer-20261212.webp","artikler/2026-12-12-ungdomsoppror-dyrtid-20261212.html","Bilder/Artikler/2026-12-12-ungdomsoppror-dyrtid-20261212.webp","bilder/notiser/notis-gigantiske-radiobobler-20261212.webp","artikler/2026-12-13-ethel-caterham-117-aar-20261212.html","Bilder/Artikler/2026-12-13-ethel-caterham-117-aar-20261212.webp","artikler/2026-12-13-guggenheim-abu-dhabi-aapner-20261212.html","Bilder/Artikler/2026-12-13-guggenheim-abu-dhabi-aapner-20261212.webp","bilder/notiser/notis-geminidene-20261213.webp","paradisoslo.html","kulturkalender.html","kulturkalender.js","paradisoslo.js","lokalavis.css","data/kulturkalender.json","data/paradisoslo-nyheter.json"];
required.push(...mandatoryEditorial);
const changed = [];

if (eventPath && fs.existsSync(eventPath)) {
  try {
    const event = JSON.parse(fs.readFileSync(eventPath, "utf8"));
    for (const commit of event.commits || []) {
      changed.push(...(commit.added || []), ...(commit.modified || []));
    }
  } catch (error) {
    console.warn("Kunne ikke lese endringslisten:", error.message);
  }
}

let candidates;
try {
  candidates=selectCandidates(required,changed,fs,mandatoryAtlas);
  for (const file of mandatoryEditorial) {
    if (!fs.existsSync(file) || !fs.statSync(file).isFile() || !candidates.includes(file)) {
      throw Error("Obligatorisk redaksjonell fil mangler eller er utelatt fra publiseringskontrollen: " + file);
    }
  }
}
catch(error){console.error(error.message);process.exit(1);}

if (candidates.length === 0) {
  console.error("Ingen offentlige filer å verifisere – kontrollen kan ikke godkjennes.");
  process.exit(1);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkFile(file, attempt) {
  const relativeUrl = file.split("/").map(encodeURIComponent).join("/");
  const url = new URL(relativeUrl, origin);
  url.searchParams.set("verify", sha + "-" + attempt);
  const response = await fetch(url, {
    headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" },
    signal: AbortSignal.timeout(18000)
  });
  if (!response.ok) return file + ": HTTP " + response.status;
  const deployed = Buffer.from(await response.arrayBuffer());
  const source = fs.readFileSync(file);
  if (!source.equals(deployed)) return file + ": offentlig innhold er ikke siste versjon";
  return null;
}

(async () => {
  const maxAttempts = 48; // Gir Pages tid til bygging og CDN-oppdatering.
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const errors = [];
    for (const file of candidates) {
      try {
        const error = await checkFile(file, attempt);
        if (error) errors.push(error);
      } catch (error) {
        errors.push(file + ": " + error.message);
      }
    }
    if (errors.length === 0) {
      console.log("PUBLISERT: Offentlig GitHub Pages matcher main (" + sha + ")");
      console.log("Verifiserte filer: " + candidates.join(", "));
      process.exit(0);
    }
    if (attempt === maxAttempts) {
      console.error("PUBLISERING IKKE VERIFISERT: " + errors.join(" | "));
      process.exit(1);
    }
    if (attempt === 1 || attempt % 5 === 0) {
      console.log("Forsøk " + attempt + "/" + maxAttempts + ": " + errors.slice(0, 3).join(" | "));
    }
    await delay(12000);
  }
})().catch(error => {
  console.error("Publiseringskontroll feilet:", error);
  process.exit(1);
});
