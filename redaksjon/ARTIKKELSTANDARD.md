# Paradisavisa – kanonisk artikkelstandard

**Status:** Gjeldende redaksjonell utformingsstandard fra 11. november 2026. Utvidet 19. desember 2026 med to-bilders minimum, dokumentasjon av omfang og detaljerte sjangeroppskrifter.

**Én kilde til sannhet:** Denne veilederen fastsetter **artikkelens oppbygning, kildeplassering og lesbarhet**. Den operative HTML-malen er [Maler/mal-artikkel.html](../Maler/mal-artikkel.html), med [artikkel.css](../artikkel.css). [LEVENDE-ARTIKLER.md](LEVENDE-ARTIKLER.md) er den utfyllende komponenthåndboken for polls/avstemninger, faktabokser, forstørrbare grafer, interaktive tidslinjer og forklaringsgrafikk; [artikkel-demo.html](artikkel-demo.html) demonstrerer komponentene. Bildets motiv, etikk, produksjon og godkjenning følger [BILDEHANDBOK.md](BILDEHANDBOK.md). [REDAKSJONSPLAN.md](../REDAKSJONSPLAN.md) styrer faktakontroll, redaksjonell godkjenning og publisering. Ingen av disse dokumentene erstatter de andre.

Eldre filer som article.html, Maler/mal-nyhet.html, Maler/mal-sport.html, Maler/mal-kultur.html og posts/innlegg-mal.html er **historiske eksempler**, ikke nye konkurrerende produksjonsmaler. Allerede publiserte artikler endres ikke automatisk når malen oppdateres. Kategoriene nyhet, feature, kultur, sport, kommentar, analyse og debatt bruker samme tekniske grunnstruktur, men sjanger og fortellerstil er forskjellige.

## 1. Redaksjonell stemme

- Først innhold, deretter bilde, deretter publisert kort. Skriv en tydelig påstand, hendelse eller problemstilling. Tittelen skal ikke love mer enn brødteksten dokumenterer.
- Vis hva som er **fakta**, hva som er **tolkning**, og hva som er **uavklart**. Nyheter etterprøves nøkternt. Kommentar og debatt er meningsstoff med korrekt sjangermerking og dokumenterte faktapremisser.
- Skriv sammenhengende prosa med god rytme. **Ikke lag mellomtittel for hvert annet avsnitt.** Bruk mellomtitler bare ved reelt skifte av tema eller i lange fordypninger der orientering trengs.
- Unngå oppblåste ingressser, kunstig dramaturgi, gjentakelser, spekulative sitater og generisk KI-språk.
- Navngitte personer skal ikke få motiver tillagt uten dokumentasjon. Alvorlige anklager krever presis kilde, kontekst og relevant tilsvarsarbeid.

### Forfatterens egne formuleringer har forrang (21. desember 2026)

- Bevar forfatterens og redaktørens egne tekstbidrag så nær ordrett som mulig. Alle poenger skal med. Rett skrivefeil, grammatikk, tegnsetting og åpenbare feil uten å endre meningen.
- Behold temperament, humor, ordvalg, rytme og samfunnskritikk. Ikke mildne, erstatte eller utelate formuleringer unødvendig. Berik teksten rundt dem, og gjør bare mer omfattende omskriving når forfatteren ber om det.
- Ved revisjon: sammenlign med forfatterens opprinnelige bidrag og siste redigerte tekst; kontroller at formuleringer og poenger er bevart. Synliggjør nødvendige faktakorreksjoner, avklar tvetydigheter og marker udokumenterte opplysninger før publisering. Ikke gjør forfatterens formuleringer til oppdiktede intervjusitater.
- Regelen gjelder alle sjangre, både menneskelig og KI-assistert skriving. Den erstatter ikke kildekontroll, tilsvarsarbeid, personvern eller redaktørens godkjenning. Felles metodegrunnlag: Skrivekunstakademiets M15 (Revisjonsmetoden).

## 2. Fast lesestruktur

