"use strict";
const assert=require("node:assert/strict");
const {provenance,patterns,detectDichotomies}=require("../medieobservatorium/dichotomies.js");
const cases=[
  [
    "pattern:enten_eller",
    "Enten arbeider vi eller hviler vi."
  ],
  [
    "pattern:baade_og",
    "Både arbeid og hvile er viktig."
  ],
  [
    "pattern:verken_eller",
    "Verken vekst eller kutt hjelper."
  ],
  [
    "pattern:og_eller",
    "Arbeid og/eller utdanning."
  ],
  [
    "pattern:ikke_bare_men_ogsaa",
    "Ikke bare arbeid, men også omsorg."
  ],
  [
    "pattern:ikke_a_men_b",
    "Ikke profitt, men trygghet."
  ],
  [
    "pattern:paa_den_ene_siden",
    "På den ene siden frihet, på den andre siden trygghet."
  ],
  [
    "pattern:med_oss_mot_oss",
    "Er du ikke med oss, er du mot oss."
  ],
  [
    "pattern:hvis_ikke_saa",
    "Hvis ikke vi handler, så taper vi."
  ],
  [
    "pattern:mer_a_mindre_b",
    "Mer kontroll gir mindre frihet."
  ],
  [
    "pattern:bare_to_muligheter",
    "Det finnes bare to muligheter."
  ],
  [
    "pattern:jo_mer_jo_mindre",
    "Jo mer kontroll, desto mindre frihet."
  ]
];
assert.equal(new Set(patterns.map(p=>p[0])).size,12);
assert.equal(provenance.blob,"043579aa48a1e59629d6b8b42fdcc9a8fad33e82");
for(const [id,text] of cases){
 const row=detectDichotomies(text).find(h=>h.id===id);
 assert.ok(row,id);
 assert.equal(text.slice(row.start,row.end),row.evidence);
 assert.equal(row.status,"candidate");
 assert.equal(row.falseDichotomy,"undetermined");
}
assert.deepEqual(detectDichotomies("Arbeid og hvile."),[]);
assert.deepEqual(detectDichotomies("Enten dette. Eller noe annet."),[]);
assert.ok(detectDichotomies("«Enten arbeid eller fattigdom», hevder han.")[0].flags.length);
assert.ok(!detectDichotomies("Ikke bare arbeid, men også omsorg.").some(h=>h.id==="pattern:ikke_a_men_b"));
assert.throws(()=>detectDichotomies("x".repeat(50001)));
console.log("12 atlasmønstre og grensekontroller bestått.");
