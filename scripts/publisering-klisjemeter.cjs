"use strict";
const fs=require("node:fs");
const mandatory=Object.freeze([
  "sprak.html",
  "sprak.css",
  "klisjemeter/ahaKlisjebibliotek.js",
  "klisjemeter/measure.js",
  "klisjemeter/page.js",
  "klisjemeter/register.json",
  "klisjemeter/timeline.json",
  "klisjemeter/timeline-aha-sources-v27.json",
  "klisjemeter/timeline-aha-sources-v28.json",
  "klisjemeter/external-audit.json",
  "klisjemeter/self-audit.json",
  "klisjemeter/pilot.json",
  "klisjemeter/observations.json",
  "klisjemeter/article-queue.json",
  "klisjemeter/external-sample-2026-12-13.json",
  "klisjemeter/article-queue-2026-12-13-b.json",
  "klisjemeter/opinion-campaign.json",
  "klisjemeter/opinion-sample-2026-12-13.json",
  "klisjemeter/opinion-context-2026-12-13.json"
]);
// Offentlige atlasregistre og deres nettleseravhengigheter må kontrolleres uansett størrelse eller endringsliste.
const mandatoryAtlas=Object.freeze([
  "konfliktatlas.html",
  "samfunnsatlas.html",
  "kunstatlas.html",
  "sportsstatistikk.html",
  "kategoriatlas-data.json",
  "kategoriatlas-kandidater.json",
  "kategoriatlas-kunnskap.json",
  "kategoriatlas-statistikk.json",
  "kategoriatlas.mjs",
  "kategoriatlas-kandidater.mjs",
  "kategoriatlas-kunnskap.mjs",
  "kategoriatlas-statistikk.mjs",
  "kategoriatlas.css",
  "atlas-redaksjon.html",
  "atlas-redaksjon.css",
  "atlas-redaksjon-ui.mjs",
  "atlas-redaksjon.mjs",
  "scripts/aha-redaksjonsbro.mjs",
  "scripts/motta-aha-redaksjonsresultat.mjs",
  "scripts/atlas-kunnskapsregister.mjs",
  "scripts/atlas-source-hash.mjs",
  "nyhetsstats.html",
  "nyhetsstats.css",
  "nyhetsstats.mjs",
  "nyhetsstats-atlas.mjs",
  "nyhetsstats-aha-kontekst.mjs",
  "nyhetsstats-atlas-inntak.mjs"
]);
const allMandatory=Object.freeze([...mandatory,...mandatoryAtlas]);
function selectCandidates(required, changed, fileSystem=fs){
  // Disse filene må finnes og kontrolleres ved enhver publisering.
  // Endringslisten kan være tom, og størrelsesgrensen kan ikke hoppe over dem.
  for(const path of mandatory){
    if(!fileSystem.existsSync(path)||!fileSystem.statSync(path).isFile()){
      throw Error("Obligatorisk Klisjemeter-fil mangler: "+path);
    }
  }
  for(const path of mandatoryAtlas){
    if(!fileSystem.existsSync(path)||!fileSystem.statSync(path).isFile())throw Error("Obligatorisk Kategoriatlas-fil mangler: "+path);
  }
  return [...new Set([...allMandatory,...required,...changed])].filter(file=>{
    if(allMandatory.includes(file))return true;
    if(!/\.(?:html|css|js|json|xml|txt|svg|png|jpe?g|webp|webmanifest)$/i.test(file))return false;
    if(file.split("/").some(part=>part.startsWith(".")))return false;
    if(file.startsWith("scripts/")||file.startsWith("node_modules/"))return false;
    if(!fileSystem.existsSync(file)||!fileSystem.statSync(file).isFile())return false;
    return fileSystem.statSync(file).size<=2_000_000;
  });
}
module.exports={mandatory,mandatoryAtlas,allMandatory,selectCandidates};