1. **Sjanger/kategori:** Nyhet, Kultur, Sport, Kommentar, Analyse, Debatt eller Feature. Vises tydelig.
2. **Overskrift og ingress:** Én H1 og en ingress på helst én til tre setninger, uten å gjenta overskriften.
3. **Byline og dato:** Forfatter/avsender, faktisk publiseringsdato; «oppdatert» og endringshistorikk når relevant. Ikke endre opprinnelig dato ved en designrettelse.
4. **Hovedillustrasjon:** Relevant, ferdig godkjent bilde med alt-tekst, forklarende bildetekst og rettigheter/KI-merking. Hovedbildet skal ikke sluke lesesiden.
5. **Brødtekst:** Lesbar énspaltet fortelling med relevante lenker og korte kildehenvisninger under faktabærende avsnitt.
6. **Mellombilder:** Minst ett selvstendig, relevant mellombilde i alle nye fullartikler, slik at hovedbildet og minst ett mellombilde utgjør minimum to bilder. Lengre saker kan ha flere når de tilfører journalistisk innsikt.
7. **Statistikk og dokumentert omfang:** Søk alltid etter relevant, etterprøvbar statistikk; vis den som nøkkeltall, tabell eller graf når egnet. Hvis tallgrunnlag mangler, dokumenter dette og bruk annen presis kontekst, aldri konstruerte tall. Se § 6.
8. **Levende fordypning etter behov:** Bruk en klikkbar faktaboks, lokal avstemning, forstørrbar graf med datatabell, utvidbar tidslinje eller interaktiv forklaringsgrafikk bare når den faktisk hjelper leseren. Se [komponenthåndboken](LEVENDE-ARTIKLER.md).
9. **Kilder og videre lesning:** Full oversikt med direkte URL, tittel, utgiver og helst dato. Oversikten supplerer – erstatter ikke – kildene i teksten.
10. **Merknad ved behov:** Hva er ukjent? Hvor kommer tallene fra? Hva er redaksjonens egen tolkning?

## 3. Slik fletter vi kilder inn i teksten

**To nivåer brukes sammen:**

- **Integrerte lenker:** Knytt lenken til meningsbærende ord (rapportnavn, vedtak, uttalelse, undersøkelse eller konkret påstand), ikke til «klikk her».
- **Kildenote rett under avsnittet:** Kort, diskré, men godt lesbar og klikkbar. Den skal stå **nær påstanden** og ikke forveksles med brødtekst.

Eksempel (illustrasjon av utforming, ikke et ferdig faktasjekket avsnitt):

~~~html
<div class="av-avsnitt">
  <p>I den offentliggjorte <a href="DIREKTE_LENKE_TIL_RAPPORT">rapporten</a>
     beskriver utvalget hvordan ordningen virker.</p>
  <p class="av-kilde-note">Kilde:
     <a href="DIREKTE_LENKE_TIL_RAPPORT">Utvalgets rapport, tittel, dato</a>.
  </p>
</div>
~~~

En meningsytring eller overgang uten etterprøvbare nye påstander trenger ikke ny kilde påtvunget. Et avsnitt med viktige fakta, tall, omstridte opplysninger, sitater eller alvorlige beskyldninger trenger derimot tilstrekkelig dokumentasjon. Ikke bruk samme kilde under hvert avsnitt hvis leseren tydelig forstår hvilket avsnitt den dekker; men ikke la flere kildeavhengige avsnitt stå uklare.

**Kildekvalitet:** Lenken skal helst gå til det konkrete originaldokumentet, ikke institusjonens forside. Prioriter offentlig dokumentasjon, originalrapport, forskning, intervju eller førstehåndskilde; suppler med uavhengig dekning. En presseomtale av en påstand er ikke automatisk bevis for påstanden. Les og sjekk lenkene før publisering. Ikke lag oppfunne referanser, oppdiktede sitater eller fiktive sidetall.

**Interesse og presisjon:** Identifiser hvem kilden er, og om det er en partskilde. Ved kildekonflikt forklares uenigheten, ikke skjules. Rettslig mistanke og dokumentert skyld er forskjellige ting. KI-assistert research fritar aldri redaksjonen fra ansvar.

**Lesbarhet:** Notene skal være i sans-serif omtrent 13–14 px på vanlig skjerm, kontraststerke nok på sort bakgrunn og lenkene skal være understreket, synlig fokuserbare og ha beskrivende tekst. Ikke vis kildehenvisninger som miniatyrfotnoter.

## 4. Bilderegler gjennom hele saken

