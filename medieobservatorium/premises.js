"use strict";
const models=[
  [
    "capital",
    "Markedet antas å være en særlig egnet eller overordnet fordelingsmekanisme.",
    "Kan være en avgrenset vurdering av en bestemt markedsordning.",
    "Hvilket alternativ sammenlignes markedet med, og etter hvilke mål?"
  ],
  [
    "labor",
    "Lønnsarbeid eller økonomisk bidrag gis mulig normativ betydning.",
    "Kan gjelde finansiering eller en praktisk arbeidsdeling, ikke menneskeverd.",
    "Omfatter bidrag også omsorg, frivillighet og arbeid uten lønn?"
  ],
  [
    "growth",
    "Økonomisk vekst eller effektivitet antas å ha selvstendig verdi.",
    "Vekst kan være et middel til et eksplisitt velferdsmål.",
    "Hvilket mål skal veksten tjene, og hva er kostnadene?"
  ],
  [
    "consumer",
    "Forbruk, eiendeler eller inntekt kan fungere som mål på et vellykket liv.",
    "Kan beskrive andres verdier eller økonomisk trygghet.",
    "Er status en påstand om menneskeverd eller en empirisk observasjon?"
  ],
  [
    "individual",
    "Individets ansvar kan gis forrang fremfor strukturelle forklaringer.",
    "Kan beskrive en situasjon med reell individuell handlefrihet.",
    "Hvilke institusjonelle eller materielle betingelser påvirker valget?"
  ],
  [
    "collective",
    "Kollektivets interesser kan antas å veie tyngre enn individuell frihet.",
    "Kan gjelde et konkret fellesgode med avveide rettigheter.",
    "Hvilke individuelle hensyn avveies mot fellesskapet?"
  ],
  [
    "anticapital",
    "Marked eller eierskap kan behandles som iboende skadelig.",
    "Kan kritisere en bestemt praksis eller fordeling med dokumentert skade.",
    "Gjelder argumentet alle markeder eller en avgrenset institusjon?"
  ],
  [
    "authority",
    "Eksisterende institusjoner eller autoritet kan antas å ha normativ forrang.",
    "Kan være tillit begrunnet i relevant fagkunnskap.",
    "Er begrunnelsen autoritet alene, eller tilgjengelige etterprøvbare kilder?"
  ],
  [
    "moral",
    "Politisk eller praktisk uenighet kan omformes til moralsk skyld eller fortjeneste.",
    "Kan være legitim kritikk av en konkret dokumentert handling.",
    "Hvilken moralsk norm brukes, og anvendes den konsekvent?"
  ],
  [
    "religious",
    "Offer, forsakelse eller kall kan fungere som en normativ metafor.",
    "Kan være vanlig sekulær språkbruk eller eksplisitt teologisk omtale.",
    "Er offeret et mål i seg selv, et virkemiddel eller bare en metafor?"
  ],
  [
    "nation",
    "Nasjonal tilhørighet kan gis normativ forrang.",
    "Kan gjelde en konkret offentlig institusjons geografiske ansvar.",
    "Hvilke hensyn utenfor nasjonen anerkjennes?"
  ],
  [
    "technology",
    "Teknologisk endring kan fremstilles som nødvendig eller iboende god.",
    "Kan være en etterprøvbar vurdering av en konkret teknisk løsning.",
    "Hva er mål, alternativer, kostnader og usikkerhet?"
  ],
  [
    "closure",
    "En politisk eller økonomisk løsning kan presenteres som uunngåelig.",
    "Kan beskrive en faktisk bindende begrensning.",
    "Hvilken begrensning utelukker alternativene, og er den dokumentert?"
  ],
  [
    "agenda",
    "Argumentet kan forutsette en skjult hensikt.",
    "Kan referere til en etterprøvbar plan eller dokumentert hensikt.",
    "Hva er den direkte dokumentasjonen, og hvilke alternative forklaringer finnes?"
  ],
  [
    "coordination",
    "Argumentet kan forutsette hemmelig koordinering.",
    "Kan beskrive dokumenterte avtaler eller organisering.",
    "Hvilket belegg viser faktisk koordinering fremfor parallelle interesser?"
  ],
  [
    "pattern",
    "Argumentet kan forutsette at sammentreff utgjør et planlagt mønster.",
    "Kan gjelde et statistisk eller historisk dokumentert mønster.",
    "Hva ville skilt et mønster fra tilfeldighet?"
  ],
  [
    "motive",
    "Argumentet kan forutsette kunnskap om en annens hensikt.",
    "Kan bygge på offentlig uttalte mål eller dokumentasjon.",
    "Hvilke kilder underbygger hensikten, og hva er bare fortolkning?"
  ],
  [
    "unfalsifiable",
    "Argumentet kan behandle manglende eller motsigende bevis som støtte.",
    "Kan være en gjengivelse eller kritikk av en slik argumentasjon.",
    "Hvilken observasjon ville kunne tale mot påstanden?"
  ],
  [
    "causal",
    "Argumentet kan forutsette årsakssammenheng ut fra sammenfall.",
    "Kan vise til en faktisk undersøkt kausal mekanisme.",
    "Hvilke alternative årsaker og kausale mekanismer er undersøkt?"
  ]
];
function analyzePremises(text,hits){
 if(typeof text!=="string"||text.length>50000||!Array.isArray(hits))throw Error("Ugyldig premissanalyse.");
 const index=new Map(models.map(m=>[m[0],m])),rows=[],seen=new Set();
 for(const h of hits){
  if(!h||!index.has(h.id)||!Number.isInteger(h.start)||!Number.isInteger(h.end)||h.start<0||h.end<=h.start||h.end>text.length||text.slice(h.start,h.end)!==h.match||typeof h.context!=="string"||!h.context.includes(h.match)||!text.includes(h.context))continue;
  const key=JSON.stringify([h.id,h.start,h.end]);if(seen.has(key))continue;seen.add(key);
  const [,hypothesis,alternative,question]=index.get(h.id);
  rows.push({id:h.id,meter:h.meter,start:h.start,end:h.end,evidence:h.match,context:h.context,flags:Array.isArray(h.flags)?h.flags.slice():[],hypothesis,alternative,question,status:"unconfirmed",intent:"unknown"});
 }
 return rows;
}
const api={models,analyzePremises};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else window.MediePremisser=api;
