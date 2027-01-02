# Ulykkesatlas under Oslo U

Gjeldende status: 72 hendelser etter runde 2027-01-02-a. Tidligere runder nedenfor beholdes som historikk.

Kartleggingsrunde 2026-12-31-a. 11 nye hendelser; 14 totalt. Tidsrom i utvalget: 1858–2024. Publisert register: data/ulykkesatlas.json.

## Avgrensning og metode

Dagens Oslo kommune er den geografiske rammen. Historiske navn beholdes. Ingen Retriever-tilgang er brukt. Kildene er åpne nettsider; ingen fullstendige aviskopier er lagret.

Målrettede søk og lesing av rapportenes nettsammendrag gir et første kildeutvalg. Dette er ikke en uttømmende gjennomgang, en telling av alle ulykker eller en representativ utvalgsundersøkelse. Rapportvedlegg er ikke gjennomlest i denne runden. Småulykker, arbeidsulykker og fall er særlig dårlig dekket. Ingen nye risikorater er beregnet.

## Nye hendelser og dokumentasjon

| Hendelse | Dato | Dokumentasjon |
| --- | --- | --- |
| Bybrannen i Christiania | 1858-04-14 | [Oslo byleksikon: Branner](https://oslobyleksikon.no/side/Branner) |
| Apoteket Hjorten | 1859-08-06 | Samme oversikt |
| Hegdehaugsveien 32 | 1938-11-06 | [Oslo Museum: Bogstadveien, stopp 4](https://www.oslomuseum.no/byvandringer/pa-egen-hand/bogstadveien/) |
| Hotell Hospitset | 1947-10-30 | Oslo byleksikon: Branner |
| Trikkebrannen i Strømsveien | 1958-08-02 | Oslo byleksikon: Branner; [SNL: jernbaneulykke](https://snl.no/jernbaneulykke) |
| Bussutforkjøring ved Rommen | 2013-12-15 | [SHK Vei 2014/05](https://havarikommisjonen.no/Vei/Avgitte-rapporter/2014-05) |
| Bussulykke ved Rosenhoffgata | 2013-12-15 | [SHK Vei 2014/04](https://havarikommisjonen.no/Vei/Avgitte-rapporter/2014-04) |
| Buss og trikk i Munkedamsveien | 2014-11-11 | [SHK Vei 2015/04](https://havarikommisjonen.no/Vei/Avgitte-rapporter/2015-04) |
| Lastebil ved Fiskevollbukta | 2015-06-12 | [SHK Vei 2016/02](https://havarikommisjonen.no/Vei/Avgitte-rapporter/2016-02) |
| Grottefesten | 2020-08-30 | [NTB/Dagsavisen, åpent referat](https://www.dagsavisen.no/nyheter/24-til-sykehus-etter-grottefest-i-oslo/8738446) |
| Sognsvann | 2024-08-01 | [VG, åpen melding](https://www.vg.no/nyheter/i/W0vx9d/drukningsulykke-paa-sognsvann-en-person-faar-livreddende-foerstehjelp) |

## Avvik som må følge videre arbeid

- Trikkebrannen 1958: Byleksikonet oppgir fem døde, med én senere dødsfølge; SNL oppgir fire. Dødstallet er `null` i JSON (ukjent), med de to kildeutsagnene bevart separat. Ingen samlet dødstallssum publiseres.
- Grottefesten: NTBs overskrift sier 24, men den oppdaterte brødteksten sier 25 sykehuspasienter kl. 10.30. 25 lagres som behandlingsantall. Dette skal ikke likestilles med samlet antall skadde.
- Rommen: rapportens tittel og faktadel sier 2013. En sikkerhetstilråding har 2014. Registeret bruker 2013 og dokumenterer avviket.
- To bussulykker 15.12.2013 er separate hendelser på ulike steder. De skal ikke slås sammen ut fra dato alene.
- Grottefesten finnes også i krimatlaset. Den skal ikke telles to ganger i en senere felles hendelsesstatistikk. Koblingen går foreløpig til atlasets side; felles identitet må avstemmes før sammenslåing.
- Eldre branner har ikke nødvendigvis dokumentert utløsende årsak i denne kartleggingen. Utilsiktet hendelse er ikke fastslått bare fordi brannen står i ulykkesatlaset.
- Kartposisjonene er redaksjonelle områdemarkører. De er ikke geokodet eller oppmålt til nøyaktig åsted.

## Videre kartlegging

1. Gjennomgå SHKs Oslo-rapporter systematisk per sektor og hendelsesår, med en logg over gjennomgåtte og gjenstående rapporter.
2. Utvid arbeidsulykker, fall og drukning. Registrer både dødelige og ikke-dødelige hendelser der kildene gir grunnlag.
3. Bruk åpne historiske aviser i Nasjonalbiblioteket til å kontrollere tidlige hendelser og kildeavvik.
4. Hent egne aggregerte statistikkserier fra offentlige kilder. Registrer definisjoner, mørketall, geografisk dekning, periode og eksponering før risikosammenligning.

## Vedlikehold

Oppdater registeret først. Kjør deretter node scripts/build-ulykkesatlas.mjs for å oppdatere den lesbare HTML-versjonen uten JavaScript. Interaktiv visning og statisk visning bruker samme skadetallsformatering fra ulykkesatlas-core.mjs. Oslo U-introduksjonen oppdateres når omfanget endres.


## Kartleggingsrunde 2026-12-31-b

7 nye hendelser, 21 totalt. Registerets utvalg går nå fra 1858 til 2026. Fall og arbeid har fått egne oppføringer. Hendelser med flere kategorier beholder én identitet. Nye opplysninger i denne runden bygger på daterte, åpne nyhetsmeldinger og en videreformidlet politilogg; det er ikke gjort en fullstendig gjennomgang av offentlige registre.

| Hendelse | Dato | Kilde |
| --- | --- | --- |
| Feiebil veltet under arbeid i Lilleakerveien | 2020-05-06 | [NTB / Dagsavisen · Arbeidsulykke i Lilleakerveien 06.05.2020](https://www.dagsavisen.no/nyheter/mann-omkom-i-arbeidsulykke-i-oslo/4595396) |
| Mann reddet etter å ha vært under vann i Sognsvann | 2021-07-04 | [VårtOslo · Redning i Sognsvann 04.07.2021](https://www.vartoslo.no/bydel-nordre-aker-eirik-sandnes-oslo-politidistrikt/mann-i-slutten-av-20-arene-reddet-fra-a-drukne-i-sognsvann/312093) |
| To personer falt fra stillas ved Bestum skole | 2024-08-17 | [VårtOslo · Arbeidsulykke på Bestum skole 17.08.2024](https://www.vartoslo.no/bydel-ullern/arbeidsulykke-pa-bestum-skole-falt-fire-meter-ned-fra-stilas/601442) |
| Klemulykke under lastebil på Furuset | 2024-12-03 | [Politipuls · Politiets meldinger fra Furuset 03.12.2024](https://politipuls.no/hendelse/24dlml/) |
| Dødsulykke under gulvarbeid på balkong | 2026-05-07 | [Aftenposten · Fallulykke på St. Hanshaugen 07.05.2026](https://www.aftenposten.no/oslo/i/m05BPL/person-doed-etter-fallulykke-i-oslo) |
| Dødsfall etter fall fra vindu på Bislett | 2026-06-06 | [Aftenposten · Fallulykke på Bislett 06.06.2026](https://www.aftenposten.no/norge/i/wrKOr4/mann-i-20-aarene-doed-etter-fall-fra-fjerde-etasje-i-oslo) |
| Drukningshendelse i Sognsvann med senere bekreftet dødsfall | 2026-06-27 | [VG · Hendelsen i Sognsvann 27.06.2026](https://www.vg.no/nyheter/i/JOvwGR/mulig-drukningsulykke-paa-sognsvann-redningshelikopter-paa-vei) · [NTB / VG · Dødsfall bekreftet 02.07.2026](https://www.vg.no/nyheter/i/n1mz7L/mannen-fra-sognsvann-er-doed) |

- Sognsvann 2021: livstegn er dokumentert i meldingen. Endelig medisinsk utfall og samlet skadetall er ukjent. Ingen nullverdi for dødsfall er utledet fra manglende senere omtale.
- Sognsvann 2026: hendelse 27. juni og publisert bekreftelse på dødsfall 2. juli er samlet i én oppføring med datert oppfølging. Bekreftelsesdatoen brukes ikke som dødsdato. Den tidlige kritiske skaden telles ikke som en ekstra person ved siden av den omkomne.
- Bestum: de to skadde og de to sykehuspasientene er samme personer. Mulige indre skader i den tidlige meldingen brukes ikke som bekreftet alvorlig skadegrad.
- Furuset: Politipuls gjengir politiets operative meldinger. Direktekilden lot seg ikke åpne ved kontroll. Dette kildetrinnet er synlig i hendelsen. «Avsluttet» i loggen brukes ikke som konklusjon om medisinsk utfall eller etterforskning.
- Balkongulykken: mulig konstruksjonssvikt er en hypotese. Ingen fastslått ulykkesårsak eller rettslig ansvar er registrert.
- Bislett: bare offentlig ingress og innledning er brukt. Det er ikke hentet tekst bak betalingsmur. Fallhendelsen er datert 6. juni; dødsfallet fremgår av oppdateringen 7. juni, uten sikkert dødstidspunkt i registeret.
- Avventet kandidat: sjaktulykke ved Construction City i august 2024. Heismontørenes nettartikkel retter både sjakttype og fallhøyde, men bruker ulike ukedager. Et separat magasintreff peker på 14. august; magasinkilden lot seg ikke åpne. Kandidaten er ikke publisert som ferdig hendelse.
- Dødsulykken på Snarøya i Bærum ble holdt utenfor Oslo-registeret. Oslo politidistrikt er ikke det samme som Oslo kommune.

Neste arbeid: flere hverdagsulykker og historiske arbeidsulykker; avklare kandidatene; gjennomgå åpne Oslo-rapporter systematisk; bygge separate statistikkserier med dokumentert dekning før risikoberegning.


## Kartleggingsrunde 2026-12-31-c

Fem nye banehendelser; 26 hendelser totalt. Tolv SHK-rapporter er nå knyttet til registeret i data/ulykkesatlas-kilder.json. Oversikten er avgrenset til rapporter som allerede er knyttet til registrerte hendelser, ikke en fullstendig inventarliste over SHKs Oslo-materiale.

| Hendelse | Dato | Kilde |
| --- | --- | --- |
| Eksplosjon i lokomotiv i Oslotunnelen | 2002-08-09 | [Statens havarikommisjon · Bane 2004/05](https://havarikommisjonen.no/Bane/Bane/Avgitte-rapporter/2004-05) |
| Avstigningsulykke på Skullerud T-banestasjon | 2003-06-09 | [Statens havarikommisjon · Bane 2004/04](https://havarikommisjonen.no/Bane/Bane/Avgitte-rapporter/2004-04) · [SHK · Bane 2004/04, PDF side 1–2](https://havarikommisjonen.no/skullerud_090603-pdf?attach=1&pid=Native-ContentFile-File) |
| Løpsk trikk og sviktende nødåpning | 2004-07-08 | [Statens havarikommisjon · Bane 2004/15](https://havarikommisjonen.no/Bane/Bane/Avgitte-rapporter/2004-15) · [SHK · Bane 2004/15, PDF side 1–2](https://havarikommisjonen.no/trikk_trondheimsvn-pdf?attach=1&pid=Native-ContentFile-File) |
| Brann i flytog på Nationaltheatret | 2009-06-07 | [Statens havarikommisjon · Bane 2010/02](https://havarikommisjonen.no/Bane/Bane/Avgitte-rapporter/2010-02) |
| Lokomotivbrann i Brynsbakken | 2018-05-29 | [Statens havarikommisjon · Bane 2019/03](https://havarikommisjonen.no/Bane/Bane/Avgitte-rapporter/2019-03) |

Gjennomgangsnivået er registrert per rapport. For Skullerud og trikken i Trondheimsveien er også PDF-faktadel og hendelsesforløp lest. For de tre andre nye rapportene bygger registreringen på nettsider, sammendrag og tilrådinger. Kildeoversikten oppgraderer ikke eldre rapporter til fullstendig gjennomgått.

- Trikk 2004: PDF-rapporten beskriver en alvorlig hendelse uten personskade ved Rosenhoffgata. Nettsidens faktatabell sier Hausmannsgate. Kartpunktet følger PDF-en; begge kildeutsagn er bevart. Hendelsen skal ikke regnes som en personskadeulykke.
- Nationaltheatret: eksplosjonen i et godstoglokomotiv i 2002 og flytogbrannen i 2009 er forskjellige hendelser, selv om de får samme omtrentlige områdemarkør.
- Flytogbrannen 2009: null personskader er eksplisitt oppgitt i nettsammendraget. Her er null en dokumentert verdi, ikke en antagelse ved manglende data.
- Skullerud 2003: minst én reisende er dokumentert skadd, mens skade på andre involverte ikke er fastslått. Samlet skadetall beholdes som ukjent.
- Brynsbakken 2018: tittel, sammendrag og faktadel oppgir 29. mai. En tilrådingstekst oppgir 21. mai. Registeret bruker 29. mai og beholder avviket.
- Temarapporter over flere års hendelser blir ikke lagt inn som én oppdiktet ulykkeshendelse med startdatoen for perioden.
- Søk på «Oslo» kan gi hendelser utenfor kommunen, for eksempel fartøyet Oslo Wave 3 i Finland. Slike treff inngår ikke i Oslo-atlaset.

Videre: kartlegg resten av rapportarkivet etter geografisk relevans; skill hver faktiske hendelse fra temarapporter og rapportpubliseringer; kontroller skadeopplysninger i vedlegg der nettsiden ikke er tilstrekkelig.


## Kartleggingsrunde 2026-12-31-d

Ni eldre hendelser lagt til; 35 hendelser totalt. Alle nye oppføringer er fra før 2000. Skred har fått fire oppføringer, slik at Naturhendelser nå er påbegynt. De to Lodalen-skredene er separate hendelser i 1925 og 1927, ikke én hendelse med to kilder.

| Hendelse | Dato | Dokumentasjon |
| --- | --- | --- |
| Bygårdsbrann ved Ruseløkkveien | 1888-01-09 | [Oslo byleksikon · Branner](https://oslobyleksikon.no/side/Branner) |
| Brann i Kongens gate 20 | 1903-09-15 | [Oslo byleksikon · Branner](https://oslobyleksikon.no/side/Branner) |
| Boligbrann i Eilert Sundts gate | 1922-06-16 | [Oslo byleksikon · Branner](https://oslobyleksikon.no/side/Branner) |
| Leirskred i Lodalen i 1925 | 1925-01-29 | [Oslo byleksikon · Kvikkleireskred](https://oslobyleksikon.no/side/Kvikkleireskred) |
| Leirskred i Lodalen i 1927 | 1927-04-28 | [Oslo byleksikon · Kvikkleireskred](https://oslobyleksikon.no/side/Kvikkleireskred) |
| Bekkelagsskredet rammet vei og jernbane | 1953-10-07 | [Oslo byleksikon · Bekkelagsskredet](https://oslobyleksikon.no/side/Bekkelagsskredet) · [Store norske leksikon · Bekkelagsraset](https://snl.no/Bekkelagsraset) |
| Leirskred ved Ulvenveien og Hovinbekken | 1957-06-04 | [Oslo byleksikon · Kvikkleireskred](https://oslobyleksikon.no/side/Kvikkleireskred) |
| Togulykken ved Nordstrand stasjon | 1993-10-03 | [Store norske leksikon · Jernbaneulykke](https://snl.no/jernbaneulykke) |
| Tog kjørte inn i stillestående tog på Skøyen | 1999-01-27 | [VG · Togkollisjon på Skøyen 27.01.1999](https://www.vg.no/nyheter/i/wEPMzn/togkollisjon-paa-skoeyen-i-oslo) |

Kildenivå: historiske oppslagsverk og én åpen avisnotis. Opprinnelige brannrapporter, geotekniske undersøkelser og jernbanegranskninger er ikke gjennomlest i denne runden. Den særskilte SHK-oversikten har fortsatt tolv rapporter; oppslagsverk blir ikke telt som granskningsrapporter.

- Bekkelagsskredet: kildene oppgir fem døde totalt, fordelt på fire i bussen og en togpassasjer som døde av hjertestans. Fordelingen følger hendelsen og er ikke fem direkte skredskadde. Ingen ny medisinsk årsaksvurdering er foretatt.
- Naturhendelser brukes her som en kategori for skred, også der fylling eller utgraving kan ha medvirket. Den innebærer ikke at hendelsen hadde en naturlig utløsning. Historisk registrering er ikke en vurdering av dagens fare ved kartpunktet.
- Lodalen 1927: løpende tekst peker på elveerosjon, mens tabellen oppgir usikker årsak. Årsaken er derfor ikke fastslått i registeret.
- Skøyen 1999: meldingen omtaler samme dags hendelse og ble opprinnelig publisert 27. januar 1999. Oppdateringsdato 25. februar 2003 brukes ikke som ulykkesdato. To lettere skadde er registrert; manglende senere utfallskontroll brukes ikke til å sette dødstallet til null.
- De nye historiske brannene har dokumentert hendelsesdato og skadeopplysninger, men utløsende årsak er ikke innarbeidet.
- Kandidat til videre geografisk kontroll: togkollisjonen omtalt som Lysakerulykken 16. april 1990. Kildene sier mellom Skøyen og Lysaker, og registreringen avventer tydeligere stedfesting innenfor kommuneavgrensningen.

Arbeidsmåte: innhold og kildehenvisninger samlet først; register-, dublett- og visningskontroller kjøres etter at kartleggingsrunden er lagt inn. Ingen nye risikorater beregnes fra dette historiske utvalget.


## Kartleggingsrunde 2027-01-01-a

Åtte nye hendelser; 43 totalt. Kartets hendelsesår går fortsatt fra 1858 til 2026. Dagens kontrolldato er 1. januar 2027, og historiske datoer i kildene beholdes.

| Hendelse | Hendelsesdato | Dokumentasjon |
| --- | --- | --- |
| Mann omkom etter fall over bord ved Hovedøya | 1999-08-02 | [VG · Drukning ved Hovedøya, publisert 03.08.1999](https://www.vg.no/nyheter/i/p6ABbV/druknet-i-oslofjorden) |
| To gikk gjennom isen på Nøklevann – én omkom | 2006-12-28 | [NTB / Bergens Tidende · Isulykke på Nøklevann 28.12.2006](https://www.bt.no/innenriks/i/lKRVA/to-gjennom-isen-en-omkom) |
| Ferge kolliderte med kaia på Hovedøya | 2019-06-29 | [Aftenposten / NTB · Fergekollisjon på Hovedøya 29.06.2019](https://www.aftenposten.no/oslo/i/BRzqal/aatte-skadet-etter-at-ferge-kolliderte-med-fergekaia-paa-hovedoeya) · [NTB / Aftenposten · Oppfølging 30.06.2019](https://www.aftenposten.no/norge/i/0ng0Vo/ferjeulykken-paa-hovedoeya-pasient-utskrevet) |
| Person hentet fra vannet og fløyet til sykehus ved Hovedøya | 2024-07-20 | [VårtOslo · Hovedøya 20.07.2024](https://www.vartoslo.no/drukning-hovedoya-oslo-politidistrikt/person-floyet-til-sykehus-etter-drukningsulykke-pa-hovedoya/593608) |
| Bil gikk gjennom isen i Middelalderparken | 2025-01-09 | [VG · Isgjennombrudd i Middelalderparken 09.01.2025](https://www.vg.no/nyheter/i/RzqdGO/kjoerte-ut-i-vannet-reddet-fra-lasteplanet) |
| Turgåer reddet med line etter isgjennombrudd på Nøklevann | 2025-12-31 | [Politiloggen · Nøklevann 31.12.2025](https://www.politiet.no/politiloggen/hendelse/25jh83/oslo-politidistrikt-redning-oslo-noklevann) |
| Person gikk gjennom isen utenfor Operaen | 2026-01-01 | [VårtOslo · Isgjennombrudd ved Operaen 01.01.2026](https://www.vartoslo.no/is-operaen-oslo/person-gikk-gjennom-isen-ved-operaen/1076101) |
| Mann berget opp av Nøklevann etter isgjennombrudd | 2026-12-27 | [Politiloggen · Nøklevann, hendelse 26j7tm](https://www.politiet.no/politiloggen/hendelse/26j7tm/oslo-politidistrikt-redning-oslo-noklevann) · [VårtOslo · Nøklevann 27.12.2026](https://www.vartoslo.no/bydel-ostensjo-isulykke-karianne-nyhus/mann-gikk-gjennom-isen-pa-noklevann/1381544) |

- Isgjennombrudd med redning registreres som Andre ulykker når kilden ikke dokumenterer drukning. Kategorien Drukning brukes ikke automatisk bare fordi noen havnet i vannet.
- Nøklevann 31.12.2025 og 27.12.2026 har ulike politilogger. De er separate hendelser. Den siste loggens relative dato er avstemt med en datert lokalavismelding med samme klokkeslett og opplysninger.
- Operaen-hendelsen gjelder 01.01.2026, ikke natt til 01.01.2027.
- Drukningen ved Hovedøya er datert 02.08.1999 ut fra opprinnelig publisering tirsdag 03.08.1999 og uttrykkelig omtale av mandag kveld. Oppdateringsdato i 2003 brukes ikke som ulykkesdato.
- Fergekollisjonen 2019 og oppfølgingen neste dag er samlet i én oppføring. Åtte skadde inkluderer én alvorlig skadd; den innlagte pasienten er ikke en ekstra person. Utskrivning betyr ikke dokumentert full restitusjon.
- Hovedøya 2024: egen hjerterytme og sykehustransport er dokumentert i den tidlige meldingen. Senere medisinsk utfall er ikke kontrollert.
- Nøklevann 2006: to involverte, hvorav én døde og den andre ble oppgitt uskadd. To involverte registreres ikke som to skadde.
- Middelalderparken 2025: redning og «i god behold» er dokumentert, men drukning eller et endelig skadetall fastslås ikke.

### Første samlede statistikkopplysning

Redningsselskapets egen [presseinvitasjon publisert 05.12.2024](https://kommunikasjon.ntb.no/pressemelding/18349560/6-personer-har-druknet-i-oslo-hittil-i-ar?lang=no&publisherId=89422) oppgir 11 drukningsdødsfall i Oslo i 2019–2023. Opplysningen er registrert i statistics, separat fra hendelsene, med periode, geografi, måleenhet, kilde og ukjent eksponering. Den er verken kartets dødstallssum eller en risikorate. Ingen tall for «hittil i år» fra 2024 er tatt inn som årsresultat eller som tall for 2027.

Kildegrunnlaget er åpne politimeldinger og avisartikler. SHK-rapportoversikten har fortsatt tolv rapporter. De nye nyhetskildene er ikke telt som granskningsrapporter. Registeret har ingen automatisk innsamling aktivert.

Videre arbeid: flere sammenlignbare totaltall med dokumenterte definisjoner; faktiske eksponeringsdata før aktivitetsrisiko; fortsatt kartlegging av hverdagsulykker og kontroll av ukjente senere utfall.


## Kartleggingsrunde 2027-01-01-b

Tre nye hendelser; 46 totalt. SHK-oversikten har 15 tilknyttede rapporter. Registrerte statistikkgrunnlag: to, hvorav det nye har elleve årsobservasjoner for veitrafikkdrepte i Oslo fylke.

| Hendelse | Hendelsesdato | Dokumentasjon |
| --- | --- | --- |
| Trikk sporet av ved Parkveien og Welhavens gate | 2021-01-22 | [Statens havarikommisjon · Bane 2022/01](https://havarikommisjonen.no/Bane/Bane/Avgitte-rapporter/2022-01) |
| Skinnegående tilhenger rullet ukontrollert på Ekebergbanen | 2024-02-12 | [Statens havarikommisjon · Bane 2025/01](https://havarikommisjonen.no/Bane/Bane/Avgitte-rapporter/2025-01) |
| Trikk sporet av og kjørte inn i butikk i Storgata | 2024-10-29 | [Statens havarikommisjon · Bane 2025/02](https://havarikommisjonen.no/Bane/Bane/Avgitte-rapporter/2025-02) |

Lesedybde for de nye rapportene: nettsider, sammendrag og sikkerhetstilrådinger. PDF-vedleggene er ikke gjennomlest i denne runden.

- Parkveien 2021: ingen personskader er uttrykkelig oppgitt. Null er derfor dokumentert, ikke utledet av fravær av omtale.
- Ekebergbanen 2024: en alvorlig hendelse under anleggsarbeid med ukontrollert rulling, stoppet av en gravemaskin. Sammendraget oppgir ikke samlet personskadetall; skadetallet settes ikke til null. Hendelsen finnes under både Trafikk og transport og Arbeid med én identitet.
- Storgata 2024: fire lettere skadde, inkludert føreren; ingen i butikken ble skadet. Rapportpublisering 12.08.2025 er knyttet til hendelsen som oppfølging, ikke opprettet som en ekstra ulykke. SHKs medisinske årsaksbeskrivelse behandles som en beskrivelse av denne granskede hendelsen og ikke som en generell risikoanalyse for sykdom eller førere.

### Historiske fylkestall for veitrafikk

[Statens vegvesens årsoversikt publisert 01.01.2026](https://www.vegvesen.no/nn/om-oss/presse/aktuelt/2026/01/111-omkomne-i-trafikken-i-ar/) har en egen rad for Oslo fylke. De historiske årstallene for 2014–2024 er transkribert som elleve separate observasjoner: 4, 5, 4, 3, 5, 1, 6, 1, 5, 1, 4. De presenteres i tabell, ikke som elleve hendelser og ikke som et udokumentert samlet dødstall. Kilden oppgir særskilt at 2025-kolonnen er foreløpig; denne er utelatt.

Dette er et dokumentert øyeblikksbilde av det kilden publiserte, ikke en påstand om at nyere revisjoner er kontrollert mot SSB. Geografien er Oslo fylke, ikke Oslo politidistrikt. Det er ingen eksponeringsdata i denne innlesningen og ingen beregnet aktivitetsrisiko. Ulik periode og definisjon hindrer direkte rangering mot drukningsopplysningen for 2019–2023.

Innholdet og kildehenvisningene samles før sluttkontroll. Eksisterende oppføringer, statistikk og dokumenterte kildeavvik skal bevares.


### 2027-01-01-c · Fra hendelser til dokumenterte risikomål

46 hendelser, 15 SHK-rapporter og de to lokale statistikkgrunnlagene er bevart. Nytt: én separat nasjonal risikoreferanse med fire trafikantgrupper fra TØI-rapport 2012/2024, figur 3.4 side 8 (PDF-side 20). Tallene gjelder 2022, ikke hele 2021/22: bilfører 0,005; bilpassasjer 0,007; fotgjenger 0,031; sykkel 0,060 drepte eller hardt skadde per million personkilometer. Gange og sykkel gjelder 13+, øvrige alle aldre. Ingen omregning eller ny beregning er foretatt.

Lesedybde: figur og metodeforklaring side 6–8 samt sammendrag. Full rapport er ikke gjennomlest. Nasjonale referanser er lagret separat fra lokale antall og atlasets hendelser. Usikker reisemengde, underrapportering og ulike aldersavgrensninger fremgår på siden. Referansen brukes ikke til å erklære en frykt ubegrunnet.

Oslo kommunes side om persontransport er kontrollert som mulig eksponeringskilde. Reiseandeler er ikke absolutte personkilometer eller turantall. En egen statusoversikt viser hva som mangler før lokale rater for transport og drukning kan beregnes. Oslo og Akershus som undersøkelsesgrunnlag skal ikke forveksles med Oslo fylke som skadegeografi. Ingen lokal rate er publisert.


### 2027-01-01-d · Arbeid, fall og forgiftning

To nye hendelser, 48 totalt. Kullosulykken på St. Hanshaugen 07.09.2008 er dokumentert i åpent avisreferat av en sykehusmelding; fire skadde, fire alvorlig skadde og fire sykehuspasienter er samme gruppe. Senere helseutfall og dødstall er ukjent her. Datoen er utledet fra publisering rett etter midnatt mandag og omtalen av søndag kveld.

Construction City-saken bruker 14.08.2024 som omtaledato, uttrykkelig merket i hendelsen; nøyaktig ulykkestidspunkt er ikke bekreftet. Heismontøren 3/2024 korrigerer heissjakt/åtte meter til ventilasjonssjakt/to meter. Ett skadet menneske omtales; mulig benbrudd gjengis med forbehold, ikke som fastsatt alvorlig skade. Kilden er et fagblad, ikke en ulykkesgranskning.

Grottefesten 2020 er supplert med oppfølgingspunkt 27.05.2024 fra Borgartings årsmelding 2024, side 25. Referatet dokumenterer lagmannsrettsdom og erstatning til to deltakere med hjerneskader. Full dom er ikke lest. Ingen ny ulykke er opprettet for rettsbehandlingen og ingen sykehusantall fra ulike tidspunkter er slått sammen.

15 SHK-rapporter, to lokale statistikkgrunnlag og nasjonal TØI-referanse er bevart. Ingen nye risikorater er beregnet.


### 2027-01-01-e · Historiske branner

Fire nye oppføringer fra Oslo byleksikons brannkronologi: Sørenga 11.06.1873, Balkeby 13.06.1879, Colosseum 15.02.1963 og Markveien 39 den 27.03.1969. Årsakene er ikke fastslått her. Fire døde i Markveien er oppgitt i kilden; øvrige personskadetall er ukjente. Eiendomstap er ikke brukt som personskadetall. Ingen nye risikorater.


### 2027-01-01-f · Seks historiske branner

Sylvan og Vålerenga 1881, Holmenkollen 1914, Steen & Strøm 1929, Chat Noir 1963 og Hesselbergs gate 1971 er registrert fra byleksikonets kronologi. Sistnevnte har seks dokumenterte omkomne. Andre personskadetall er ukjente. Lynnedslag er uttrykkelig oppgitt for hotellet; årsaker for de andre er ikke fastslått her. Kartpunkter er omtrentlige. Ingen risikorater er endret.


### 2027-01-01-g · Utrykningskjøretøy og trikk

VGs daterte melding 11.07.2016 dokumenterer kollisjon i Vogts gate / Christian Michelsens gate. Én betjent omtales som skadet, mens en passasjer også klaget over smerter. Ukjent samlet skadeantall beholdes som null-verdi i JSON (null, ikke tallet 0). Endelig helseutfall og årsaksgranskning er ikke lest. Nye søketreff ved Rommen og Rosenhoff 2013 var allerede registrert og er ikke opprettet igjen. En bussulykke på Steinssletta ble utelatt fordi den skjedde i Hole.


### 2027-01-01-h · Tre banehendelser

Oslo S 27.02.2012, Aker stasjon 10.03.2015 og Nyland–Alnabru 05.10.2015 er dokumentert fra SHKs nettsider (Bane 2013/03, 2016/03 og 2016/05). Aker har uttrykkelig ingen personskader; øvrige personskadetall er ikke fastsatt. Signalhendelsen ved Oslo S omtales ikke som kollisjon. To alvorlige hendelser og én ulykke er registrert med hver sin identitet. Lesedybden er nettsider og tilrådinger, ikke fulle PDF-er. Kildeoversikten har nå 18 rapporter. Ingen endring i statistikk eller risikorater.


### 2027-01-02-a · Samlet gjennomgang av ti banehendelser

Ti nye hendelser fra 2010–2017. Samtlige nye rapportnettsider og tilgjengelige tilrådinger er lest; PDF-er er ikke gjennomlest. Rapportoversikten er utvidet fra 18 til 28.

- 2013-07-05 · Dødsulykke mellom plattform og tog på Høyenhall · Bane 2014/04
- 2013-01-09 · Skift kolliderte med lokomotiv på Alnabru · Bane 2014/01
- 2014-02-09 · Fotgjenger omkom ved Steinerud planovergang · Bane 2015/02
- 2012-05-31 · Arbeidstog kjørte opp sporveksel på Godlia · Bane 2013/04
- 2017-02-02 · Dødsulykke mellom plattform og tog på Holstein · Bane 2018/01
- 2016-10-10 · Fall ved avstigning og strømskade på Romsås · Bane 2017/06
- 2013-05-17 · To trikker kolliderte på Sørli · Bane 2014/02
- 2012-09-14 · Skiftemaskin traff containervogner på Alnabru · Bane 2013/06
- 2010-12-01 · T-banetog sporet av ved Tøyen · Bane 2011/10
- 2010-09-19 · Ubemannet pakkmaskin rullet på Slemdal · Bane 2011/07

Sørli: 18 med skader og/eller smerter holdes som egen tekstopplysning, og tre legevaktbesøk omklassifiseres ikke til sykehuspasienter. Romsås: to skadde, men bare rullestolbrukerens skadegrad er angitt som lett. Godlia og Tøyen har uttrykkelig bare materielle skader. Høyenhall og Holstein kan begge filtreres under Fall uten dobbeltregistrering. Kildeutvalget gir ingen representativ hendelsesfrekvens.

Rapportlisten side 4 er gjennomgått for geografiske kandidater, men er ikke et komplett Oslo-uttrekk av hele arkivet. Temarapporter er ikke blitt enkelthendelser. Drammen og Finneid er utelatt som utenfor Oslo. Klassifisering og datogrunnlag gjøres synlige i både statisk og interaktiv visning.