- **Hovedbilde:** Én klar scene, person, hendelse eller metafor. Normalt 16:9; godkjent portrett/kvadrat kan brukes uten hard beskjæring. På iPad og mobil begrenses den synlige høyden med responsiv CSS, slik at teksten kommer tidligere.
- **Sekundærbilde (obligatorisk):** I analyse, kommentar og debatt kan det være en **symbolmettet, men samlet illustrasjon** som knytter konflikt, årsaker, konsekvenser og kontekst sammen. Dette prinsippet er definert i bildehåndboken og trenger ingen rivaliserende bildepremiss her.
- **Andre bilder:** Dokumentert sted, arkivbilde, grafikk, gjenstand, detalj eller tidslinje – bare når det gjør saken bedre å forstå. Ikke dupliser hovedmotivet.
- **Plassering:** Mellom naturlige tekstbolker, ofte etter noen innledende avsnitt, ikke en vegg av bilder før første argument. Ikke plasser samme motiv på topp og midt i saken.
- **Alle bilder:** Egen meningsbærende alt-tekst, bildetekst som tilfører kontekst, navngitt opphav/kilde, lisens der nødvendig og presis merking av KI-generert illustrasjon eller satire. Oppdiktet scene er aldri «arkivfoto».
- **Rettigheter:** Offentlig tilgjengelig bilde er ikke automatisk fritt å bruke. Velg lisensiert materiale eller lag original illustrasjon. Behold bildebevis ved behov.
- **Teknikk:** Responsivt og raskt; lazy loading på mellombilder, bildeformat/dimensjoner og kontroll i mobil/iPad liggende/stående/PC. Samme godkjente fil i artikkel, forsidekort og delingsmetadata; ingen stille erstatning.

## 5. Utforming

- Sort bakgrunn, varm lys brødtekst, gule tydelige lenker. Lesebredde cirka **46rem**; aldri tett, bred avisspalte over full iPad-bredde.
- Seriffont i brødtekst/overskrift; sans-serif i byline, bildetekst og små kildenoter. Luft mellom avsnitt, ikke kunstig mange underoverskrifter.
- H1 stor, men begrenset på mobil. Ingress tydelig skilt fra ordinær brødtekst.
- Bilde og bildetekst hører sammen i HTML figure/figcaption. Bildeteksten må ikke bli en fullskjermseksjon.
- Bruk ordentlige lenker og semantisk HTML; ikke javascript-aktiverte falske lenker.
- Illustrasjoner er del av artikkelens innhold, ikke pynt som får leseren til å miste fortellingen.

## 6. Sjangeroppskrifter uten egne konkurrerende maler

**Velg primærsjanger før research.** Emne (helse, politikk, økonomi, kultur, sport, lokalt, utenriks, natur osv.) og journalistisk sjanger er to ulike valg. Kombinasjoner er naturlige, men leseren skal vite om teksten primært informerer, undersøker, analyserer eller argumenterer. Alle oppskrifter bruker samme HTML-mal og den felles produksjonsporten i § 7.

### Felles minimum for enhver ny fullartikkel

- **Minst to selvstendige bilder:** ett hovedbilde som presenterer kjernen i saken, og minst ett mellombilde som tilfører en ny, konkret journalistisk innsikt. To beskjæringer av samme fil, logoer, kortminiatyrer, ikoner og ren dekor teller ikke. Datagrafikk er et eget supplement, ikke en automatisk erstatning for bilde nummer to.
- **Statistikk og dokumentert omfang:** Gjør alltid et eksplisitt søk etter relevante tall. Legg normalt inn minst ett kildebelagt nøkkeltall, sammenligning, tabell eller graf i artikkelen. Oppgi enhet, tidsrom, populasjon/nevner når relevant og direkte kilde; oppgi metode og usikkerhet ved behov. Hvis egnede tall faktisk ikke finnes, dokumenter søket i arbeidsnotatet og gi leseren en presis kvalitativ eller kronologisk kontekst i stedet. Ikke dikt opp tall, press inn irrelevante prosenter eller bruk selvselekterte nettreaksjoner som prevalens.
- **Levendespor:** Vurder om faktaboks, datagraf, kart, tidslinje, forklaringssekvens, dokumentutdrag, sitat eller sammenligning vil gi selvstendig innsikt. Bruk det som passer, ikke alle samtidig. Se [komponenthåndboken](LEVENDE-ARTIKLER.md).
- **Visuell brief før bildeproduksjon:** Hva sier artikkelen? Hva skal bilde 1 fortelle umiddelbart? Hva skal bilde 2 tilføre som bilde 1 ikke sier? Knytt hvert motiv til en faktisk passasje og skill dokumentasjon, analyse og hypotese.
- Dette er et minstekrav til **fullartikler**, ikke kortnotiser i [notisrutinen](NOTISRUTINE.md). Eldre publiserte artikler masseendres ikke; ved redaksjonell oppgradering brukes den nye standarden.

