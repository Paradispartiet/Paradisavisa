"use strict";
const rules=[
  [
    "reason",
    "Begrunnelse",
    "fordi|ettersom|siden|på grunn av at",
    "Underbygger begrunnelsen påstanden, eller er den bare en ny påstand?"
  ],
  [
    "cause",
    "Årsak eller konsekvens",
    "fører til at|medfører at|resulterer i at|skyldes at",
    "Hvilke kilder og alternative årsaker må undersøkes?"
  ],
  [
    "conclusion",
    "Konklusjon",
    "derfor|følgelig|av den grunn|dermed",
    "Følger konklusjonen av de oppgitte premissene?"
  ],
  [
    "qualification",
    "Forbehold",
    "selv om|til tross for at|forutsatt at|under forutsetning av at",
    "Endrer forbeholdet rekkevidden eller sikkerheten i påstanden?"
  ],
  [
    "counter",
    "Kontrast eller mulig motargument",
    "likevel|imidlertid|derimot|men",
    "Er dette et reelt motargument, en presisering eller en annen type kontrast?"
  ],
  [
    "condition",
    "Betingelse",
    "dersom|hvis|så lenge",
    "Er betingelsen nødvendig, tilstrekkelig eller bare en hypotese?"
  ],
  [
    "value",
    "Normativ påstand",
    "bør|må|burde|har plikt til å",
    "Er dette en moralsk norm, anbefaling, praktisk nødvendighet eller et gjengitt krav?"
  ],
  [
    "source",
    "Kildehenvisning",
    "ifølge|viser til|opplyser at|hevder at|mener at",
    "Hvem står bak påstanden, og hva dokumenterer kilden faktisk?"
  ]
];
function extractArguments(text){
 if(typeof text!=="string"||text.length>50000)throw Error("Ugyldig tekst.");
 const rows=[];
 for(const [role,label,pattern,question] of rules){
  const re=new RegExp("(?<![\\p{L}\\p{N}])(?:"+pattern+")(?![\\p{L}\\p{N}])","giu");
  for(const m of text.matchAll(re)){
   const start=m.index,end=start+m[0].length;
   const before=text.slice(Math.max(0,start-220),start),after=text.slice(end,end+220);
   const last=Math.max(before.lastIndexOf("."),before.lastIndexOf("!"),before.lastIndexOf("?"),before.lastIndexOf(";"),before.lastIndexOf("\n"));
   const stop=after.search(/[.!?;\n]/);
   const left=before.slice(last+1).trim(),right=(stop<0?after:after.slice(0,stop)).trim();
   const context=(before.slice(last+1)+m[0]+(stop<0?after:after.slice(0,stop+1))).trim();
   const flags=[];
   if(/[«»“”"]/u.test(context)||/(?:^|[^\p{L}])(?:sier|hevder|ifølge|mener|avviser|påstår)(?![\p{L}])/iu.test(context))flags.push("Kontroller tekststemme og gjengivelse.");
   if(/(?:^|[^\p{L}])(?:ikke|kanskje|muligens|usikkert|kan)(?![\p{L}])/iu.test(context))flags.push("Kontroller negasjon, modalitet og usikkerhet.");
   if(!left||!right)flags.push("Minst ett argumentledd må avgrenses manuelt; kan ligge utenfor setningen.");
   if(role==="reason"&&m[0].toLowerCase()==="siden")flags.push("Siden kan angi tid, ikke begrunnelse.");
   rows.push({role,label,start,end,marker:m[0],left,right,context,question,flags,status:"candidate",validity:"undetermined"});
  }
 }
 return rows.sort((a,b)=>a.start-b.start||a.end-b.end||a.role.localeCompare(b.role));
}
const api={rules,extractArguments};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else window.MedieArgumenter=api;
