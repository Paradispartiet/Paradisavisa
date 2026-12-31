# Ulykkesatlas under Oslo U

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