### Oppskrifter

| Sjanger | Fortelling og research | Bilder | Tall, dokumentasjon og fordypning |
| --- | --- | --- | --- |
| Nyhet | Nyheten først → hvem berøres → relevant bakgrunn → hva skjer videre. Bekreft hendelse, dato og status hos originalkilde og uavhengige kilder. | Hendelsen/aktørene → stedet, konsekvensen eller relevant dokument. | Omfang, berørte, endring eller sammenligning; kort faktaboks når nødvendig. |
| Feature | Dokumentert observasjon/spørsmål → menneskelig betydning → bakgrunn → flere perspektiver → åpen avslutning. Scene og intervjuer må være reelle eller tydelig merkede. | Temaets sentrale motiv → konkret detalj eller forklarende scene. | Utvikling over tid, studietall eller omfang; velg graf eller tidslinje etter behov. |
| Forklarer | Konkret leserspørsmål → presis definisjon → mekanisme i trinn → eksempel → begrensninger og videre lesning. | Fenomenet → mekanisme, sammenligning eller gjennomskjæring. | Dokumentert størrelse, definisjoner, enheter; forklaringsgrafikk og evt. datatabell. |
| Forskningsjournalistikk | Hva undersøkes → hva er studert og hvordan → funn → metodiske begrensninger → alternative forklaringer → hva vet vi ennå ikke? Les originalstudier og faglig motmateriale. | Forskningsspørsmålet → mekanisme eller forskningsmetode. | Utvalgsstørrelse, effektstørrelse, nevner og usikkerhet der rapportert. Skill korrelasjon, årsak og hypotese; ingen generalisering fra netthistorier. |
| Analyse | Klar problemstilling → dokumenterte premisser → mekanismer → rivaliserende forklaringer → nyansert vurdering. | Sakens sentrale konflikt → struktur, mekanisme eller konsekvens. | Sammenlignbare indikatorer, historikk eller scenarier; merk forutsetninger og prognoser. |
| Reportasje | Sted og autentisk observasjon → handling → relevante stemmer → kontekst → konsekvens. Skill reporterens observasjon fra andres opplysninger. | Miljøet → detalj, dokumentert handling eller berørt person. | Lokal/nasjonal kontekst der relevant; kart eller tidslinje om det faktisk hjelper. |
| Intervju/portrett | Person og relevans → forberedte spørsmål → dokumenterte sitater → kontekst og oppfølging. Ikke opprett fiktive svar. Merk om det er sitert, referert eller egen observasjon. | Personen i relevant miljø → arbeid, livsløp eller gjenstand. | Kildebelagte milepæler eller relevant fagstatistikk; korte presise fakta. |
| Undersøkende journalistikk | Avgrenset spørsmål → dokumentinnhenting → mønster → uavhengig etterprøving → forelegg alvorlig kritikk → funn og begrensninger. | Dokumentert saksfelt → bevismateriale eller konkret konsekvens, med personvernhensyn. | Etterprøvbare beregninger, datagrunnlag og metode; ikke publiser uforsvarlig identifiserende informasjon. |
| Datajournalistikk | Spørsmål → datakilde og definisjon → analyse → visualisering → kontroll av alternative tolkninger → metode. | Fenomenets virkelige kontekst → konkret menneskelig eller fysisk konsekvens. | Tallserier og datatabell er bærende; kilde, nevner, tid, enheter og beregningsmetode. |
| Faktasjekk | Autorisert utsagn i kontekst → presis testbar påstand → originaldata → motbevis/alternativer → avgrenset konklusjon og usikkerhet. | Utsagnets relevante kontekst → dokumentasjon/visuell forklaring. | Tall med riktig nevner og definisjon; vis beregningen. |
| Kommentar | Tydelig, merket tese → dokumenterte premisser → argument → sterk relevant innvending → selvstendig konklusjon. | Problemstillingen → symbolsk syntese eller faktisk konsekvens. | Tall som belyser argumentet, også relevante motfunn; ikke poll som bevis. |
| Leder | Avisens tydelig merkede standpunkt → samfunnsspørsmål → dokumentasjon → avveining → anbefaling. | Saklig tema → temaets dilemma eller foreslåtte retning. | Nøkkeltall og beslutningsgrunnlag, med alternative tolkninger. |
| Debatt | Identifiserbar avsender → konkret standpunkt → argumenter → innvendinger → avslutning. Redaksjonen kontrollerer faktapremisser og tilsvar. | Dokumentert tema → konkret konsekvens eller standpunktets illustrasjon. | Kildebelagte fakta og motargumenter; evt. frivillig lokal avstemning, ikke representativ. |
| Kulturkritikk/anmeldelse | Verket og konteksten → konkret beskrivelse → analyse → begrunnet vurdering. Skill anmeldelse fra forhåndsomtale, og påstå ikke å ha sett verket hvis vi ikke har det. | Rettighetsavklart, verksnært bilde → annen relevant detalj eller kontekst. | Relevante fakta (år, spilletid, publikumstall, historikk); vurdering er ikke statistikk. |
| Sport | Resultat/prestasjon → dokumentert kamp- eller konkurranseforløp → spillmessig forklaring → konsekvens. | Faktisk aktør/hendelse → spill, arena eller dokumentert taktisk situasjon. | Resultat, tabell, sammenlignbar prestasjonsstatistikk med sesong/turnering; eventuell graf/tidslinje. |

