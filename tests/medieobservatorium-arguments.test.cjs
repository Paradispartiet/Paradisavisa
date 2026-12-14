"use strict";
const assert=require("node:assert/strict");
const {rules,extractArguments}=require("../medieobservatorium/arguments.js");
const examples=[
  [
    "reason",
    "Vi bør endre ordningen fordi den er dyr."
  ],
  [
    "cause",
    "Endringen fører til at færre søker."
  ],
  [
    "conclusion",
    "Utgiftene stiger, derfor bør vi undersøke ordningen."
  ],
  [
    "qualification",
    "Selv om tiltaket virker, er det dyrt."
  ],
  [
    "counter",
    "Tiltaket virker, men prisen er høy."
  ],
  [
    "condition",
    "Hvis utgiftene øker, må vi vurdere budsjettet."
  ],
  [
    "value",
    "Vi bør prioritere helse."
  ],
  [
    "source",
    "Ifølge rapporten falt utgiftene."
  ]
];
assert.equal(new Set(rules.map(r=>r[0])).size,8);
for(const [role,text] of examples){
 const row=extractArguments(text).find(r=>r.role===role);
 assert.ok(row,role);
 assert.equal(text.slice(row.start,row.end),row.marker);
 assert.ok(text.includes(row.context));
 assert.equal(row.status,"candidate");
 assert.equal(row.validity,"undetermined");
}
assert.deepEqual(extractArguments("En formålstjenlig meny."),[]);
assert.ok(extractArguments("Siden 2020 har vi målt.").find(r=>r.role==="reason").flags.some(f=>f.includes("tid")));
assert.ok(extractArguments("«Vi bør arbeide», sier hun.").find(r=>r.role==="value").flags.some(f=>f.includes("tekststemme")));
assert.ok(extractArguments("Vi bør kanskje endre ordningen.")[0].flags.some(f=>f.includes("usikkerhet")));
assert.equal(extractArguments("Først. Derfor må vi undersøke.").find(r=>r.role==="conclusion").left,"");
assert.throws(()=>extractArguments("a".repeat(50001)));
console.log("8 argumentroller og 6 grensekontroller bestått.");
