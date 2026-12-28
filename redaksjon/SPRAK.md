# Språkredaksjonen – arbeidsflyt

Språk er en fast underseksjon av Kultur. Den har fem stoffområder: språkartikler, språkkommentarer, klisjébiblioteket, Klisjémeteret og språklige avdekkinger.

## Arbeidsruting under overgangen

Nye generelle tidslinjekorreksjoner og endringer i felles språkregistre forberedes i `EchoNetAHA/AHA-EchoNet`. Ikke opprett en ny parallell tidslinjeversjon her. Gjeldende publiserte kopi, kildehistorikk, artikler, målinger og redaksjonelle vurderinger forblir uendret; ingen automatisk synkronisering. Se [overleveringsreglene](AHA_FAGKILDE_OVERGANG.md). Endelig kildeeierskap aktiveres først etter dokumentert AHA-godkjenning og produksjonskontroll.

## Forbindelse til AHA

Kanonisk register: EchoNet, `knowledge/klisjebibliotek/nb.json`. Ved kontroll 4. desember 2026 lå registeret på utviklingsgrenen `feat/klisjebibliotek`, ikke på main. [Kontrollert revisjon](https://github.com/Paradispartiet/EchoNet/blob/89059781a420b92065f5153276e2d73640f2fcce/knowledge/klisjebibliotek/nb.json) inneholder 100 oppføringer; samtlige har status utkast, fem har registrerte kilder. Dette er en intern kilde til artikkelideer, ikke en autoritativ språkhistorisk kilde.

For hvert utvalg registreres ID, kildeversjon (commit), kontrollstatus, valgt sjanger og artikkelens egen analyse. Bevar originalens ID. Ikke bygg en separat redigerbar kopi av biblioteket i avisen. Ingen nettleseravhengighet av utviklingsgrenen; ingen automatisk import eller publisering. Når en stabil versjon er godkjent, vurder en kontrollert import av referanser.

## Klisjémeteret – fast redaksjonell satsing

Klisjémeteret hører til Kultur → Språk. Formålet er å synliggjøre klisjebruk i offentligheten, med særlig oppmerksomhet på artikler og medier med høy dokumentert klisjétetthet. AHA skal levere den felles analysemotoren og et versjonert, kanonisk bibliotek; avisen publiserer selvstendige redaksjonelle vurderinger.

- Registrer originaladresse, medium, dato, sjanger, forfatter der kjent, analysetidspunkt, avgrensning og bibliotek-/motorversjon. Analyser brødtekst uten navigasjon, annonser og relaterte saker.
- Marker uttrykk i korte, nødvendige sitater med lenke til originalen. Ikke republiser hele eksterne artikler uten tillatelse. Skill journalistens egen tekst fra gjengitte sitater og intervjuobjekters ord.
- Skill automatiske kandidattreff fra redaksjonelt bekreftede klisjeer. Vurder bokstavelig bruk, ironi, kritisk omtale, relevante faguttrykk og om formuleringen er treffende. Tell overlappende varianter bare én gang.
- Oppgi antall ord, kandidattreff, bekreftede treff, unike uttrykk og bekreftede treff per 100 ord (100 × treff / ord). Ingen score for tom tekst. Ingen påstand om innholdstomhet eller originalitet basert på treff alene.
- Prioriter særlig tette tekster for nærlesning. Ved sammenligning av medier: sammenlign samme sjanger og tidsrom, oppgi utvalgsmetode, antall tekster og samlet ordmengde; ikke generaliser fra enkeltartikler. Ikke kall et medium klisjétungt uten representativt grunnlag. Kalibrer eventuelle terskler på et dokumentert sammenligningsgrunnlag før publisering.
- Bruk samme metode på Paradisavisas egne artikler. Vis korreksjoner åpent.
- Ingen automatisk publisering av treff eller rangeringer. Redaksjonell kilde- og kontekstkontroll kreves.

V1 importerer en avledet, ikke-redigerbar distribusjonskopi fra [AHA-revisjon 7e3c74c](https://github.com/EchoNetAHA/AHA-EchoNet/tree/7e3c74cfc7852b566c1f96699c94791589b60dda): 1 000 uttrykk, 816 varianter og 700 oppføringer med kilder. Dette erstatter den eldre registerplasseringen beskrevet ovenfor som historisk notat. `klisjemeter/register.json` inneholder stabil ID, uttrykk, varianter, analysefelt, kildeantall, 849 kildehenvisninger med kontrollstatus og kildeforklaring, samt opphavsrevisjon; den uendrede AHA-matcheren er lokal. Oppdater kun ved kontrollert ny import fra AHA, ikke ved manuell redigering av kopien. Måleadapteren løser overlapp med lengste tekstspenn først, deretter tidligste posisjon og ID; alternative kandidater synliggjøres. Gul markering er automatisk kandidat, grønn er brukerbekreftet. Tekst behandles lokalt uten lagring i verktøyet. Test: `node tests/klisjemeter.test.cjs`. V2: Kildegrunnlaget åpnes per treff. Klisjéjakten rangerer brukerens manuelt gjennomgåtte artikler i den aktuelle nettleserøkten; originaladresse, medium, dato og sjanger kreves, sjangerfilter støttes. Ingen tekst eller sammenligning lagres permanent. Sammenligningen er et utvalg artikler, ikke en representativ medierangering. V3: `klisjemeter/observations.json` inneholder fire kildekontrollerte historiske uttrykk med kilde, publiseringsdato der bekreftet, plassering, stemme/avsender og egen analyse. Tre redaksjonelle formuleringer og ett sitat med redaksjonell overskriftsbruk. Dette er målrettet eksempelutvalg, ikke helartikkelmåling eller grunnlag for medierangering. Videre arbeid: nettadresseimport, representativt medieutvalg, tidsavgrensning og systematisk helartikkelmåling med skille mellom journalistens språk og sitater. Nettadresseimport må håndtere tilgang, opphavsrett og personvern; ingen omgåelse av betalingsmurer.

## Pilot av brødtekstmåling – 8. desember 2026

`klisjemeter/pilot.json` dokumenterer tre målrettet valgte nettartikler, med journalisttekst og sitater målt separat. Overskrifter og ingresser er utelatt. Tekst fra eksterne artikler er ikke lagret i sin helhet; bare målt ordmengde, korte uttrykk, kilde og metode. Tallene er basert på manuelt avgrenset synlig brødtekst og må etterprøves ved nye målinger. Ett automatisk kandidattreff og seks mulige registerhull ble identifisert. Null treff er ikke bevis på fravær av klisjeer. Registerhullene skal vurderes i AHA før en ny versjon importeres. Ingen medie- eller kvalitetsrangering før dekningsgrad, utvalg og kontekstkontroll er tilfredsstillende.

## Etterkontroll av mediepiloten

`klisjemeter/pilot-audit.json` sammenligner seks tidligere oversette uttrykk i publisert AHA-register og utviklingskandidaten fra [AHA PR #1256](https://github.com/EchoNetAHA/AHA-EchoNet/pull/1256). Resultat: 0/6 mot 6/6. Dette er uttrykkskontroll, ikke ny helartikkelmåling. Kandidaten importeres først fra merget revisjon. Direkte oppslag av to av pilotartiklene var utilgjengelig ved etterkontroll; tidligere ordmengder kan derfor ikke bekreftes på nytt. Indekserte utdrag bekrefter enkelte uttrykk. To ytterligere bruksbelegg er kontrollert i åpne originaltekster fra forskning.no (2002) og VG (2012).

## V7 – ny publisert AHA-revisjon

[AHA PR #1256](https://github.com/EchoNetAHA/AHA-EchoNet/pull/1256) er merget. Ny distribusjonskopi fra commit `a7028ea78508f0caaa159592fc01ab90c65ded91`: 1 005 oppføringer, 836 varianter, 706 med kilder, 856 kildehenvisninger. Alle eldre ID-er, varianter og kildehenvisninger bevart. Pilotens tidligere målinger beholdes med sin opprinnelige revisjon og markeres som historiske, ikke som ny måling. Seks tidligere oversette uttrykk gjenkjennes i det nye registeret.

## V7 – egenkontroll og ny ekstern måling

`self-audit.json` dokumenterer alle tolv nyhetstekstene i desemberpuljen (916 brødtekstord, null kandidattreff, ett overskriftstreff). `external-audit.json` dokumenterer én åpen forskning.no-artikkel (537 journalistord, 33 sitatord, ett kandidattreff). Begge bruker den nye AHA-revisjonen. Det tidligere utvalget på tre artikler beholder sin historiske revisjon. Ingen sammenstilling av tetthet på tvers av målemetoder, sjangre og tidsperioder.

## Klisjétidslinjen – V1

Egen del under Kultur → Språk. `klisjemeter/timeline.json` har 17 daterte punkter fordelt på åtte epoker, med 14 stabile AHA-ID-er. Skill ordrett belegg, variant, beslektet form, tradisjon og omstridt datering. Ikke tolk kildeår som opphav, første norske bruk eller tidspunkt for klisjéstatus. Historiske sitater er ofte kontrollert via ordbok eller sekundærkilde, ikke originalutgave. Wessels dikt har motstridende årstall i SNL og NAOB, begge vises. Én oppføring kan ha flere historiske punkter. Epokefilter gir kronologisk visning; utvalget er ikke frekvensstatistikk.

## Klisjétidslinjen – V2

Utvidet fra 17 til 42 daterte punkter med 37 unike AHA-ID-er, fordelt på de samme åtte epokene. 25 nye punkter er hentet fra allerede registrerte AHA-kildebelegg. Fire språkhistoriske kildesider er kontrollert på nytt (Descartes, tråd, hjul, nede); øvrige originale verk og avisutgaver er ikke kontrollert på nytt. Moderne visningsform må ikke leses som ordrett historisk sitat. Tre eldre punkter er presisert for å unngå usikre historiske ordformer og boktitler. Boksemetaforen nede for telling vises både i fotball (1972) og politikk (1985). Dette er daterte eksempler, ikke bevis for opphav eller frekvens.

## Klisjétidslinjen – V3: 100 punkter

Milepælen på 100 kuraterte historiske punkter er nådd: 91 unike AHA-ID-er, åtte epoker. 58 nye punkter bygger på tidligere registrerte AHA-kildebelegg; originalutgaver er ikke kontrollert på nytt i denne runden. Antikke og engelske forbilder, norske daterte belegg, historiske varianter og bokstavelig bruk er eksplisitt atskilt. Antikkens datering er omtrentlig. Fagbegreper og filosofiske utsagn er ikke automatisk klisjeer. Utvalget må ikke brukes som frekvensstatistikk eller dokumentasjon av når uttrykkene ble klisjeer. Epokefordeling: 2, 1, 4, 23, 25, 32, 8, 5. Videre prioritet: underrepresenterte eldre epoker, KI-alderen og tematisk sammenlikning av metaforer.

## Klisjétidslinjen – V4

125 historiske punkter, 114 uttrykk, ni redaksjonelle temafamilier. 77 uttrykk tematisk sortert, 37 foreløpig uten temafamilie. Ett uttrykk kan inngå i flere familier. Epoke og temafamilie kan kombineres i visningen. De 25 nye punktene bygger på eksisterende AHA-kilder, ikke ny kontroll av originalutgaver. Temafamiliene er redaksjonelle billed- og bruksforbindelser, ikke etymologiske slektstrær. Datering av antikk og bibelsk tradisjon er omtrentlig.

## Klisjétidslinjen – V5: betydningsvandring

150 historiske punkter, 135 unike uttrykk, ni familier med 96 tematisk sorterte uttrykk. Seks kuraterte betydningsvandringer med 15 referanser til eksisterende historiske punkter. Visningen lar leseren velge en vandring og se daterte belegg med kilde og bruksrolle. Vandringene er redaksjonelle sammenstillinger, ikke dokumentasjon av direkte historisk avstamning eller første bruk. 25 nye punkter bygger på allerede registrerte AHA-kilder; originalutgavene er ikke kontrollert på nytt.

## Klisjétidslinjen – V6: maktens språk

175 historiske punkter, 155 unike uttrykk, ti temafamilier med 121 tematisk sorterte uttrykk. Ny familie Makt, politikk og ansvar omfatter 29 uttrykk, uten automatisk å vurdere deres bruk som misvisende. Ni betydningsvandringer med 21 referanser til tidslinjepunkter; tre nye sammenstillinger om kollektiv innsats, nasjonalt slagord og arbeidslinjen. De 25 nye punktene bygger på eksisterende AHA-kildebelegg; originalkildene er ikke kontrollert på nytt. Actons to formuleringer stammer fra samme engelske brevveksling og må ikke regnes som uavhengige kilder.

## Klisjétidslinjen – V7: 200 punkter og styringsspråk

200 historiske punkter, 176 unike uttrykk, elleve familier med 142 tematisk sorterte uttrykk. Styring, omstilling og KI omfatter 30 uttrykk. Tolv betydningsvandringer med 27 referanser. De 25 nye punktene bygger på eksisterende AHA-kildebelegg; originalkildene er ikke kontrollert på nytt. Perioder i dokumenttitler vises som intervaller, ikke eksakte utgivelsesdatoer. Nettleser-CI for V6 feilet på 12 sekunders skjermbildetidsgrense i Språk, ikke på en innholdsassertion. V7 viser 20 historiske punkter per side, bevarer alle filtre og lar leseren bla gjennom hele datasettet. Første betydningsvandring vises som standard; alle kan fortsatt velges. Ny nettleser-CI må bekrefte reparasjonen.

## Klisjétidslinjen – V8: eldre billedtradisjoner

225 historiske punkter, 196 uttrykk, elleve temafamilier og 14 betydningsvandringer. 25 nye punkter, blant annet antikke forbilder, bibelsk billedtradisjon, Franklin (1748), norsk litteratur og Språkrådets historiske belegg. Seks nye punkter i antikk/bibelsk tradisjon. Omtrentlige antikke sorteringsår er ikke opprinnelsesår; utenlandske originaler er ikke norske bruksbelegg. Franklin-punktene bygger på samme tekst. Alle nye punkter bygger på tidligere registrerte AHA-kilder, uten ny kontroll av originalutgavene. V7 ble merget etter tre beståtte CI-kontroller i PR #305. V8 er en separat utviklingspakke.

## Klisjétidslinjen – V9: middelalder og renessanse

250 historiske punkter, 216 uttrykk, 11 familier (166 tematiserte uttrykk), 17 betydningsvandringer med 38 referanser. 25 nye punkter, hvorav fem med nye kildebelegg fra Notre Dame, Harvard, Oxford University Press og Folger Shakespeare Library. Disse har eksplisitt kildeproveniens `timeline_research`, kontrolltidspunkt og beleggsnotat; AHA-snapshot er uendret. Datering og kildetype skiller utenlandske paralleller fra norske belegg. Middelalderdekningen øker fra ett til fem punkter. 20 øvrige punkter bygger på eksisterende AHA-belegg uten ny originalkontroll. 1600–1700-tallsfilteret er omdøpt til Renessanse og tidlig nytid (1500–1799). Alle eldre punkter bevart. V8-regresjonen feilet fordi maktfamiliens tidligere telling (29) ikke var oppdatert til 31; V9 har 33 og oppdatert kontroll. 13 sider med maks 20 punkter. Full CI gjenstår.

## Klisjétidslinjen – V10: europeisk og nordisk ordtakstradisjon

275 historiske punkter, 239 uttrykk, 184 tematisk sorterte uttrykk, 11 familier, 18 betydningsvandringer (41 referanser). Åtte nye punkter med særskilt tidslinjekildeproveniens: seks danske paralleller gjengitt på Sproget.dk fra Peder Laales samling (trykt 1506; ikke datering av hvert ordtak til 1300-tallet), ett middelengelsk belegg hos Chaucer (Harvard, linje 1410), én middelalderlatinsk parallell fra OEDs søkeresultat (ikke full originalkontroll). 17 øvrige nye punkter fra eksisterende AHA-kilder. 250 tidligere punkter bevart. Viser 14 sider. Ulike tall i fugleordtakets latinske og danske former vises som varianter, ikke bevis for en lånevei. Ingen nye norske førstebelegg påstås.

## Klisjétidslinjen – V12: klær, gjensidighet og klokskap

286 historiske punkter, 242 unike uttrykk, 18 middelalderpunkter, 11 temafamilier og 25 betydningsvandringer (55 referanser). Fire nye norrøne tematiske paralleller fra Håvamål, strofe 49, 22, 41 og 10. Strofene kontrollert mot VGSkoles digitale tekst; strofe 41 også mot UiOs kildegjengivelse. SNLs håndskriftdatering er brukt med uendret sorteringsår 1275, ikke som opphavsår. Kunnskapens verdi er en bred tankeparallell, ikke identisk med et utsagn om makt. Alle 282 tidligere punkter, 23 vandringer og AHA-registerets revisjon er bevart. Ny CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V13: 300 historiske punkter

300 punkter, 254 unike uttrykk, 27 betydningsvandringer (59 referanser). Fire nye særskilt kildebelagte historiske punkter: Håvamål strofe 42 (UiO), Chaucer bok II 867–868 (Agnes Scott College), Plutarks karbilde og Udalls engelske oversettelse i 1542 (Wordorigins.org, sekundærkilde). Ti øvrige nye daterte punkter bygger på allerede verifiserte AHA-kilder; originalutgavene er ikke kontrollert på nytt. Alle 286 tidligere punkter og 25 vandringer bevart. Frostatingslovas formel om lov og land er ikke lagt inn fordi den ikke har egen ID i snapshotet. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V14: norske bruksbelegg og billedskifte

310 punkter, 257 unike uttrykk, 29 betydningsvandringer (66 referanser). Ti nye daterte norske belegg kontrollert direkte i NAOBs oppslag ugle, havresekk, spade, bekk, glasshus og lov. Ordbokens sitater er kontrollert, ikke originalutgavene separat. Ugleformen fra 1822 og ulveformen fra 1829 viser samtidige varianter, ikke en omdannelsesdato. Spadevandringen er utvidet med norske belegg fra 1965 og 1976. To nye vandringer om ulv/ugle og glasshode/glasshus. Alle 300 tidligere punkter og eksisterende vandringsreferanser er bevart. 16 sider med opptil 20 punkter. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V15: bibelsk billedtradisjon og oversettelseshistorie

326 historiske punkter, 263 unike uttrykk, 33 betydningsvandringer (77 referanser). Ni nye bibelske tradisjonspunkter, fire daterte oversettelses-/språkhistoriske punkter og tre norske bruksbelegg. Fem nye punkter med særskilt tidslinjeproveniens fra Bibelselskapet og SNL; øvrige bygger på tidligere verifiserte AHA-kilder. Sorteringsår 1 er en teknisk plassering, ikke tekstens opphavsår. Bispemøtets uttalelse fra 2007 er kontrollert via SNL, ikke originalprotokollen. Alle 310 tidligere punkter og 29 vandringer bevart. Fire nye vandringer. 17 sider med opptil 20 punkter. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V16: Shakespeare og La Fontaines fabler

338 punkter, 274 unike uttrykk, 34 vandringer (79 referanser). Fem nye tidligmoderne litterære punkter direkte kontrollert i Folger Shakespeare Library og Institut de France: to i The Merchant of Venice (første trykk 1600), grønnøyd sjalusi i Othello (første trykk 1622, digital utgave med varianter), to fabler fra La Fontaines samling i 1668. Syv øvrige daterte norske litterære og journalistiske belegg fra AHA uten ny kontroll av originalutgavene. Ingen nye påstander om første forekomst eller direkte lånevei til norsk. Alle 326 tidligere punkter og 33 vandringer bevart. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V17: fabler og antikke tankeparalleller

350 punkter, 279 unike uttrykk, 39 vandringer (91 referanser). Åtte nye særskilt kildekontrollerte punkter: Avianus ca. 400, Plutark ca. 100, Aristoteles 300-tallet f.Kr., Babrius rundt 100, Piers Plowman B-versjonen ca. 1377–1381 og tre fabler i 1919-utgaven som Library of Congress har bearbeidet digitalt. Dateringen gjelder bevarte tekster, utgaver eller tydelig angitte sorteringsår, ikke sikre opphavsår. Avianus og Babrius kontrollert via forskningsformidling/fagartikkel, ikke originale utgaver. Fire nye norske daterte belegg fra AHA. Fem nye betydningsvandringer. Alle 338 gamle punkter og 34 vandringer bevart. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V18: Aasens ordtak og nordiske varianter

363 punkter, 283 unike uttrykk, 43 vandringer (99 referanser). Tolv nye norske belegg fra Aasens Ordtøke (1868, Lauvduskar s. 109–112) og Norske Ordsprog (1881, B), kontrollert i digitale transkripsjoner, ikke kollasjonert mot faksimile. Syv varianter og fem norske tematiske paralleller; sistnevnte merkes særskilt og etablerer ikke direkte avstamning. Ett dansk belegg fra Grundtvigs samling 1845 via SNL, originalutgaven ikke kontrollert separat. Fire nye vandringer. Alle 350 tidligere punkter og 39 vandringer bevart. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V19: folkeeventyr, teater og ordtak

375 punkter, 292 unike uttrykk, 45 vandringer (104 referanser). Seks nye punkter med særskilt tidslinjeproveniens: Asbjørnsens Verden lønner ikke annerledes (oppgitt 1871, nyere nettgjengivelse, ikke kontrollert førstetrykk), figurteater 1993 (Sceneweb), Shakespeares All’s Well That Ends Well (1623, Folger), to Aasen-varianter fra 1881 (digital side 40, ikke faksimilekollasjon). Seks daterte AHA-belegg. To nye vandringer og ett nytt ledd i en eksisterende vandring. Alle 363 tidligere punkter og tidligere vandringsreferanser bevart. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V20: 400-milepæl og større fagpakke

410 punkter, 319 unike uttrykk, 50 vandringer (117 referanser). 35 nye daterte punkter: syv særskilt undersøkte belegg (Nietzsche 1889, Evripides, bibelsk hastverkstradisjon, Stortinget 1999 og tre daterte NAOB-sitater om kjært barn) og 28 tidligere verifiserte AHA-belegg. Fem nye vandringer. Alle 375 tidligere punkter og 45 vandringer bevart, inkludert historiske visningsvarianter. AHA-kilder og originalutgaver bak NAOB-sitater ikke kontrollert på nytt. Videre utvikling prioriterer større samlepakker, full CI før merge og produksjonskontroll. 21 sider med opptil 20 punkter.

## Klisjétidslinjen – V21: 500 punkter og 75 vandringer

500 punkter, 371 unike uttrykk, 75 vandringer (172 referanser). 90 nye punkter samlet i én pakke: tre særskilt undersøkte historiske punkter (Hesiods krukke, Ovids åkerbilde og Bacons teologiske kunnskapsformulering) og 87 daterte, tidligere verifiserte AHA-belegg. De sistnevnte er gjenbruk av eksisterende kildekontroll, ikke ny kontroll av originalkildene. 25 nye vandringer bygget av eksisterende og nye daterte punkter; kontekstskifte, tematisk parallell og oversettelseshistorie må ikke forveksles med sikkert dokumentert betydningsendring. Samtlige 410 tidligere punkter og 50 vandringer bevart. Ny regresjonsregel kontrollerer at vandringer peker til riktig register-ID; blod/gen-vandringen er eksplisitt unntak med to beslektede ID-er. 25 sider med 20 punkter. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V22: søk, kildefiltre og kvalitetskontroll

500 punkter og 75 vandringer beholdt. Alle punktene har riktig epoke; seks historiske visningsvarianter ble undersøkt, og time-008 ble rettet til registerets nektende hovedform etter kontroll av NAOBs siterte Morgenbladet-belegg 1. oktober 1930. Originalavisen ikke kontrollert separat. Fem øvrige visningsvarianter beholdt. Harvard Center for Hellenic Studies er lagt til som ekstra tekstkilde til Hesiods krukke. Søk i tidslinjen etter uttrykk, varianter, år, kilde og kontekst kombinert med eksisterende epoke-/familiefilter og nytt kildegrunnlagsfilter; nullstillingsknapp, søk i betydningsvandringer og alfabetisk sortering; kildegrunnlag og kontrolltidspunkt vises der det finnes. Ingen nye punkter, ingen slettinger. Full CI og nettleserkontroll gjenstår.

## Klisjétidslinjen – V23: 550 punkter

550 punkter, 407 unike uttrykk, 86 vandringer (196 referanser). 50 nye punkter: tolv særskilt undersøkte (Aristoteles, Johannes 8 i 1930- og 2024-oversettelsene og ni Aasen-belegg fra 1881) samt 38 tidligere verifiserte AHA-belegg. Aasens digitale tekst er ikke kollasjonert mot faksimile; G-siden er ikke korrekturlest, derfor er beleggene parafrasert. Ingen dateringer av sikre opphav. 11 nye vandringer, to eldre vandringer utvidet uten tap av referanser. Alle 500 tidligere punkter bevart. Full CI og nettleserkontroll gjenstår.

## Klisjétidslinjen – V24: 650 punkter og 100 vandringer

650 punkter, 475 unike uttrykk, 100 vandringer (225 referanser). 100 nye punkter: ti særskilt undersøkte litterære og ordboksbelegg fra 1877–2011, blant annet Moltke Moe, Per Sivle, Kielland, Krog, Færøvik og Winsnes, samt 90 tidligere verifiserte AHA-belegg. Digitale transkripsjoner og ordbokssitater er kontrollert, ikke originaltrykkene. AHA-kilder er ikke kontrollert på nytt. Dateringer gjelder belegg, versjoner eller tydelig markerte intervaller; ikke første forekomst. 14 nye vandringer, alle 550 tidligere punkter og 86 vandringer bevart. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V25: 700 punkter og 125 vandringer

700 punkter, 477 unike uttrykk, 125 vandringer (283 referanser). 50 nye punkter: syv særskilt undersøkte, med Homer/Dickinson College, SNL og NAOB som kilder, og 43 tidligere verifiserte AHA-belegg. Den romerske attribusjonen til Appius Claudius dateres med et sorteringsår, ikke en påstått tekstårsdatering. Kjeldstadlis artikkeltittel fra 1978 er bibliografisk kontrollert, ikke artikkelteksten. Ordbokssitater og AHA-kilder er ikke kontrollert mot originalutgavene i denne runden. 25 nye vandringer fra både nye og eksisterende daterte punkter, uten påstand om sikker utvikling eller felles opphav. Alle 650 tidligere punkter og 100 vandringer bevart. Full CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V26: 750 punkter og 150 vandringer

750 punkter, 483 unike uttrykk, 150 vandringer (340 referanser til punkter), 786 kildehenvisninger, 13 temafamilier. Alle 700 tidligere punkter, 125 vandringer og 11 familier bevart uendret. 50 nye daterte belegg fra det allerede integrerte og verifiserte AHA-registeret; ingen originalkilder kontrollert på nytt. Oppdateringsdatoer, rene hendelsesdatoer og sidetall er ikke brukt som bruksår. Danske variantbelegg hos Peder Syv og Moth er sekundærbelagt; Descartes' 1644-form er latinsk, ikke norsk. 25 nye sammenstillinger av daterte belegg, uten påstand om lineær betydningsutvikling. Nye temafamilier: Tid, livsløp og erindring; Kunnskap, læring og tenkning. 226 unike uttrykk er knyttet til minst én familie. Full CI og produksjonsverifikasjon gjenstår.

## Klisjétidslinjen – V27: 800 punkter og 160 vandringer

800 punkter, 522 uttrykk, 160 vandringer (361 punktreferanser), 836 kildehenvisninger, 15 temafamilier og 249 tematisk klassifiserte uttrykk. 50 nye daterte punkter fra et separat uttrekk av verifiserte AHA-kilder i revisjon `a86cc0923c4119f22f4a263690bbdcf493ea233c` (blob `886fdc0238348d2bb2b508cb3bca8551ba28f96e`). Målegrunnlaget og historiske Klisjemeter-målinger er ikke endret. Ingen ny originalkontroll; kildenes AHA-kontrolldato, kildegrunnlag og revisjon er synlige. 10 nye sammenstillinger og to nye temafamilier, argumentasjon og kultur/fellesskap. Alle 750 punkter, 150 vandringer og 13 familier fra V26 er bevart. Full CI og produksjonsverifikasjon gjenstår.

## Klisjétidslinjen – V28: 1000 historiske punkter

1000 punkter, 666 unike uttrykk, 187 vandringer (426 punktreferanser), 1036 kildehenvisninger, 20 temafamilier og 363 tematisk klassifiserte uttrykk. Alle 800 tidligere punkter, 160 vandringer og 15 familier bevart uendret. 192 nye daterte punkter fra verifisert AHA-uttrekk i revisjon `a87c94a704667f8611784c207a22f7929bf1c767` (blob `76d12e5a9d0ce1cdc310e490b0da9e503810d43a`) og åtte nye kontroller av daterte sitater i NAOB (oppsikt, snu, skog); originalutgavene er ikke kollasjonert. Intervaller har eksplisitte sorteringsår, og oppdateringsdatoer og hendelsesår er ikke behandlet som separate førstebelegg. 27 nye sammenstillinger og fem temafamilier. Målegrunnlaget og tidligere Klisjemeter-målinger er ikke endret. Full CI og produksjonsverifikasjon gjenstår.

## Klisjétidslinjen – V29: fast publiseringskontroll og kvalitetsprofil

V28 (merge `98db06db0cec44cfe8e8c67e70fe644fc785668d`) ble utrullet 10. desember 2026; produksjonskjøring 48583781369 bestod, men loggen inkluderte ikke tidslinjens JSON-fil. V29 gjør 13 språk- og Klisjemeter-filer obligatoriske ved hver publiseringskontroll, uavhengig av endringslisten og den generelle størrelsesgrensen. Manglende obligatorisk fil gir feil, ikke grønn status. Byte-for-byte-sammenligning mot offentlig nettsted videreføres. Syv nye automatiserte kontroller.

Kvalitetsprofil fra uendret V28: 1000 punkter, 666 uttrykk (422 med ett punkt, 244 med flere), 187 vandringer, 20 temafamilier, 1036 kildehenvisninger. 122 punkter merket tidslinjens egen kildekontroll, 242 nyere AHA-kilder, 636 fra opprinnelig AHA-register. 32 antikke, 21 middelalderske, 24 tidligmoderne før 1800, 103 fra 1800-tallet, 90 fra 1900–1945, 178 fra 1946–1999, 317 fra 2000–2019 og 235 fra 2020 og senere (sorteringsår, ikke nødvendigvis første bruk). 339 av måleregisterets 1005 uttrykk har ingen tidslinjepunkt. Dette er dekningsstatistikk, ikke kildeetterkontroll eller frekvensmål. Videre kvalitetsarbeid bør prioritere kontrasterende kontekster for de 422 enkeltbeleggene, originalutgaver og presise dateringer, uten automatisk å øke antallet. Ingen endringer i de 1000 punktene eller målegrunnlaget.

## Klisjétidslinjen – V30: dokumentdatoer og kontekst

Syv eksisterende punkter etterkontrollert mot offisielle HTML-dokumenter og saksoversikter fra Stortinget/regjeringen samt Venstres publiserte artikkel fra 2012. Seks sesjonsintervaller og ett årstall erstattet med eksakte dokumentdatoer. Egen date_review med tidligere datering, dokumenttype, dato, dato- og tekstkilde, kontrolltidspunkt og kontekst; AHA-kilderevisjon, opprinnelig kildetekst og alle 1000 punkt-ID-er bevart. Vandringen «Min frihet slutter der din begynner» skiller gjentatt motto i 2001 og 2004 fra senere drøfting i 2012. Ingen påstand om førsteforekomst eller faktisk politisk effekt. De øvrige 993 punktene er uendret; måleregisteret er ikke endret. Kontroll utført 12. desember 2026; CI gjenstår.

## Klisjétidslinjen – V31: eldre tekststeder og betydningskontekst

Elleve eksisterende punkter (fem antikke, seks danske fra 1506) har separat tekstetterkontroll: fire originalspråklige digitale tekststeder, én oversettelse, ett sitat i sekundærkilde og fem moderniserte danske gjengivelser. Peder Låles risikouttrykk er lokalisert i DSLs digitale N-avsnitt; de øvrige fem danske originalstedene er ikke lokalisert. Vergils latinske tekst ble ikke åpnet separat. Syv vandringsbeskrivelser er fordypet uten endring i punkter, sorteringsår, opprinnelige kilder, måleregister, familier eller vandringssteg. Originalmanuskripter og fysisk trykk er ikke kollasjonert. Kontrolltidspunkt 12. desember 2026. CI og produksjonskontroll gjenstår.

## Klisjétidslinjen – V32: to originale danske tekststeder

Etterkontroll i Tekstnet, Peder Låle: Ordsprog (Ghemen 1506), redaksjon Marita Akhøj Nielsen 2015. Jernordtaket lokalisert i avsnitt D, bekkeordtaket i avsnitt A. Gammeldansk og latinsk tekstpar, direkte lenke og kontekst registrert; den tidligere moderniserte gjennomgangen bevart under previous_review. Tre av de seks danske punktene har nå lokalisert originalspråklig tekst; dør-, fugle- og krypeordtaket har fortsatt bare modernisert gjengivelse. To vandringsbeskrivelser presisert. Alle 1000 punkter, kilder, dateringer, 187 vandringsstegsamlinger og 20 temafamilier bevart; fysisk trykk ikke kontrollert. CI gjenstår.

## Klisjétidslinjen – V33: dørordtaket og to risikovarianter

Dørordtaket lokalisert i Tekstnet, Ghemen 1506, avsnitt E. Gammeldansk og latinsk tekstpar, direkte lenke og tidligere etterkontroll registrert. Risikouttrykket har dessuten en annen formulering i I-J, i samme utgave; ikke en ny datering. Fire av seks danske punkter har nå originalspråklig digital tekstkontroll. Fugle- og krypeordtaket har fortsatt bare modernisert gjengivelse. Det Kongelige Bibliotek har en digitalisert utgave (https://permalink.kb.dk/permalink/2006/manus/268/dan/); denne er ikke kollasjonert mot transkripsjonen. Alle 1000 punkter, 187 vandringer, 20 familier, måleregister, dateringer og opprinnelige kilder beholdt. CI gjenstår.

## Klisjétidslinjen – V34: seks av seks danske originaltekststeder

Fugleordtaket lokalisert i Tekstnet, Ghemen 1506, avsnitt E (https://tekstnet.dk/books/laale-p_ordsprog-1506/007/), og krypeordtaket i G (https://tekstnet.dk/books/laale-p_ordsprog-1506/009/). Gammeldansk og latin registrert med direkte kilde, tidligere etterkontroll bevart. Fuglevandringen skiller to i skogen, fire i skogen, fire utenfor i den latinske parallellen, og ti på taket. Alle seks danske punkter har nå originalspråklig digital tekstetterkontroll, ikke kollasjon mot fysisk trykk. 1000 punkter, 187 vandringer og 20 familier beholdt; ingen endring i opprinnelige kilder, ID-er, sorteringsår eller måleregister. CI gjenstår.

## Klisjétidslinjen – V35: Håvamål og Aasen

24 eksisterende punkter med originalspråklig digital tekstetterkontroll: 12 Hávamǫ́l-strofer i Finnur Jónssons De gamle Eddadigte (1932), gjengitt av Fornmed, og 12 norske ordtak i Aasens Ordtøke (1868) og Norske Ordsprog (1881), Wikikilden. Forskjellen mellom strofe 133 i Finnur Jónsson og 134 i tidligere norsk kilde dokumentert. Ni vandringsbeskrivelser presisert. Håndskrift og faksimiler ikke kollasjonert; eldre kilder, dateringer, 1000 punkter, 187 vandringer, 20 familier og måleregister uendret. CI gjenstår.

## Klisjétidslinjen – V36: antikke og nytestamentlige tekststeder

Fire antikke greske tekststeder (Hesiod, Homer, Evripides, Aristoteles) og tretten nytestamentlige punkter i parallelle greske tekstutgaver på Bible Hub. Ti vandringsbeskrivelser presisert. Skille mellom originalspråk, moderne idiom, oversettelse og teknisk sorteringsår beholdt. Ingen håndskriftkollasjon; alle 1000 punkter, 187 vandringer, 20 familier, dateringer, opprinnelige kilder og måleregister bevart. CI gjenstår. V36 bygger på V35.

## Klisjétidslinjen – V37: europeiske originaltekster og hebraisk visdomslitteratur

16 eksisterende punkter etterkontrollert: fem Shakespeare-steder i Folger, seks Aasen-ordtak i Wikikilden, tre hebraiske tekststeder i Ordspråkene, Ovids Ars amatoria og Aristoteles' Metafysikken. 1 vandringsbeskrivelse(r) presisert. Aasen side 56 er ikke korrekturlest og oppgraderes ikke; usikker transkripsjon på side 40 for kjærlighetsordtaket beholdes. Ingen fysisk kollasjon. Alle 1000 punkter, 187 vandringer, 20 familier, opprinnelige kilder, dateringer og måleregister bevart. CI gjenstår.

## Klisjétidslinjen – V38: middelalder, fabler, filosofi og norsk dramatikk

16 digitale originaltekststeder kontrollert hos Chaucer, La Fontaine, Descartes, Franklin, Acton, Darwin, Nietzsche og Ibsen. 3 vandringsbeskrivelser presisert. 82 originalspråklige og 84 totale tekstetterkontroller. Langlands middelengelske originaltekstside kunne ikke åpnes; Newton-lenken er en sekundær fagtekst. Disse oppgraderes ikke. Alle 1000 punkter, 187 vandringer, 20 familier, kilder, dateringer og måleregister bevart. Ingen fysisk kollasjon. CI gjenstår.

## Klisjétidslinjen – V39: 100 originalspråklige tekstkontroller

18 eksisterende Ibsen-punkter i syv verk etterkontrollert mot åpne digitale utgaver i Henrik Ibsens skrifter (UiO). For ni punkter er den konkrete tredjeutgaven fra 1874 brukt (Peer Gynt og De unges Forbund); øvrige ni i vitenskapelig hovedtekst etter førsteutgaven. Ni vandringsbeskrivelser presisert. 100 originalspråklige og 102 totale tekstetterkontroller. Egen fysisk kollasjon er ikke utført. Alle 1000 punkter, 187 vandringer, 20 familier, opprinnelige kilder, dateringer og måleregister bevart. CI gjenstår.

## Klisjétidslinjen – V40: Ibsen og Kielland

15 eksisterende punkter med direkte digital tekstkontroll: 12 Ibsen-punkter i Henrik Ibsens skrifter og tre Kielland-punkter i Bokselskaps Fortuna (førsteutgaven 1884). For sistnevnte oppgis OCR-grunnlaget. 2 vandringsbeskrivelser presisert. 115 originalspråklige og 117 totale tekstetterkontroller. Ingen egen fysisk kollasjon; alle 1000 punkter, 187 vandringer, 20 familier, dateringer, tidligere kilder og måleregister bevart. Bygger på V39; CI gjenstår.

## Klisjétidslinjen – V41: ordtak som argumenter

Syv eksisterende punkter etterkontrollert i digitale originalspråklige tekster hos Wessel, Bjørnson, Kielland, Ibsen og Moltke Moe. Fire vandringsbeskrivelser presisert. 122 originalspråklige og 124 totale tekstetterkontroller. Wessels grunnutgave er ikke oppgitt; Bjørnsons digitale tekst følger 1919–20-utgaven, ikke 1883-trykket. Kiellands Sne s. 19 er ukorrekturlest OCR, aktuell ordsekvens krysskontrollert mot NAOB; s. 120 krysskontrollert med korrekturlest senere utgave. Newtons brevlenke lot seg ikke åpne, Garborgs og de usikre Aasen-tekstene oppgraderes ikke. Alle 1000 punkter, 187 vandringer, 20 familier, opprinnelige kilder og måleregister bevart. Ingen egen fysisk kollasjon; CI gjenstår.

## Klisjétidslinjen – V42: eldre kildehull og utgavepresisjon

Ni nye originalspråklige digitale tekststeder (Pseudo-Sallust, Avianus, Langland, Chaucer, Goethe, Bacon og tre Ibsen-steder) samt Newtons brev gjengitt i en sekundærkilde. Seks vandringer presisert. 131 originalspråklige og 134 totale tekstetterkontroller. Appius er indirekte overlevert; Langland er en undervisningstranskripsjon; Bacon er kontrollert i tekstuttrekk fra senere samleutgave uten tilgang til sidebildet. Newtons direkte arkivside kunne ikke åpnes, derfor ikke oppgradert til originaltekst. Alle 1000 punkter, 187 vandringer, 20 familier, opprinnelige kilder, dateringer og måleregister bevart. Ingen egen fysisk kollasjon. Bygger på V41; CI gjenstår.

## Klisjétidslinjen – V43: faksimilekontroll og antikke tekststeder

Ti originalspråklige etterkontroller, fem Aasen-steder visuelt kontrollert mot skannede boksider 40 og 56 (trykt s. 24 og 40). OCR-feil dokumentert. Grundtvig nr. 1064 kontrollert i tekstutgave og PDF-side; Moth i DSLs digitale ordbok. Plutarks karbilde lokalisert i Regum et imperatorum apophthegmata, tidligere verksangivelse presisert; Plutarks eggspørsmål og Babrius 47 kontrollert i greske digitale tekster. Nyere alternativ datering for Babrius er dokumentert uten å endre sorteringsåret. Syv vandringer presisert. 141 originalspråklige, 144 totale tekstetterkontroller. Alle 1000 punkter, 187 vandringer, 20 familier, tidligere kilder, sorteringsår og måleregister bevart. CI gjenstår.

## Klisjétidslinjen – V44: 150-milepælen passert

Elleve tekstetterkontroller: Udalls engelske oversettelsesordlyd, fire Ibsen-steder, Garborgs Trætte Mænd, Santayana, Sivle og tre talepunkter i to taler fra 1992/1994. To vandringer presisert. 152 originalspråklige og 155 totale tekstetterkontroller. PDF-sidebilder utilgjengelige for Udall og Garborg; Garborgs ordlyd krysskontrollert mot NAOB. Taletekster ikke kontrollert mot opptak. Alle 1000 punkter, 187 vandringer, 20 familier, tidligere kilder, dateringer og måleregister bevart. Bygger på V43; CI gjenstår.

## Produksjonsrekkefølge

1. Velg uttrykk eller en dokumentert språklig hendelse.
2. Les originaloppføringen og kontroller betydning, faktapåstander og eventuelle konkrete samtidseksempler. Hypoteser skal ikke omtales som fakta.
3. Skriv en selvstendig tekst som undersøker både treffende og misvisende bruk. Skill logikk, empiriske påstander og stilkritikk.
4. Godkjenn teksten redaksjonelt før bildeproduksjon. Bruk artikkelstandarden og bildehåndboken.
5. Når bilde og artikkel er ferdige, registrer saken i `utkast/artikler.json` og følg ordinær publiseringskontroll. Koble kun ferdig publiserte saker fra språkseksjonen.

Tekstforarbeid er foreløpig lagret under `redaksjon/sprak/`, ikke i offentlig artikkelstrøm; den eksisterende artikkelkøen krever et faktisk bilde.

## Første utvalg

| ID | Tema | Status |
| --- | --- | --- |
| kl-00079 | Vi er alle i samme båt | [Artikkelutkast](../utkast/2026-12-04/samme-bat-ulik-risiko.html), illustrasjon godkjent, endelig artikkelgodkjenning gjenstår; WebP i full oppløsning, PNG-originaler bevart |
| — | Effektivisering – for hvem? | [Artikkelutkast med illustrasjon](../utkast/2026-12-04/effektivisering-for-hvem.html); redaksjonell godkjenning og publisering gjenstår; WebP i full oppløsning, PNG-originaler bevart |
| — | Når «nødvendig» avslutter diskusjonen | [HTML-utkast](../utkast/2026-12-04/nar-nodvendig-avslutter-diskusjonen.html) fra [tekstutkast](sprak/nar-nodvendig-avslutter-diskusjonen.md); åtte kildelenker; original-PNG [arkivert i Drive](https://drive.google.com/file/d/1AtpBJlrvlSnP-NVTs9x2CirWnDjcwaSD/view), SHA-256 kontrollert; WebP integrert i full oppløsning; artikkelkø registrert; godkjenning gjenstår |
| kl-00005 | Sannheten ligger ikke nødvendigvis i midten | [HTML-utkast](../utkast/2026-12-04/sannheten-ligger-ikke-i-midten.html) fra [tekstutkast](sprak/sannheten-ligger-ikke-i-midten.md); seks eksterne kilder; original-PNG [arkivert i Drive](https://drive.google.com/file/d/1UB-m23Hvjfa8OC1bCWlQibsoXyj7GnFR/view), SHA-256 kontrollert; WebP integrert i full oppløsning; artikkelkø registrert; godkjenning gjenstår |
| kl-00078 | «Vi må ta ansvar» – men hvem har ansvaret? | [HTML-utkast](../utkast/2026-12-04/vi-ma-ta-ansvar.html) fra [tekstutkast](sprak/vi-ma-ta-ansvar.md); ni eksterne kilder og én AHA-referanse; [original-PNG i Drive](https://drive.google.com/file/d/1RRopxPbV_BJ_hdkeyZZgTiCDacUm1U1E/view), SHA-256 fb2908cf56000de87e39925cf654bb61107bc36ceb96048a2c98fbdd5158dcda; WebP i full oppløsning; artikkelkø registrert; godkjenning gjenstår |
| kl-00003 / kl-00080 | «Robust» – når mennesket skal tilpasses systemet | [HTML-utkast](../utkast/2026-12-04/robust-nar-mennesket-skal-tilpasses-systemet.html) fra [tekstutkast](sprak/robust-nar-mennesket-skal-tilpasses-systemet.md); 21 eksterne kildesider og to AHA-referanser; utvidet 5. desember med arbeidslinjen, dokumenterte utsagn fra Solberg, Vedum og Støre, partipolitiske forskjeller og SSBs omsorgsdata; [original-PNG i Drive](https://drive.google.com/file/d/1pH0sGG1ZkyUHQAQwK9Knf6EJOntsaEGH/view), lokal SHA-256 0b86d8305c98eeb35d09f8e21065fcd89b020aeb939d5c7676ed990938c67d8c; WebP i full oppløsning; artikkelkø registrert; utvidet tekst og bilde må godkjennes før publisering |
| — | «Det er viktig å lytte» – men blir noen hørt? | [HTML-utkast](../utkast/2026-12-04/det-er-viktig-a-lytte.html) fra [tekstutkast](sprak/det-er-viktig-a-lytte.md); ti eksterne kildesider; illustrasjonen godkjent i samtalen; [original-PNG i Drive](https://drive.google.com/file/d/1QRXTQLhuKdhcyc1xtyMshCtG33FMZ-SL/view), lokal SHA-256 b9c7e4ace0e8229344feaf1d23ecd74e7452172210434c359320b60d59d175ac; WebP i full oppløsning, SHA-256 8296b425c9c7c2af65ae10da41504b84fb9acd8c38ef389f2fab9701814d1687; artikkelkø registrert; faktasjekk, nettlesertest og publiseringsgodkjenning gjenstår |
| kl-00045 / kl-00100 | «Fremtidsrettet» – hvem eier fremtiden? | [HTML-utkast](../utkast/2026-12-04/fremtidsrettet-hvem-eier-fremtiden.html) fra [tekstutkast](sprak/fremtidsrettet-hvem-eier-fremtiden.md); ti eksterne kildesider og to AHA-referanser; [original-PNG i Drive](https://drive.google.com/file/d/1RU28jKD2QZDuIHIGe6qP4fDglrVszgm3/view), lokal SHA-256 b687fcc466a7519b22638c5ad808fc399a00cb6e817c6a603ca98f9fdf081d98; WebP i full oppløsning, SHA-256 353b7179c9fe77b8c1bdd459084dab54f32c10d6b325d60d49131c6185eee594; artikkelkø registrert; illustrasjon og tekst må godkjennes før publisering |
| — | «Bærekraftig» – hva er det egentlig som skal vare? | [HTML-utkast](../utkast/2026-12-04/baerekraftig-hva-skal-vare.html) fra [tekstutkast](sprak/baerekraftig-hva-skal-vare.md); ni eksterne kilder, ny kildekontroll 5. desember; [original-PNG i Drive](https://drive.google.com/file/d/1zAPRUUWQnmtI0kiMaIXiKlliJK1-qaAj/view), lokal SHA-256 8c240a77ce376f36abd67167cd2af1774f2f9ace616340172d677a23c7c501af; WebP SHA-256 690fd304f63f031911487660e28a58b527f1f25edaadf74447872aa0c61e88c1; artikkelkø registrert; illustrasjon er kandidat, endelig bilde- og tekstgodkjenning gjenstår |
| — | «Det ble gjort feil» – når den som handler, forsvinner fra setningen | [HTML-utkast](../utkast/2026-12-05/det-ble-gjort-feil.html) fra [tekstutkast](sprak/det-ble-gjort-feil.md); sju eksterne kilder kontrollert 5. desember; ny monokrom bildekandidat, [original-PNG i Drive](https://drive.google.com/file/d/1_mvTP1kp4NKn55HmjvOZa0b3KIovFh7f/view), SHA-256 107ffd59462ebd452e9b508838f4349234e3a45f76a2b80750c5fa0690424e2f; WebP SHA-256 5aed1cd885ffa15f22b9ad72aab41230820f30e01759c62ae7e7344fa8e31a57; artikkelkø registrert; endelig tekst- og bildegodkjenning gjenstår |
| — | «Stå opp om morran» – arbeidslinjens språk | [Selvstendig tekstutkast](sprak/sta-opp-om-morran.md); 39 eksterne kildesider; historisk og tverrpolitisk retorikkanalyse, SSB og IPS-evaluering; utvidet med Solbergs arbeidsinnsatsretorikk 2012–2023 og Perspektivmeldingens scenario, historiske arbeidstidsreformer, SSBs 2014-scenario og Perspektivmeldingen 2024; supplert med Solbergs gullgruvemetafor, ufrivillig deltid og bredere velferdsbegrep; sentrale påstander og sitater kontrollert 5. desember, inkludert Solbergs egen omtale av gjentakelsen som et mantra; endelig tekstgodkjenning og illustrasjon gjenstår |

## Publiseringskandidater – 5. desember 2026

Alle ti språkartiklene er klargjort på arbeidsgrenen etter brukerens instruks om ferdigstilling. Artikkelkøen og Kulturhjul.json er oppdatert; originalillustrasjonene er bevart med identiske Git-blob-ID-er. Status «publisert» i køen gjelder kandidatfilene, ikke en bekreftet produksjonsutrulling. Publiseringsdatoen må samsvare med faktisk utrulling. CI, merge og produksjonskontroll gjenstår.

- [Samme båt, ulik risiko](../artikler/2026-12-05-samme-bat-ulik-risiko-20261204.html)
- [Effektivisering – for hvem?](../artikler/2026-12-05-effektivisering-for-hvem-20261204.html)
- [Når «nødvendig» avslutter diskusjonen](../artikler/2026-12-05-nar-nodvendig-avslutter-diskusjonen-20261204.html)
- [Sannheten ligger ikke nødvendigvis i midten](../artikler/2026-12-05-sannheten-ligger-ikke-i-midten-20261204.html)
- [«Vi må ta ansvar» – men hvem har ansvaret?](../artikler/2026-12-05-vi-ma-ta-ansvar-20261204.html)
- [«Robust» – når mennesket skal tilpasses systemet](../artikler/2026-12-05-robust-nar-mennesket-skal-tilpasses-systemet-20261204.html)
- [«Det er viktig å lytte» – men blir noen hørt?](../artikler/2026-12-05-det-er-viktig-a-lytte-20261204.html)
- [«Fremtidsrettet» – hvem eier fremtiden?](../artikler/2026-12-05-fremtidsrettet-hvem-eier-fremtiden-20261204.html)
- [«Bærekraftig» – hva er det egentlig som skal vare?](../artikler/2026-12-05-baerekraftig-hva-skal-vare-20261204.html)
- [«Det ble gjort feil» – når den som handler, forsvinner fra setningen](../artikler/2026-12-05-det-ble-gjort-feil-20261205.html)

## Klisjétidslinjen – V11: Håvamål og norrøne paralleller

282 punkter, 241 uttrykk, 23 betydningsvandringer (51 referanser), 15 sider. Syv nye kildekontrollerte tematiske paralleller fra Håvamål, strofe 7, 19, 29, 36, 59, 134 og 18, knyttet til eksisterende AHA-ID-er. Sorteringsår 1275 representerer andre halvdel av 1200-tallet (Codex Regius); det daterer ikke diktets tilblivelse eller norske førstebelegg. Kildene er VGSkoles publiserte oversettelse og SNLs håndskriftsdatering; originalmanuskriptet er ikke kontrollert. Fem nye sammenstillinger med senere norske belegg, uten påstand om direkte lånevei. Alle 275 tidligere punkter bevart.

## Klisjétidslinjen – V45: norske bibeloversettelser

Åtte nye tekstetterkontroller i Nettbibelen: Gal 6,7 (1930), Apg 20,35 (1930/2024), Joh 8,7 (1930, 1978/85, 2024), Matt 25,29 (1978/85) og Ordsp 16,18 (2011). Utgaven som i tidslinjen sorteres under 1978 er merket 1978/85 hos Bibelselskapet; ordlyden er ikke sikkert kollasjonert mot førsteutgaven. Alle 1000 punkter, tidligere kilder og vandringssteg beholdt. 163 tekstetterkontroller, 152 originalspråklige, 9 oversettelser og 2 sekundærkildesitater. Ingen fysisk kollasjon.

## Klisjétidslinjen – V46: litterære etterkontroller

Elleve etterkontroller; ett direkte HIS-tekststed (Kongs-Emnerne, 1872), åtte presiserte sekundærkildesitater og to moderniserte eventyrgjengivelser. NAOBs korrekte hjemme-oppslag er registrert i etterkontrollen. 174 kontroller totalt, hvorav 153 originalspråklige. Eventyrtrykket 1871, Aasens originale tekststed og øvrige originalutgaver er ikke kontrollert. Alle 1000 punkter, tidligere kilder og vandringer bevart.

## Klisjétidslinjen – V47: gresk, latin og norsk originalspråk

To nye tekstetterkontroller og én oppgradering av tidligere oversettelseskontroll. Thukydid 1.22.4 (Perseus, Jones), Alain de Lille, Liber Parabolarum vers 488–489 (Migne 1855 via Corpus Corporum/Ancient Library), Jonas Lie, Lindelin (Bokselskap/Dokpro, standardutgave 1920–21). Tidligere oversettelseskontroll er bevart. Alle 1000 punkter og vandringer uendret. 176 primære etterkontroller, 156 originalspråklige. Ingen fysisk kollasjon. Aasen-tekststedet er fremdeles ikke lokalisert i tilgjengelig transkripsjon.

## Klisjétidslinjen – V48: 200 tekstetterkontroller

24 offentlige primærtekster fra 1999–2020 kontrollert direkte hos Regjeringen og Stortinget. Ny, særskilt etterkontrolltype offentlig primærtekst. Skille mellom ordrett og beslektet form, målformulering og resultat, fagterminologi og retorikk. Stortingsreferater er ikke kontrollert mot opptak. De to kandidatene «konkurranse er sunt» (2001/2007) ga ikke eksakt treff i tilgjengelig tekst og er ikke oppgradert; digitaliseringsveilederen er heller ikke oppgradert. Alle 1000 punkter, 187 vandringer, tidligere kilder og temafamilier bevart. 200 kontrollerte punkter, 156 originalspråklige digitale utgaver, 24 offentlige primærtekster, 10 sekundærkildesitater, 8 oversettelser, 2 moderniserte gjengivelser. Ingen fysisk kollasjon.

## Klisjétidslinjen – V49: styringsspråk og primærtekster

17 nye kontroller i åpne digitale dokumenter fra Regjeringen.no (2021–2025). Ordlyd og tekstkontekst kontrollert; 16 forskjellige dokumenter, 17 punkter. Skille mellom faglig begrep, metafor, prosjektnavn og målformulering. Taler ikke kontrollert mot opptak. Alle 1000 punkter, kilder, 187 vandringer og familier bevart. 217 etterkontroller, 41 offentlige primærtekster, 156 originalspråklige digitale utgaver, 10 sekundærkildesitater, 8 oversettelser, 2 moderniserte gjengivelser. Ingen fysisk kollasjon.

## Klisjétidslinjen – V50: parlamentariske tekster og styringsspråk

15 nye tekstetterkontroller direkte i Regjeringen.no og Stortingets digitale dokumenter fra 2000–2025. Kandidaten time-379 (Hastverk er lastverk, 1999) ga ikke treff på eksakt ordlyd og er ikke oppgradert. Skille mellom sitat i primærdokument, ordrett/nær variant, retorikk, statistisk beskrivelse og årsakspåstand. Alle 1000 punkter, tidligere kilder, familier og 187 vandringer bevart. 232 kontrollerte punkter: 156 originalspråklige, 56 offentlige primærtekster, 10 sekundærkildesitater, 8 oversettelser, 2 moderniserte gjengivelser. Ingen fysisk kollasjon eller opptakskontroll.

## Klisjétidslinjen – V51: 250 tekstetterkontroller

18 nye direkte tekstkontroller i offentlige dokumenter fra 2017–2026. Negative former, gjentatte formuleringer og politiske motsvar er presisert. Kandidaten time-536 ga ikke treff på søkt formulering og er ikke oppgradert. Alle 1000 punkter, tidligere kilder, familier og 187 vandringer bevart. 250 kontrollerte punkter: 156 originalspråklige digitale utgaver, 74 offentlige primærtekster, 10 sekundærkildesitater, 8 oversettelser, 2 moderniserte gjengivelser. Ingen fysisk kollasjon eller opptakskontroll.

## Klisjétidslinjen – V52: offentlig språk 2026

13 direkte kontroller i Stortingets referater og undervisningsside samt Regjeringen.no. Nære varianter, gjenbruk av historisk sitat og dato for siste oppdatering er angitt. Alle 1000 punkter, 187 vandringer, tidligere kilder og familier bevart. 263 kontrollerte punkter: 156 originalspråklige digitale utgaver, 87 offentlige primærtekster, 10 sekundærkildesitater, 8 oversettelser og 2 moderniserte gjengivelser. Ingen fysisk kollasjon eller opptakskontroll.

## Klisjétidslinjen – V53: litteratur og fabler

Tre norske originalspråklige tekststeder fra Jenny (annet opplag 1911) og Markens grøde (14. tusende 1917), tre engelske gjenfortellinger i The Aesop for Children (1919), transkripsjoner i Project Gutenberg og kontroll av fabeltekster hos Library of Congress. Avvik i ordlyd mellom NAOB og Hamsun-utgaven angitt. Fablene er ikke antikke originaler. Alle 1000 tidligere punkter og 187 vandringer bevart. 269 etterkontroller, 159 originalspråklige, 87 offentlige primærtekster, 10 sekundærkildesitater, 8 oversettelser, 2 moderniserte gjengivelser, 3 historiske gjenfortellinger. Ingen fysisk kollasjon.

## Klisjétidslinjen – V54: kildepresisjon i eldre litteratur

Tre originalspråklige etterkontroller (Schulze 1865, Normann 1926) og fem sekundærkildesitater. To kildeavvik presisert: Hørbye 1894 gjelder hinkelek og ikke gryteordtaket; Kjerulfs intervallpunkter viser samme tekststed, kontrollert én gang. Tidligere data beholdt med rettelsesmerknader, alle 1000 punkter og 187 vandringer bevart. 277 etterkontroller, 162 originalspråklige, 87 offentlige primærtekster, 15 sekundærkildesitater, 8 oversettelser, 2 moderniserte gjengivelser og 3 historiske gjenfortellinger. Ingen fysisk kollasjon.

## Klisjétidslinjen – V55: litterære tekststeder 1902–1920

13 etterkontroller: to direkte originalspråklige tekststeder (Undset, Vaaren 1914, digital PDF-side visuelt kontrollert; Hamsun, Markens grøde II 1917), elleve daterte NAOB-sitater. To homonymlenker (lest og mel) viste forskjellig oppslag i direkte åpning og søketreff og er merket ustabile. Ingen fysisk kollasjon. Alle 1000 punkter, tidligere kilder, familier og 187 vandringer bevart. 290 etterkontroller, 164 originalspråklige, 87 offentlige primærtekster, 26 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser.

## Klisjétidslinjen – V56: 300 tekstetterkontroller

Ti nye etterkontroller: Braatens sceneanvisning i Den store barnedåpen (1925), kontrollert i Bokselskaps digitale tekst og sidebilde, og ni daterte NAOB-sitater fra 1916–1929. To tidligere homonymoppføringer presisert, tidligere kontroll bevart; lest-lenken fortsatt ustabil. Alle 1000 punkter, 187 vandringer og familier bevart. 300 kontrollerte punkter, hvorav 165 originalspråklige, 87 offentlige primærtekster, 35 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser. Ingen fysisk kollasjon.

## Klisjétidslinjen – V57: presse og litteratur 1929–1939

28 nye etterkontroller av daterte NAOB-sitater. Skiller konkret kjøring fra overført innsatsmetafor, latin fra norsk oversettelsesbelegg, eldre stavemåter og politisk språkbruk fra faktiske politiske påstander. Tro og spille er utsatt på grunn av ustabil homonymoppløsning. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder er strukturelt bevart. 328 etterkontroller, 165 originalspråklige, 87 offentlige primærtekster, 63 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser. Ingen fysisk kollasjon.

## Klisjétidslinjen – V58: presse og litteratur 1941–1960

36 nye daterte NAOB-sitater, med skille mellom konkret boksing, overført språkbruk, ironi og grammatisk variant. Sandels rygg-belegg presisert som militærstrategisk sikring, ikke beskyttelse mot kritikk. Alternative homonymadresser i nye kontroller bevarer eldre kilder. Alle 1000 punkter, 187 vandringer og 20 familier bevart ved strukturell likhetskontroll. 364 etterkontroller, 165 originalspråklige, 87 offentlige primærtekster, 99 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger, 2 moderniserte gjengivelser. Ingen fysisk kollasjon.

## Klisjétidslinjen – V59: presse og litteratur 1962–1979

32 nye daterte NAOB-sitater, kontrollert i åpnet ordartikkel. Fotballmetafor 1972 skilt fra boksebelegg 1947. Kake, nu og lys utsatt på grunn av ustabil homonymoppløsning. Alle tidligere data bevart ved strukturell likhetskontroll. 396 etterkontroller, 165 originalspråklige, 87 offentlige primærtekster, 131 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser. Ingen fysisk kollasjon.

### V59.1 – 400 tekstetterkontroller

Fire nye daterte NAOB-sitater fra 1981–1986. Samlet 400 etterkontroller (165 originalspråklige, 87 offentlige primærtekster, 135 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser). Alle 1000 punkter, 187 vandringer og 20 familier bevart. Originalutgavene ikke kontrollert.

## Klisjétidslinjen – V60: 1983–1991

25 daterte NAOB-sitater kontrollert i åpnet ordartikkel, uten selvstendig kontroll av originalutgavene. LBK-kilder uten sidetall beholdt som LBK. Politisk avvisning av underkastelse skilt fra faktisk beklagelse; avkortede, nektende og utvidede former presisert. Alle tidligere data bevart ved strukturell likhetskontroll. 425 etterkontroller, 165 originalspråklige, 87 offentlige primærtekster, 160 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger, 2 moderniserte gjengivelser.

## Klisjétidslinjen – V61: 1990–1996

30 nye etterkontroller: 28 daterte NAOB-sitater, ett retrospektivt produksjonsregister og én originalspråklig transkripsjon. Jan Wiese 1990 gjelder malermester, ikke ordtaket; utsatt. Substantivet jorde kontrollert via jorder. Sceneweb-tittelen er ikke et kontrollert originalmanus. NEG-transkripsjonen er ikke kollasjonert mot arkivoriginal. Alle tidligere data bevart ved strukturell likhetskontroll. 455 etterkontroller, 166 originalspråklige, 87 offentlige primærtekster, 189 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger, 2 moderniserte gjengivelser.

## Klisjétidslinjen – V62: 1997–2000

33 nye etterkontroller: 32 daterte NAOB-sitater og én direkte publisert fagtekst av Oddmund Søvik (2000). Originaltrykk ikke kollasjonert. Dagbladet-lenken for time-162 utilgjengelig; eksakt søk for time-379 i oppgitt stortingsreferat ga ingen treff. Begge beholdt uten etterkontroll. Alle tidligere data bevart ved strukturell likhetskontroll. 488 etterkontroller, 167 originalspråklige, 87 offentlige primærtekster, 221 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser.

## Klisjétidslinjen – V63: halvveismerket

14 nye etterkontroller 2000–2002: 12 daterte NAOB-sitater og to direkte nettartikler. Eksakt søk etter konkurranse er sunt i oppgitt stortingsreferat ga ingen treff; ikke godkjent. Alle tidligere data bevart ved strukturell likhetskontroll. 502 etterkontroller, 169 originalspråklige, 87 offentlige primærtekster, 233 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser. Originaltrykk ikke kollasjonert.

## Klisjétidslinjen – V64: 2002–2004

31 nye etterkontroller: 28 daterte NAOB-sitater og tre direkte nettartikler. VG time-590 publisert 13.10.2001, oppdatert 25.02.2003; avventer dateringsavklaring. Opprinnelig ordlyd før senere oppdatering ikke separat verifisert for Universitas og Journalisten. Alle tidligere data bevart. 533 etterkontroller, 172 originalspråklige, 87 offentlige primærtekster, 261 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger, 2 moderniserte gjengivelser.

## Klisjétidslinjen – V65: 2005–2008

25 nye etterkontroller, 18 daterte NAOB-sitater og 7 tekststeder i seks direkte nettartikler. To homonym/treffavvik utsatt. Nettartikler med senere oppdatering ikke kollasjonert mot første publisering. Alle tidligere data bevart ved strukturell likhetskontroll. 558 etterkontroller, 179 originalspråklige, 87 offentlige primærtekster, 279 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser.

## Klisjétidslinjen – V66: 600 etterkontroller

42 nye etterkontroller: 29 daterte NAOB-sitater, to oppføringer i retrospektiv partihistorikk og 11 direkte netttekster. Originaltrykk og samtidige valgplakater ikke kollasjonert. Alle tidligere data bevart ved strukturell likhetskontroll. 600 etterkontroller, 190 originalspråklige, 87 offentlige primærtekster, 310 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser.

## Klisjétidslinjen – V67: 626 etterkontroller

26 nye etterkontroller 2011–2013: 17 daterte NAOB-sitater, ett retrospektivt slagord og 8 direkte netttekster. Kanon-treffet utsatt. Alle tidligere data bevart ved strukturell likhetskontroll. 626 etterkontroller, 198 originalspråklige, 87 offentlige primærtekster, 328 sekundærkildesitater, 8 oversettelser, 3 historiske gjenfortellinger og 2 moderniserte gjengivelser. Originaltrykk ikke kollasjonert.

## Klisjétidslinjen – V68: 645 etterkontroller

V68: 19 nye tekstetterkontroller 2013–2016: 9 daterte NAOB-sitater, ett retrospektivt leksikonsitat, én modernisert salmegjengivelse, syv direkte digitale tekster og én offentlig primærtekst. Skiller tidsskriftåret 2014 fra nettpublisering i 2015, og språkbruk i 2014 fra gjengitt 1927-kasus. Grav_3 er feil homonym og ikke godkjent. Originaltrykk og taleopptak ikke kollasjonert. 645 etterkontroller, 205 originalspråklige, 88 offentlige primærtekster, 338 sekundærkildesitater, 3 moderniserte gjengivelser. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V69: 669 etterkontroller

V69: 24 nye tekstetterkontroller 2016–2020: 12 daterte NAOB-sitater, ett retrospektivt slagord og 11 direkte digitale tekststeder. Skiller negasjon, grammatisk variant, retrospektivt belegg og sitat fra faktapåstand. Rulle_4 og rute_1 viste feil homonymer; Bondelaget-siden utilgjengelig; disse punktene er ikke oppgradert. Originaltrykk ikke kollasjonert. 669 etterkontroller, 216 originalspråklige digitale utgaver og 351 sekundærkildesitater. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V70: 700 etterkontroller

V70: 31 nye tekstetterkontroller 2018–2022: 8 daterte NAOB-sitater, 22 direkte digitale tekststeder og én offentlig primærtekst. Skiller overskrift, bildetekst, sitat, engelsk originalform og norsk variant; gjeldende nettversjoner er ikke kollasjonert med første publisering. Hjemme_2 og ord_1 ga homonymavvik; BTs gutter-artikkel hadde endret overskrift og lå bak betalingsmur; Finansavisen og Dagbladet utilgjengelige. Disse punktene er ikke oppgradert. 700 etterkontroller, 238 originalspråklige digitale utgaver, 89 offentlige primærtekster og 359 sekundærkildesitater. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V71: 725 etterkontroller

V71: 25 nye tekstetterkontroller 2022–2024: 6 daterte NAOB-sitater, 16 direkte digitale tekststeder og tre offentlige primærtekster. Riktig substantivoppslag hjerte_2 dokumentert uten å endre tidligere kilde. Skiller republisering, oppdateringsdato, hendelsesdato, overskrift og variant fra opprinnelig tekst og opphav. Originaltrykk og opptak ikke kollasjonert. 725 etterkontroller, 254 originalspråklige digitale utgaver, 92 offentlige primærtekster og 365 sekundærkildesitater. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V72: 753 etterkontroller

V72: 28 nye tekstetterkontroller 2024–2026: 27 direkte digitale tekster og én offentlig primærtekst. Skiller negasjon, normative varianter, pressemelding, merket annonsebilag, gjengitte sitater, endret overskrift og publiseringsdato fra hendelsesdato. Bokomtalen hos Bonnier og vennskapsteksten hos Utforsk Sinnet er utsatt grunnet usikker datering av omtaleteksten og uklar oversettelsesstatus. Originaltrykk og opptak ikke kollasjonert. 753 etterkontroller, 281 originalspråklige digitale utgaver og 93 offentlige primærtekster. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V73: 774 etterkontroller

V73: 21 nye tekstetterkontroller 2025–2026: 18 direkte digitale tekststeder og 3 offentlige primærtekster. Korrigerer quiznummer fra 5 til 10 i Hedalen, beholder tidligere kildebeskrivelse og oppgir korrekt plassering i etterkontrollen; skiller arrangementsdato fra publiseringsdato, overskrift fra kildeutsagn og normativ eller kritisk omtale fra verifisert faktapåstand. Permakulturforeningen og KNS blokkerte innsyn, E24 og Netthandel.no var utilgjengelige; disse punktene er ikke oppgradert. Originaltrykk og opptak ikke kollasjonert. 774 etterkontroller, 299 originalspråklige digitale utgaver og 96 offentlige primærtekster. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V74: 799 etterkontroller

V74: 25 nye tekstetterkontroller 1995–2019: 11 sekundærbelegg, 11 direkte digitale tekststeder og 3 offentlige primærtekster (tre indekserte referatpassasjer; direkte treff utilgjengelig). Korrigerte homonymhenvisninger for lys, tro, eske og kanon. Jan Wiese-sitatet i mester inneholder ikke ordtaket øvelse gjør mester; time-273 beholdes uten etterkontroll. Skole-homonymets eldre søkeindeks og aktive side er uenige; time-748 utsatt. Skiller publisering fra oppdatering i VG 2001/2003 og boktittel fra bokinnhold. Originaltrykk ikke kollasjonert. 799 etterkontroller. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V75: 809 etterkontroller

V75: 10 nye tekstetterkontroller fra åpne kildesider 2015–2020 (8 digitale originaltekster, 1 bibliografisk sekundærbelegg, 1 offentlig primærtekst). Retter seks eldre testuttrykk som fortsatt krevde fravær av etterkontroll etter V74, erstattet med konkrete kilde- og begrensningsasserts. Tre stortingsreferater fra V74 fortsatt kun indekserte tekststeder, direkte oppslag utilgjengelig. Ingen nye opphavsbelegg eller originaltrykk kontrollert. 809 registrerte etterkontroller. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V76: 820 etterkontroller

V76: 11 nye tekstetterkontroller 2020–2023 (10 direkte digitale tekststeder og ett sekundærbelegg fra bokomtale). Skiller kritisk omtale, polemikk, sitat, grammatisk variant, markedsføring og brukeromtale fra dokumentert faktapåstand; bokutgivelsesår er ikke sikkert publiseringsår for forhandlerteksten. Ingen fysisk originalkollasjon eller opptakskontroll. 820 registrerte etterkontroller, 328 originalspråklige digitale utgaver og 378 sekundærbelegg. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V77: 837 etterkontroller

V77: 17 nye tekstetterkontroller 2022–2026 (9 direkte digitale tekststeder, 7 offentlige primærtekster og ett sekundærbelegg fra podkastkatalog). Skiller overskrift, indirekte tale, grammatisk variant, svardato, republisering og gjengitt uttalelse fra dokumentert faktapåstand. Kirken.no ga 404, HansPetter.info og Talentech blokkerte innsyn; disse punktene er ikke oppgradert. Ingen lyd- eller fysisk originalkollasjon. 837 etterkontroller, 337 originalspråklige digitale utgaver, 107 offentlige primærtekster og 379 sekundærbelegg. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V78: 855 etterkontroller

V78: 18 nye kildeetterkontroller av punkter datert 1926–2016 (8 direkte digitale tekststeder, 8 sekundærbelegg, én oversettelse og én offentlig primærtekst). Bibliografisk tittelbelegg, retrospektiv datering, senere sitat, separat kommentar og originaltekst holdes fra hverandre. To uttrykk deler samme artikkeltittel fra 1978; ikke uavhengige kilder. Originalutgaver og opptak ikke kollasjonert. 855 registrerte etterkontroller; 345 originalspråklige digitale utgaver, 387 sekundærbelegg, 108 offentlige primærtekster og 9 oversettelser. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V79: 871 etterkontroller

V79: 16 nye etterkontroller 1908–2020, med 9 daterte NAOB-sitater, 6 direkte digitale tekststeder og én norsk oversettelse av journalistikk. Korrekt hjemme-homonym dokumentert; tidligere kildeadresse bevart. Skiller varianter, sitattilskrivning, bildetekst, betalingsmur og språklig bruk fra faktapåstand. Ingen originaltrykk kollasjonert. Tidligere V77 og V78 overført uendret fra godkjente grener til ny main etter identitetskontroll av tre filer. 871 registrerte etterkontroller. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V80: 886 etterkontroller

V80: 15 nye kildeetterkontroller i faktisk åpnet digital tekst: 13 sekundærbelegg (inkludert to uttrykkshistoriske dateringsmerknader uten selvstendig originaltekst), ett direkte intervju og én norsk oversettelsesutgave. Svensk karvariant 1665, dansk vognvariant 1682/1688, ugle- og ulveform 1822/1829 holdes fra hverandre. Korrekt nu-homonym dokumentert; originalutgaver ikke kollasjonert. 886 registrerte etterkontroller. V79 overført til ny main etter identitetskontroll av de tre delte filene. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V81: 900 etterkontroller

V81: 14 nye kildeetterkontroller i åpne digitale kilder, hvorav åtte sekundærbelegg, fem direkte digitale tekststeder og én norsk oversettelse. Korrekte homonymer for finne og spille dokumentert; kvantesprang 1935 gjelder fysikk, ikke teknologisk metafor. Tre bibliografiske belegg dokumenterer tittel, ikke bok- eller artikkelinnhold. Tilgi og glem er eksakt mellomoverskrift i norsk utgave 2010. Reisebrev datert 12.07.2024 i artikkelhodet. Feil homonymoppløsning og utilgjengelige tekster ikke godkjent. 900 registrerte etterkontroller. V80 overført til ny main etter identitetskontroll av tre delte filer. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder beholdt ved strukturell likhetskontroll.

## Klisjétidslinjen – V82: 907 etterkontroller

V82: sju nye kontroller i faktisk åpne kildepassasjer (tre direkte digitale tekststeder og fire sekundærbelegg). Riktig bygge-homonym dokumentert; middelalderdateringen er en ordboksmerknad. Bispemøtets protokoll fra 2007 er bare referert i SNL; bekreftelsestendens er faglig kontekst, med oppdateringsdato i 2024. Kinokatalogen dokumenterer norsk tittel og premieredato, ikke filmens innhold. Tungt.no er kun kontrollert i åpen ingress og innledning. Stortingsreferatet ga ikke det etterspurte teksttreffet; utilgjengelige eller tvetydige belegg er ikke oppgradert. 907 registrerte etterkontroller: 360 originalspråklige digitale utgaver, 421 sekundærbelegg, 108 offentlige primærtekster, 12 oversettelser, 3 historiske gjenfortellinger og 3 moderniserte gjengivelser. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder er bevart.

## Klisjétidslinjen – V83: 919 etterkontroller

V83: tolv nye kildeetterkontroller i åpne digitale kilder, ti direkte digitale tekststeder og to sekundærbelegg. Skiller ordboksdatering fra originalbelegg, sitert replikk fra selve hendelsen, norsk kontekst med engelsk uttrykk, leserkommentar fra redaksjonell tekst, grammatiske varianter og transkripsjon fra opptak. Minsak.no, reisebloggen om gepard og tidligere Revisjon og regnskap-adresse var utilgjengelige; ikke oppgradert. Klikk-artikkelen avventer avklaring av eventuell oversettelse. 919 kontroller: 370 originalspråklige digitale utgaver, 423 sekundærbelegg, 108 offentlige primærtekster, 12 oversettelser, 3 historiske gjenfortellinger og 3 moderniserte gjengivelser. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder er bevart ved strukturell kontroll.

## Klisjétidslinjen – V84: 935 etterkontroller

V84: 16 nye kildeetterkontroller (11 sekundærbelegg, tre originalspråklige digitale utgaver og to offentlige primærtekster). Ni daterte NAOB-belegg, med riktige rulle-, skole- og lys-homonymer og presis avgrensning av varianter. Sju PDF-passasjer kontrollert i tilgjengelig digital tekst, ikke fysisk originaltrykk; analysen av Stien og Bråtens intervjusitat er sekundærbelegg. Teknologirådets anbefaling gjelder data, ikke all offentlig næringsdrift. Utydelige eller utilgjengelige treff er ikke godkjent. Totalt 935: 373 originalspråklige digitale utgaver, 434 sekundærbelegg, 110 offentlige primærtekster, 12 oversettelser, tre historiske gjenfortellinger og tre moderniserte gjengivelser. V83 er videreført fra testgodkjent gren etter identitetskontroll av tre filer mot ny main. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder er bevart ved strukturell reverseringskontroll.

## Klisjétidslinjen – V85: 951 etterkontroller

V85: 16 nye kildeetterkontroller i tilgjengelig digital tekst (åtte direkte originalspråklige tekststeder, fire sekundærbelegg og fire offentlige primærtekster). Skiller politisk sitatbruk fra opphav, informantsitat fra forskerens råd, bokomtale fra bokinnhold, negert KI-variant fra påstand og rapportmål fra måloppnåelse. PDF-tekst kontrollert, ikke ny sidebildekontroll. To tidligere registeravvik (1894 gryte og 1847 Kjerulf) er fortsatt ikke godkjent; øvrige usikre eller utilgjengelige treff avventer. 951 kontroller: 381 originalspråklige digitale utgaver, 438 sekundærbelegg, 114 offentlige primærtekster, 12 oversettelser, tre historiske gjenfortellinger og tre moderniserte gjengivelser. V84 integrert gjennom PR #618 etter 3/3 CI. Alle 1000 historiske punkter, 187 vandringer, 20 familier og eksisterende kilder bevart ved strukturell reverseringskontroll.

## Klisjétidslinjen – V86: 972 etterkontroller

V86: 21 nye kildeetterkontroller (13 originalspråklige digitale tekststeder, sju sekundærbelegg og én offentlig primærtekst). Riktige tro- og rute-homonymer gir to tidligere uavklarte NAOB-belegg. Åpen overskrift/ingress er skilt fra fulltekst, intervjuuttalelse fra faktapåstand, mediekritisk gjengivelse fra originalartikkel og kommersiell produktomtale fra dokumentert effekt. Uavklarte språkversjoner, utilgjengelige kilder og tidligere registeravvik står uten godkjent belegg. 972 kontroller: 394 originalspråklige digitale utgaver, 445 sekundærbelegg, 115 offentlige primærtekster, 12 oversettelser, tre historiske gjenfortellinger og tre moderniserte gjengivelser. V85 integrert via PR #620 etter 3/3 CI. Alle 1000 punkter, 187 vandringer, 20 familier og eksisterende kilder bevart ved strukturell reverseringskontroll.


## Klisjétidslinjen – V87: 981 etterkontroller

Ni nye tekstetterkontroller: fire originalspråklige digitale tekststeder (tre visuelt kontrollerte tidsskriftsider), fire sekundærbelegg og én offentlig primærtekst. Den latinske fugleparallellen er datert til 1200-tallet i faglitteraturen; sorteringsåret 1250 er ikke eksakt. Stortingsreferatet for time-536 viser en beslektet formulering, ikke identisk visningsform. Oppdateringsåret 2024 hos Utforsk Sinnet er skilt fra publisering 2018, og originalspråk ikke bekreftet. Digi-artikkelen har ny fungerende adresse; opprinnelig kildehistorikk beholdt. Indekserte pressepassasjer uten tilgjengelig direkte tekst, registeravvik og uklare dateringer er fortsatt uavklart. 981 etterkontroller: 398 originalspråklige digitale utgaver, 449 sekundærbelegg, 116 offentlige primærtekster, 12 oversettelser, tre historiske gjenfortellinger og tre moderniserte gjengivelser. V86 integrert via PR #621 etter 3/3 CI. Alle 1000 punkter, 187 vandringer, 20 familier og tidligere kilder bevart ved strukturell reverseringskontroll.


## Klisjétidslinjen – V88: 1000 vurderte registerpunkter, 984 tekstetterkontroller

Tre nye tekstetterkontroller: to direkte digitale originaltekster (Dagbladet 1998 og Bedre Skole 2018) og ett sekundært lenketittelbelegg (Dagbladet 2025). Alle 16 gjenstående punkter har fått separat, maskinlesbar `review_disposition`, som **ikke** teller som godkjent tekstetterkontroll. Status: ni indekserte tekststeder, to feilaktige kildehenvisninger, ett duplikat, to utilgjengelige kilder, én uavklart datering og ett alternativt bibliografisk treff. Historiske oppføringer, opprinnelige kilder og tidligere kontroller beholdes uten omskriving. Ingen originaltrykk kollasjonert. V87 integrert via PR #623 etter 3/3 CI. 984 tekstetterkontroller: 400 originalspråklige digitale utgaver, 450 sekundærbelegg, 116 offentlige primærtekster, 12 oversettelser, tre historiske gjenfortellinger og tre moderniserte gjengivelser. 1000 av 1000 har registrert kontrollutfall, men bare 984 er registrert som tekstetterkontroll. Kildeavvik må ikke behandles som bekreftede forekomster.

| Punkt | Status | Kontrollmerknad |
|---|---|---|
| time-672 | duplikat | Kjerulf-sitatet s. 131 har intervallet 1831–1847 og er allerede kontrollert under time-209. Søkeindeksen bekrefter samme sitat; 1847 er ikke et uavhengig tekstår. |
| time-024 | kildeavvik | NAOBs betydning 4 siterer Hørbye 1894, s. 70, om hinkeleken paradis. Dette er ikke ordtaket om små gryter. Året beholdes som historisk registerpost, ikke bekreftet belegg. |
| time-273 | kildeavvik | NAOBs Wiese-sitat 1990, s. 27, gjelder en malers teknikk, ikke ordtaket. Det foreliggende belegget avvises; det avviser ikke muligheten for et annet 1990-belegg. |
| time-839 | indeksert tekst | Mama Afrika Travel, 11.04.2014: «instinktet tar over» i gjengitt uttalelse. Søkeindeks viser datert tekstpassasje, men direkte tilgang til kilden mislyktes. |
| time-182 | indeksert tekst | Søkeindeksen gjengir Kreutzers eksakte formulering «alt som kan digitaliseres, vil bli digitalisert». Tidsskriftets åpne forfatterarkiv bekrefter Alf Asklund og 04.11.2016. Artikkelen lot seg ikke åpne direkte. |
| time-938 | indeksert tekst | Søkeindeksen gjengir «å lytte til grasrota» i Lars Kolbeinstveits debattinnlegg. Direkte sidevisning mangler den aktuelle passasjen, så fulltekstkontroll er ikke godkjent. |
| time-837 | alternativt belegg | NDLA-kilden lot seg ikke åpne. Bibliografisk treff på Eia og Ihles e-bokutgave 2020 med eksakt tittel er et mulig alternativt bruksbelegg, men dokumenterer ikke NDLA-oppgaven. |
| time-894 | utilgjengelig | NDLA-kilden lot seg ikke åpne; søk ga ingen identifiserbar passasje. Omvendt formulering og oppdateringsdato forblir uavklart. |
| time-982 | indeksert tekst | Søkeindeks viser den daterte brukerkommentaren 08.03.2020 «Vi må redde planeten!» (og frase i oppropstekst). Direkte kilde utilgjengelig; brukerkommentar er ikke offentlig myndighetsstandpunkt. |
| time-537 | indeksert tekst | Søkeindeksen viser undertittelen «Markedet ordner opp for Investinor», datert 12.02.2021; direkte artikkel utilgjengelig. |
| time-189 | uavklart datering | Åpen annonse fra Schibsted Partnerstudio viser eksakt overskrift «Fremtiden er her». Teksten omtaler nylig utgitt Fjord Trends 2022 og søkeindeksen støtter omtrentlig 2022-datering, men publiseringsdato fremgår ikke av siden. |
| time-491 | utilgjengelig | Dagbladet-adressen kunne ikke åpnes; søk ga ingen pålitelig passasje fra den registrerte artikkelen. |
| time-858 | indeksert tekst | Søkeindeks viser overskrift «gått tom for krutt» og bøyd form i gjengitt sitat, 07.06.2022. Direkte artikkel utilgjengelig; markedsprognosen er ikke kontrollert. |
| time-471 | indeksert tekst | Søkeindeksen viser eksakt ordtak i Den norske kirkes konferanseomtale, publisert 28.02.2023. Direkte adresse videresender til 404. |
| time-403 | indeksert tekst | Nyhetsindeksen viser datert BT-artikkel 10.09.2025 og gjengitt politiuttalelse «det er bare et spørsmål om tid». Direkte artikkel utilgjengelig; originaluttalelse ikke kontrollert. |
| time-538 | indeksert tekst | Søkeindeksen viser Netthandel.no-overskrift med «vekst for enhver pris», 30.09.2026. Direkte artikkel utilgjengelig; mediekatalogens aktive side mangler treff. |


## Klisjétidslinjen – V89: synlig kontrollstatus

V88 og V89 samles i PR #624. Tidslinjen viser en samlet, databeregnet status: 984 tekstetterkontroller og 16 særskilte merknader, ikke 1000 godkjente tekstbelegg. Kontrollstatusfilter kan kombineres med epoke, temafamilie, kildegrunnlag og søk. Hvert avvik har egen tydelig merket kontrollmerknad med kildehenvisning, og samme informasjon vises i betydningsvandringene. Søk inkluderer kontrollmerknad og tekststed. Ingen historiske data endret i V89. Artikkelkontrollen i V88 rapporterte en separat forskningsartikkel uten kvalitetskontroll og to ulike bilder; ingen publiseringsport er endret.


## Klisjétidslinjen – V90: uavhengige alternative belegg

Fem av de 16 særskilte kontrollmerknadene har nå et kontrollert, separat belegg fra samme år: Rushprint 2014 (gjengitt intervju), Standpunkt 2/2018 s. 23 (negert formulering), ARK 2020 (utgave/tittel, ikke bokinnhold), Aftenposten 16.09.2022 (åpen ingress om en annen hendelse), Finansavisen 19.06.2026 (negert overskrift). Disse ligger i review_disposition.alternative_review og gjør ikke den opprinnelige kilden godkjent. Kontrollfilter, fritekstsøk og kildevisning inkluderer alternative belegg. 984 tekstetterkontroller, 16 særskilte merknader, derav fem med separat alternativ; 1000 punkter, 187 vandringer og 20 familier uendret. Ingen fysisk originalkollasjon eller opptakskontroll.


## Klisjétidslinjen – V91: fem nye alternative tekststeder

Kontroll 28.12.2026: Rana Næringsforening 2016 (datert leder), Hella Gutmann 2022 (norsk produktbrosjyre med utgavekode, ukjent oversettelsesstatus), Gruppetto Sykkelsport 43/2022 (metaforisk sportsbruk), SEGL 2023 (norsk oversettelse fra engelsk bok 2020), Stortinget 13.10.2025 (offentlig referat). Alle er separat kontrollert på åpen side eller digital utgave; originalkildenes kontrollmerknader er uendret. Finansavisens åpne temaliste bekrefter i tillegg 07.06.2022 og overskriften for time-858, men artikkelen i seg selv er utilgjengelig. Et bibliografisk treff på Øvelse gjør mester ble forkastet som 1990-belegg fordi Skeivt arkivs katalog viser Løvetann nr. 1/1991. De øvrige seks punktene uten alternativ er time-672, time-024, time-273, time-894, time-982 og time-537; ingen sikker datert erstatning registrert. 984 tekstetterkontroller, 16 særskilte merknader hvorav 10 med alternativ, 1000 punkter, 187 vandringer og 20 familier. V90 besto regresjons- og nettlesertesten, men ikke artikkelkontrollen. Ingen publiseringsport endret.


## Klisjétidslinjen – V92: avsluttende støttebelegg

Seks resterende kontrollmerknader har fått separat kontekstbelegg fra andre år: Steffens 1841 (sekundærkilde, dansk oversettelse), Grundtvig 1845 (dansk førstetrykk i digital utgave), Løvetann 1991 (bibliografisk tittel), Tidsskrift for Den norske legeforening 2011 (tematisk formulering), Smartgrid 2023 (lysbilde), Ruralis 2020 (rapport). Ingen av dem bekrefter opprinnelig dato. Feltet context_review vises og filtreres separat, med tydelig årstall og begrensning. Alle 16 merknader har nå egne supplerende belegg, men bare ti fra samme år. 984 tekstetterkontroller, 16 merknader, 1000 historiske punkter, 187 vandringer og 20 familier uendret. Videre originalkollasjon og kildeavvik gjenstår; ikke oppgradert for å nå et måltall.
