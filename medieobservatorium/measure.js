"use strict";
const groups = [
  {
    "id": "propaganda",
    "name": "Propagandameteret",
    "criteria": [
      [
        "capital",
        "Markeds- og kapitalideologi",
        "Marked, profitt eller privat eierskap presenteres som overordnet verdi; ikke ren omtale."
      ],
      [
        "labor",
        "Arbeidsmoral",
        "Lønnsarbeid fremstilles som moralsk plikt eller mål på menneskeverd."
      ],
      [
        "growth",
        "Vekst og produktivisme",
        "Vekst eller effektivitet fremstilles som mål i seg selv."
      ],
      [
        "consumer",
        "Konsum og status",
        "Forbruk, inntekt eller karriere fremstilles som mål på menneskelig verdi."
      ],
      [
        "individual",
        "Individualisme",
        "Strukturelle problemer reduseres til individuelt ansvar."
      ],
      [
        "collective",
        "Kollektivisme",
        "Fellesskap eller kollektiv kontroll gis ubetinget forrang."
      ],
      [
        "anticapital",
        "Antikapitalisme",
        "Marked, profitt eller privat eierskap fordømmes kategorisk."
      ],
      [
        "authority",
        "Autoritet og systembevaring",
        "Autoriteter eller eksisterende institusjoner fremstilles som hevet over kritikk."
      ],
      [
        "moral",
        "Moralisme",
        "Politisk uenighet omformes til skyld, dyd eller moralsk fortjeneste."
      ],
      [
        "religious",
        "Religiøse undertoner",
        "Offer, kall, frelse eller synd brukes som normativ ramme; ikke enhver metafor."
      ],
      [
        "nation",
        "Nasjonal identitet",
        "Nasjonen gis overordnet moralsk verdi på bekostning av andre hensyn."
      ],
      [
        "technology",
        "Teknologisk determinisme",
        "Teknologi fremstilles som uunngåelig fremskritt eller ubetinget løsning."
      ],
      [
        "closure",
        "Premisslukking",
        "Politiske valg fremstilles som nødvendigheter uten alternative løsninger."
      ]
    ]
  },
  {
    "id": "tabloid",
    "name": "Tabloidmeteret",
    "criteria": [
      [
        "sensation",
        "Sensasjonalisme",
        "Hendelsens betydning overdrives utover det teksten underbygger."
      ],
      [
        "clickbait",
        "Klikkagn",
        "Vesentlig informasjon holdes tilbake for å skape nysgjerrighet."
      ],
      [
        "drama",
        "Dramatisering",
        "Dramatisk språk er ute av proporsjon med den dokumenterte hendelsen."
      ],
      [
        "emotion",
        "Følelsespress",
        "Sterke emosjonelle virkemidler brukes uten tilsvarende informasjonsverdi."
      ],
      [
        "conflict",
        "Konfliktdyrking",
        "En sak omformes til personkamp eller unødvendig polarisering."
      ],
      [
        "person",
        "Personfiksering",
        "Personlighet eller kjendisstatus fortrenger sakens vesentlige forhold."
      ],
      [
        "intimacy",
        "Intimitetsdyrking",
        "Private detaljer prioriteres uten dokumentert relevans."
      ],
      [
        "simplify",
        "Forenkling",
        "Vesentlige forbehold eller relevante motargumenter forsvinner."
      ],
      [
        "headline",
        "Overskriftsavvik",
        "Overskriften lover eller antyder mer enn brødteksten dokumenterer."
      ],
      [
        "context",
        "Kontekstfattigdom",
        "En konkret nødvendig kontekst mangler; forklar hva og hvorfor."
      ],
      [
        "speculation",
        "Spekulativ dramaturgi",
        "Ubekreftede muligheter får uforholdsmessig dramatisk vekt."
      ]
    ]
  },
  {
    "id": "conspiracy",
    "name": "Konspimeteret",
    "criteria": [
      [
        "agenda",
        "Skjulte agendaer",
        "Hemmelig hensikt hevdes uten tilstrekkelig dokumentasjon i teksten."
      ],
      [
        "coordination",
        "Udokumentert samordning",
        "Aktører fremstilles som hemmelig koordinerte uten tilstrekkelig belegg."
      ],
      [
        "pattern",
        "Mønstertvang",
        "Tilfeldigheter eller løse likheter fremstilles som en samlet plan."
      ],
      [
        "motive",
        "Motivspekulasjon",
        "Andres egentlige hensikter fastslås uten tilstrekkelig belegg."
      ],
      [
        "skepticism",
        "Selektiv skepsis",
        "Ulike beviskrav brukes på sammenlignbare egne og andres påstander."
      ],
      [
        "unfalsifiable",
        "Selvbekreftelse",
        "Motbevis eller fravær av bevis behandles som bekreftelse."
      ],
      [
        "generalization",
        "Generalisering",
        "Enkelthendelser gjøres til bevis for omfattende skjulte forhold."
      ],
      [
        "causal",
        "Pseudokausalitet",
        "Sammenfall eller rekkefølge behandles som tilstrekkelig årsaksbevis."
      ],
      [
        "monopoly",
        "Sannhetsmonopol",
        "Bare egen gruppe hevdes å ha tilgang til sannheten."
      ],
      [
        "scapegoat",
        "Syndebukker",
        "Komplekse problemer tilskrives en gruppe uten nødvendig dokumentasjon."
      ]
    ]
  }
];
function evaluate(group, text, ratings){
 if(typeof text!=="string"||!text.trim())throw Error("Legg inn analysetekst.");
 if(!group||!Array.isArray(group.criteria)||!Array.isArray(ratings))throw Error("Ugyldig måling.");
 const seen=new Set(),allowed=new Set(group.criteria.map(c=>c[0])),rows=[];
 for(const r of ratings){
  if(!r||!allowed.has(r.id)||seen.has(r.id))throw Error("Ukjent eller gjentatt kriterium.");
  seen.add(r.id);
  if(r.level===null)continue;
  if(!Number.isInteger(r.level)||r.level<0||r.level>3)throw Error("Ugyldig nivå.");
  const evidence=String(r.evidence||"").trim(), note=String(r.note||"").trim();
  if(r.level>0&&(evidence.length<8||!text.includes(evidence)||note.length<10))throw Error("Positivt utslag krever ordrett tekstbelegg og begrunnelse: "+r.id);
  rows.push({id:r.id,level:r.level,evidence:r.level?evidence:"",note:r.level?note:""});
 }
 const total=group.criteria.length,reviewed=rows.length,positive=rows.filter(r=>r.level>0).length,sum=rows.reduce((s,r)=>s+r.level,0);
 return {id:group.id,method:"manual-rubric-v1",reviewed,total,positive,score:reviewed===total?Math.round(100*sum/(3*total)):null,rows};
}
const api={groups,evaluate};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else window.Medieobservatorium=api;