Nyhet kan være kort eller dyptgående; kultur og sport kan også bruke reportasje, nyhet eller analyse. Oppskriftene er arbeidsrekkefølger, ikke et krav om at hver del skal få egen mellomtittel. En enkelt artikkel kan være kortfattet, men skal fortsatt oppfylle bilde- og dokumentasjonskravene.

### Arbeidskort før førsteutkast

Kopier kortet til artikkelens arbeidsnotat. Bruk én primærsjanger fra tabellen og oppgi eventuelt en sekundærsjanger. Ved research fra AHA Research overføres litteraturliste, metode, motfunn og åpne spørsmål til arbeidsnotatet. Gå til originalkildene når påstandene kontrolleres.

~~~text
Arbeidstittel og primærsjanger:
Leserspørsmål eller nyhetskrok i én setning:
Hva kan vi dokumentere? Hva står fortsatt åpent?
Kilde til hovedpåstanden, med direkte lenke:
Viktigste uavhengige kilde, motfunn eller tilsvar:
Tall som faktisk besvarer spørsmålet:
  Verdi, enhet, periode, populasjon/nevner, kilde og viktigste forbehold.
  Ved hull: hvor vi lette, hva vi fant og hvilken kontekst leseren får.
Hovedbilde:
  Hva skal leseren forstå? Motiv, opphav/rettigheter og bildetekst.
Mellombilde:
  Hvilken ny opplysning skal bildet gi, og ved hvilket avsnitt?
  Motiv, opphav/rettigheter og bildetekst.
Disposisjon i 3–5 ledd:
Kontrollen for valgt sjanger nedenfor:
~~~

### Siste spørsmål før korrektur

