"use strict";
const provenance={
  "repository": "EchoNetAHA/AHA-EchoNet",
  "path": "knowledge/dikotomiatlas/updates/2026-12-13-v17/data/leksikon/sprak/dikotomiatlas/preview.json",
  "blob": "043579aa48a1e59629d6b8b42fdcc9a8fad33e82",
  "version": "2026-12-13-v17",
  "note": "ID, tittel og relasjonstype fra AHA. Norske deteksjonsregler og kontrollspørsmål er ny lokal adapter, ikke AHA-godkjente analyser."
};
const patterns=[
  [
    "pattern:enten_eller",
    "Enten A … eller B",
    "alternativ",
    "\\benten\\s+([^.!?;\\n]{1,180}?)\\s+eller\\s+([^.!?;\\n]{1,180})",
    "Er alternativene uttømmende og gjensidig utelukkende, eller finnes mellomformer?"
  ],
  [
    "pattern:baade_og",
    "Både A … og B",
    "kombinasjon",
    "\\bbåde\\s+([^.!?;\\n]{1,180}?)\\s+og\\s+([^.!?;\\n]{1,180})",
    "Kan begge hensyn ivaretas, og under hvilke betingelser?"
  ],
  [
    "pattern:verken_eller",
    "Verken A … eller B",
    "dobbel_nektelse",
    "\\bverken\\s+([^.!?;\\n]{1,180}?)\\s+eller\\s+([^.!?;\\n]{1,180})",
    "Hva utelukkes, og hvilke alternativer står igjen?"
  ],
  [
    "pattern:og_eller",
    "A og/eller B",
    "inkluderende_alternativ",
    "([^.!?;\\n]{1,180}?)\\s+og\\s*/\\s*eller\\s+([^.!?;\\n]{1,180})",
    "Er minst ett av alternativene tilstrekkelig, eller kreves begge?"
  ],
  [
    "pattern:ikke_bare_men_ogsaa",
    "Ikke bare A … men også B",
    "utvidelse",
    "\\bikke\\s+bare\\s+([^.!?;\\n]{1,180}?),?\\s+men\\s+også\\s+([^.!?;\\n]{1,180})",
    "Utvider formuleringen perspektivet eller introduserer den en ny påstand?"
  ],
  [
    "pattern:ikke_a_men_b",
    "Ikke A … men B",
    "korrigerende_kontrast",
    "\\bikke\\s+(?!bare\\s)([^.!?;\\n]{1,180}?),?\\s+men\\s+(?!også\\s)([^.!?;\\n]{1,180})",
    "Er korrigeringen begrunnet, eller avvises et relevant perspektiv?"
  ],
  [
    "pattern:paa_den_ene_siden",
    "På den ene siden … på den andre siden",
    "avveining",
    "på\\s+den\\s+ene\\s+siden\\s+([^.!?;\\n]{1,180}?)[,;]?\\s+på\\s+den\\s+andre\\s+siden\\s+([^.!?;\\n]{1,180})",
    "Vurderes begge hensyn med samme krav til dokumentasjon?"
  ],
  [
    "pattern:med_oss_mot_oss",
    "Med oss … mot oss",
    "lojalitetspress",
    "\\bmed\\s+oss\\b[^.!?;\\n]{1,180}?\\bmot\\s+oss\\b",
    "Er nøytralitet, uenighet eller delvis støtte utelukket uten begrunnelse?"
  ],
  [
    "pattern:hvis_ikke_saa",
    "Hvis ikke A … så B",
    "betinget_todeling",
    "\\bhvis\\s+ikke\\s+([^.!?;\\n]{1,180}?),?\\s+så\\s+([^.!?;\\n]{1,180})",
    "Er konsekvensen dokumentert, eller finnes andre mulige utfall?"
  ],
  [
    "pattern:mer_a_mindre_b",
    "Mer A … mindre B",
    "antatt_avveining",
    "\\bmer\\s+([^.!?;\\n]{1,120}?),?\\s+(?:betyr|gir|krever)\\s+mindre\\s+([^.!?;\\n]{1,180})",
    "Er avveiningen reell, eller kan begge størrelser øke?"
  ],
  [
    "pattern:bare_to_muligheter",
    "Det finnes bare to muligheter",
    "lukking_av_alternativer",
    "\\bdet\\s+finnes\\s+bare\\s+to\\s+muligheter\\b",
    "Hvilke andre løsninger er utelukket, og med hvilken begrunnelse?"
  ],
  [
    "pattern:jo_mer_jo_mindre",
    "Jo mer A … desto mindre B",
    "gradert_sammenheng",
    "\\bjo\\s+mer\\s+([^.!?;\\n]{1,180}?),?\\s+(?:jo|desto)\\s+mindre\\s+([^.!?;\\n]{1,180})",
    "Er sammenhengen målt, eller er den bare retorisk antatt?"
  ]
];
function detectDichotomies(text){
 if(typeof text!=="string"||text.length>50000)throw Error("Ugyldig tekst.");
 const hits=[];
 for(const [id,title,type,pattern,question] of patterns){
  const re=new RegExp(pattern,"giu");
  for(const match of text.matchAll(re)){
   const start=match.index,end=start+match[0].length;
   const left=text.slice(Math.max(0,start-120),start),right=text.slice(end,end+120);
   const pre=left.slice(Math.max(left.lastIndexOf("."),left.lastIndexOf("!"),left.lastIndexOf("?"),left.lastIndexOf("\n"))+1);
   const stop=right.search(/[.!?\n]/),context=(pre+match[0]+(stop<0?right:right.slice(0,stop+1))).trim();
   const flags=[];
   if(/[«»“”"]/u.test(context)||/\b(?:sier|hevder|avviser|påstår|kritiserer|ifølge)\b/iu.test(context))flags.push("Mulig sitat, gjengivelse eller kritikk.");
   hits.push({id,title,type,start,end,evidence:match[0],poles:match.slice(1).map(s=>s.trim().replace(/,$/,"")),context,question,flags,status:"candidate",falseDichotomy:"undetermined"});
  }
 }
 return hits.sort((a,b)=>a.start-b.start||a.end-b.end||a.id.localeCompare(b.id));
}
const api={provenance,patterns,detectDichotomies};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else window.MedieDikotomier=api;
