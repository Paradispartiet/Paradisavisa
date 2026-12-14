"use strict";
const assert=require("node:assert/strict");
const {groups}=require("../medieobservatorium/measure.js");
const {rules,detect}=require("../medieobservatorium/candidates.js");
let count=0;
for(const [id,pattern] of rules)for(const phrase of pattern.split("|")){
 const s="Test: "+phrase.toUpperCase()+".";
 assert.ok(detect(s,groups).some(h=>h.id===id&&s.slice(h.start,h.end)===h.match),id+" "+phrase);count++;
}
assert.deepEqual(detect("Markedet vokste med to prosent.",groups),[]);
assert.deepEqual(detect("xmarkedet vet best",groups),[]);
assert.ok(detect("Hun avviser at markedet vet best.",groups)[0].flags.length);
assert.ok(detect("«Alle må bidra», sier han.",groups)[0].flags.length);
assert.equal(detect("Det finnes ingen alternativer. Det finnes ingen alternativer.",groups).length,2);
assert.throws(()=>detect("a".repeat(50001),groups));
console.log(count+" signalvarianter og seks grensekontroller bestått.");