| Primærsjanger | Spørsmål redaktøren skal kunne svare på |
| --- | --- |
| Nyhet | Kan jeg lese tittel og ingress og forstå hva som skjedde, når og hvem det berører? Er status kontrollert på nytt? |
| Feature | Hvilket leserspørsmål holder fortellingen sammen? Er åpningsscenen dokumentert, eller tydelig presentert som en tenkt situasjon? |
| Forklarer | Kan leseren gjengi mekanismen etter å ha lest eksempelet? Hvor slutter forklaringen å gjelde? |
| Forskningsjournalistikk | Stemmer hovedpåstanden med hva studien faktisk målte, hvem den undersøkte og hva studiedesignet kan si? Hvilket motfunn må leseren få se? |
| Analyse | Hvilke premisser kan leseren kontrollere, og hvilken annen forklaring passer også med materialet? |
| Reportasje | Hvilke detaljer observerte reporteren selv? Kan øvrige detaljer spores til en navngitt eller redaksjonelt kontrollert kilde? |
| Intervju/portrett | Er sitater sjekket mot opptak eller notater, og er skillet mellom direkte sitat og referat tydelig? |
| Undersøkende journalistikk | Kan en annen journalist gjenskape hovedfunnet fra kildene og metoden? Er vesentlige innvendinger og svar gjengitt? |
| Datajournalistikk | Kan leseren finne datakilden, forstå definisjonene og gjenskape beregningen? Er manglende observasjoner og metodebrudd synlige? |
| Faktasjekk | Er den testbare påstanden gjengitt i riktig sammenheng, og svarer konklusjonen på akkurat den? |
| Kommentar | Er tesen og den sterkeste relevante innvendingen formulert tydelig? Er faktapremissene kontrollert? |
| Leder | Er avisens standpunkt og den viktigste avveiningen klare? Er anbefalingen konkret nok til å forstå? |
| Debatt | Fremgår det hvem som skriver og hvilken tilknytning vedkommende har til saken? Er faktapremisser og behov for tilsvar kontrollert? |
| Kulturkritikk/anmeldelse | Har anmelderen sett, hørt eller lest verket? Hvilke konkrete grep i verket bærer vurderingen? |
| Sport | Er resultat og konkurranseformat kontrollert? Hvilke observerbare øyeblikk eller data underbygger forklaringen? |

### Tre eksempler på å velge sjanger

- **Feature med forskningsjournalistikk.** [Når kjærligheten kjennes annerledes](../artikler/2026-12-20-kjaerlighetens-signaler-20261219.html) åpner med spørsmålet leseren kjenner igjen, undersøker mulige mekanismer og sammenholder tre studier. Hovedbildet gjør idéen om ulik opplevelse synlig. Mellombildet viser flere signaler som kan påvirke fortolkningen. Oppskriften for forskning brukes til å skille måleresultatene fra hypotesen om samlivsbrudd.
- **Nyhet om et kommunalt vedtak.** Åpne med hvilket vedtak som ble fattet og når det får virkning. Bruk selve vedtaket, saksframlegget og relevante stemmer. Vis stedet eller tjenesten som berøres i hovedbildet, og vis en konkret følge i mellombildet. Finn om mulig antall berørte eller dokumentert kostnadsendring.
- **Anmeldelse av en konsert.** Åpne med et musikalsk øyeblikk og la vurderingen vokse fram av det anmelderen faktisk hørte. Bruk et rettighetsavklart bilde fra konserten og et selvstendig motiv som belyser samspillet, instrumentet eller rommet. Bruk publikumstall bare dersom de er dokumentert og bidrar til forståelsen.

## 7. Publiseringsport (hver enkelt artikkel)

- [ ] Teksten er gjennomlest og kildekontrollert; direkte lenker åpnes og samsvarer med det de skal støtte.
- [ ] Sentrale dokumenter/tall har lenker **i riktig avsnitt** og eventuelt korte kildenoter under.
- [ ] Kildeoversikten er fullstendig og speiler faktisk brukte kilder.
- [ ] Minst to selvstendige bildefiler (hovedbilde og minst ett mellombilde) er relevante, godkjente og rettighetsavklart; alt/figcaption/merking finnes. Motivene har ulik journalistisk oppgave.
- [ ] Relevant statistikk er undersøkt; publiserte tall har direkte kilde, enhet, periode og nevner ved behov. Ved fravær er søket og alternativ kontekst dokumentert i arbeidsnotatet.
- [ ] Eventuelle levende moduler er relevante, data-/kildekontrollerte og fungerer på iPad, PC og med tastatur. Grafer har lesbar tabell; avstemninger later ikke som de har samlet tall fra andre.
- [ ] Bildene vises riktig uten forstyrrende beskjæring på iPad og mobil.
- [ ] Én H1, god ingress, riktig sjanger/byline/dato og ikke overdreven bruk av mellomtitler.
- [ ] Metadata (canonical, og:title, og:image, twitter:image, publiseringsdato) peker på artikkel og **samme hovedbilde**.
- [ ] Ingen plassholdere, utkastmarkører eller interne notater i offentlig artikkel. Utkast har noindex.
- [ ] Redaksjonell godkjenning er eksplisitt; deretter oppdateres riktig JSON-strøm/Artikkelkø uten massepublisering.
- [ ] Ferdig nettside kontrolleres etter deploy, ikke bare i kode.

