"use strict";
// Experimental surface-form discovery only. Never used for scoring.
const patterns=[
 ["kurs", /\b(?:stake|staker|staket|staka)\s+ut\s+(?:(?:en|ny|redaksjonell|strategisk|politisk|klar|nytt)\s+){0,4}kurs\b/giu],
 ["sjakkmatt", /\bsjakk\s*matt\b/giu],
 ["snu-skuta", /\b(?:snu|snur|snudde|snudd)\s+(?:skuta|skuten)\b/giu],
];
function discover(text){
 if(typeof text!=="string")throw new TypeError("Expected text");
 const normalized=text.normalize("NFC");
 return patterns.flatMap(([family,pattern])=>Array.from(normalized.matchAll(pattern),m=>({family,offset:m.index,length:m[0].length,decision:"context_review_required",approved_for_scoring:false}))).sort((a,b)=>a.offset-b.offset);
}
module.exports={discover};
