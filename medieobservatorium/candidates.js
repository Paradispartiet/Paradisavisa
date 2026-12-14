"use strict";
const rules=[
  [
    "capital",
    "markedet vet best|markedet løser alt|profitt må komme først|privat eierskap er alltid best"
  ],
  [
    "labor",
    "alle må bidra|det må lønne seg å jobbe|arbeid gir mennesket verdi|arbeid er en moralsk plikt|fortjene respekt gjennom arbeid"
  ],
  [
    "growth",
    "vekst for enhver pris|vekst er løsningen|produktivitet fremfor alt|effektivitet må komme først"
  ],
  [
    "consumer",
    "suksess måles i penger|du er hva du eier|rikdom er et tegn på suksess"
  ],
  [
    "individual",
    "bare deg selv å skylde på|alle er sin egen lykkes smed|fattigdom er et valg"
  ],
  [
    "collective",
    "individet må alltid vike|fellesskapet kommer alltid først|kollektivet står over individet"
  ],
  [
    "anticapital",
    "all profitt er tyveri|alt privat eierskap er utnyttelse|markedet er roten til alt ondt"
  ],
  [
    "authority",
    "myndighetene vet best|systemet må forsvares for enhver pris|autoriteten skal ikke utfordres"
  ],
  [
    "moral",
    "burde skamme seg|moralsk forkastelig|fortjener ikke respekt|svik mot fellesskapet"
  ],
  [
    "religious",
    "ofre oss for fremtiden|ofre noe i dag|vårt hellige kall|synd mot fellesskapet|forsakelse er vår plikt"
  ],
  [
    "nation",
    "nasjonen fremfor alt|nasjonen kommer alltid først|ekte nordmenn må"
  ],
  [
    "technology",
    "teknologien vil løse alt|teknologisk fremskritt er uunngåelig|digitalisering er den eneste løsningen"
  ],
  [
    "closure",
    "det finnes ingen alternativer|det er ingen vei utenom|vi har ikke noe valg|eneste mulige løsning"
  ],
  [
    "sensation",
    "sjokkerende avsløring|helt uten sidestykke|verden har aldri sett maken|sensasjonell avsløring"
  ],
  [
    "clickbait",
    "du vil ikke tro|dette skjedde så|se hva som skjedde|dette må du se|slik gikk det"
  ],
  [
    "drama",
    "full krise|totalt kaos|dramatisk vending|fullstendig kollaps"
  ],
  [
    "emotion",
    "sjokk og vantro|raser mot|alle er rasende|frykter det verste"
  ],
  [
    "conflict",
    "går til angrep på|full krig mellom|knuser motstanderen|oppgjør på liv og død"
  ],
  [
    "person",
    "stjernens hemmelighet|kjendisens avsløring"
  ],
  [
    "intimacy",
    "avslører sitt sexliv|intime detaljer|soveromshemmeligheter"
  ],
  [
    "simplify",
    "alt skyldes én ting|så enkelt er det|det er bare to muligheter"
  ],
  [
    "speculation",
    "kan bli en katastrofe|kan være starten på slutten|frykter at alt rakner"
  ],
  [
    "agenda",
    "skjult agenda|hemmelig agenda|den egentlige planen|det de ikke vil at du skal vite"
  ],
  [
    "coordination",
    "koordinerer i hemmelighet|hemmelig nettverk|styrer alt fra kulissene|trekker i trådene"
  ],
  [
    "pattern",
    "ingen tilfeldighet|alt henger sammen|brikkene faller på plass"
  ],
  [
    "motive",
    "deres egentlige motiv|det egentlige målet deres|de vil i virkeligheten"
  ],
  [
    "unfalsifiable",
    "mangelen på bevis er bevis|fraværet av bevis bekrefter|benektelsen beviser|motbevisene bekrefter"
  ],
  [
    "generalization",
    "dette ene tilfellet beviser at|dette viser hva alle egentlig gjør"
  ],
  [
    "causal",
    "kan ikke være tilfeldig at|derfor må det være en sammenheng"
  ],
  [
    "monopoly",
    "bare vi kjenner sannheten|bare vi ser hva som skjer|alle andre er hjernevasket"
  ],
  [
    "scapegoat",
    "skyld i alle våre problemer|står bak alt som går galt"
  ]
];
function detect(text,groups){
 if(typeof text!=="string"||text.length>50000)throw Error("Teksten må være maksimalt 50 000 tegn.");
 const owners=new Map(groups.flatMap(g=>g.criteria.map(c=>[c[0],g.id])));
 const hits=[];
 for(const [id,pattern] of rules){
  if(!owners.has(id))throw Error("Ukjent kriterium i signalregisteret: "+id);
  const re=new RegExp("(?<![\\p{L}\\p{N}])(?:"+pattern+")(?![\\p{L}\\p{N}])","giu");
  for(const m of text.matchAll(re)){
   const start=m.index,end=start+m[0].length;
   const left=text.slice(Math.max(0,start-160),start),right=text.slice(end,Math.min(text.length,end+160));
   const pre=left.slice(Math.max(left.lastIndexOf("."),left.lastIndexOf("!"),left.lastIndexOf("?"),left.lastIndexOf("\n"))+1);
   const cut=right.search(/[.!?\n]/);
   const post=cut===-1?right:right.slice(0,cut+1);
   const context=pre+m[0]+post,flags=[];
   if(/[«»“”„"]/u.test(context))flags.push("mulig sitat eller distansering");
   if(/(?:^|[^\p{L}])(?:ikke|aldri|avviser|benekter|avkreftet|kritiserer|ironisk|satire|hevder|påstår|ifølge|sier)(?![\p{L}])/iu.test(context))flags.push("mulig negasjon, gjengivelse eller kritikk");
   if(/\b(?:dokumentert|dokumentasjon|bevis|retten|rapport|etterforskning)\b/iu.test(context))flags.push("kontroller kildebelegg");
   hits.push({meter:owners.get(id),id,start,end,match:m[0],context:context.trim(),flags});
  }
 }
 return hits.sort((a,b)=>a.start-b.start||a.end-b.end||a.id.localeCompare(b.id));
}
const api={rules,detect};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else window.MedieKandidater=api;