**Ikke bakovermigrer alle gamle artikler ukritisk.** Start med nye saker, og oppgrader publiserte artikler enkeltvis når faktiske kilde- og bildefiler er kontrollert.

### Maskinlesbart kvalitetskort

Alle nye fullartikler må ha `kvalitetskontroll` før individuell godkjenning. I den eksisterende utkastkøen ligger dette i `utkast/artikler.json`; bruk samme arbeidskort i utkastfasen. For nye saker som redaksjonen utgir direkte fra separat arbeidsområde, registreres bare ferdig godkjente, offentlige opplysninger i `redaksjon/publisert.json`. Ingen utkast, private notater eller øvrige køoppføringer skal overføres dit. Godkjenningsstatus endres ikke av kontrollen.

- `versjon: 1`.
- `bilder`: minst to registreringer, hver med `src` (lokal filbane fra artikkelen), `rolle` (hovedbilde eller mellombilde), `type` (foto eller illustrasjon), `funksjon` (hva motivet tilfører) og `opphav` (kreditering/lisens eller egen KI-illustrasjon). Minst to ulike filer med forskjellige alt-tekster og bildetekster i egne figure-elementer; hovedbildet må stemme med køens bilde. Datagrafikk er et separat tillegg.
- `statistikk`: `status` er enten `dokumentert` eller `ikke_funnet`, `anker` er ID-en til en synlig innholdsblokk i artikkelen, og `begrunnelse` beskriver omfanget og vurderingen. Ved dokumentert statistikk angis `kilder` som en liste direkte HTTPS-lenker til kildene; ankerblokken viser tall og lenker direkte eller via artikkelens kildeliste. Ved fravær angis `undersokt` som liste med objekter `{kilde, resultat}` og ankerblokken forklarer alternativ kontekst.
- `node scripts/artikkelkvalitet.cjs <artikkel-id>` kontrollerer et enkelt utkast uten filendringer, også før godkjenning. Publiseringsskriptet avviser mangelfulle kort; CI kontrollerer nye godkjente og publiserte køartikler, de offentlige bildefilene og nye oppføringer i de fem nyhetsstrømmene.
- Historiske publiserte køartikler og strømoppføringer er låst i `redaksjon/artikkelstandard-historikk.json` fra innføringen. Dette gjelder ikke upubliserte gamle utkast som senere skal godkjennes. Ikke bruk historikklisten for å unnta nye artikler.

Kontrollen er strukturell. Den kan ikke vurdere om motivene er journalistisk gode, om ulike bildefiler viser samme motiv, om kildeopplysningene er sanne, om statistikk er relevant eller om tolkningen er forsvarlig. Det må redaksjonen kontrollere manuelt. Ingen test endrer godkjenning eller publiserer en artikkel.

### Separat offentlig publiseringsregister

Nye ferdig godkjente saker kan registreres i `redaksjon/publisert.json` med endelig offentlig HTML, offentlig hovedbilde, dato, tittel, ingress og riktig strøm. Kvalitetskortet har samme krav som før. Bildebanene er nå offentlige rot-relative filbaner under `Bilder/Artikler/`, med SHA-256 for hver godkjente bildefil. Registeret krever samsvar mellom publisert HTML, bildene, publiseringsdatoen og strømmen. Det kan aldri inneholde en ikke-godkjent sak. Den eksisterende utkastkøen og historikklisten forblir uendret og underlagt samme kontroller. Kun den konkrete ferdige saken registreres, ikke resten av arbeidskøen.

Kjør `node scripts/test-publiseringsregister.cjs` og `node scripts/valider-artikler.cjs` før utgivelse. For nyheter finnes lokal klargjøring med `node scripts/registrer-publisert.cjs <offentlig-godkjent-post.json>` (prøvekjøring) og `--publiser` for å skrive register og strøm. Dette forutsetter allerede individuelt godkjent HTML, bilder og innhold. Ingen automatisk faktasjekk eller fjernpublisering skjer i skriptet.
