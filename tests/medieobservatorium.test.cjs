"use strict";
const assert=require("node:assert/strict");
const {groups,evaluate}=require("../medieobservatorium/measure.js");
const text="Alle må arbeide for å fortjene respekt.";
assert.equal(groups.length,3);
for(const group of groups){
 const zeros=group.criteria.map(c=>({id:c[0],level:0}));
 assert.equal(new Set(group.criteria.map(c=>c[0])).size,group.criteria.length);
 assert.equal(evaluate(group,text,zeros).score,0);
 assert.equal(evaluate(group,text,[]).score,null);
 assert.equal(evaluate(group,text,zeros.slice(1)).score,null);
 assert.equal(evaluate(group,text,zeros.map(r=>({...r,level:3,evidence:text,note:"Fiktivt testbelegg."}))).score,100);
 assert.throws(()=>evaluate(group,text,[{id:zeros[0].id,level:1,evidence:"oppdiktet belegg",note:"Fiktivt testbelegg."}]));
 assert.throws(()=>evaluate(group,text,[{id:zeros[0].id,level:4}]));
 assert.throws(()=>evaluate(group,text,[zeros[0],zeros[0]]));
 assert.throws(()=>evaluate(group,text,[{id:"unknown",level:0}]));
 assert.throws(()=>evaluate(group,text,[{id:zeros[0].id,level:1,evidence:text,note:"kort"}]));
 assert.throws(()=>evaluate(group,"",zeros));
}
console.log("Medieobservatorium: alle rubrikktester bestått.");
