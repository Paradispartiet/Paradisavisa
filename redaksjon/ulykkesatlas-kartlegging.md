# Ulykkesatlas under Oslo U

Gjeldende status: 26 hendelser etter runde 2026-12-31-c. Tidligere runder nedenfor beholdes som historikk.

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
