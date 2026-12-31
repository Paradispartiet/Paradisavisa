# Oslo U – Krimatlas

Eget løpende arbeidsspor under Oslo U i Paradisavisa. Første versjon 31. desember 2026.

## Formål og ramme

Kart og tidslinje over dokumenterte hendelser innenfor dagens Oslo, inkludert historiske Kristiania og Aker. Rammen er 1827–2026. Første datasett har 11 oppføringer; det er ikke full dekning av perioden. Første hendelse er fra nyttårsnatten 1834–1835.

Hendelser har varig ID og caseId. Hendelsestid holdes adskilt fra rettsoppfølging i timeline og legal. Fremtidige artikler skal kobles til samme caseId, slik at en sak kan følges gjennom flere artikler uten å registrere hovedhendelsen på nytt.

## Publisert funksjon

krimatlas.html: kart som lastes ved valg, tidslinje, søk, årstall, periodeknapper, sakstype, saksstatus, delbare hendelseslenker og kilder inne i hver oppføring. Lesbar statisk oversikt hvis JavaScript eller datalasting feiler. Kart og liste bruker samme filtrerte utvalg. Samme kartposisjon samler flere hendelser.

## Kildepraksis

data/krimatlas.json er registeret. Kildene er lest 31.12.2026 og lenket per oppføring. Statusnotat viser hvilken tid kilden dokumenterer, og må ikke tolkes som automatisk oppdatert rettsstatus. Siktelse er ikke dom. Kunst som er gjenfunnet betyr ikke at straffesaken er avklart. Torgersen-sakens omstridte dom omtales eksplisitt.

Alle kartkoordinater er redaksjonelle, omtrentlige områdepunkter etter stedsbeskrivelser i kildene. De er ikke oppmålte eller verifiserte inngangsposisjoner. Moderne kartbakgrunn må ikke forveksles med historisk gatenett. Etterstad 1864 viser henrettelsesstedet, ikke drapsstedet. Deportasjonen 1942 er forfølgelse under okkupasjonen, ikke ordinær straffesak.

Kildeavvik: Norges Banks historikk daterer Høilands innbrudd til 1834–1835, mens Oslo byleksikons Bankplassen-artikkel oppgir 1835–1836. Vi følger Norges Bank og viser avviket. Grottefestens senere ankeutfall er ikke kontrollert. Flere oppføringer mangler egne registreringer av rettsoppgjørene.

## Neste produksjon

Prioriter hullene 1827–1833, 1865–1941 og 1943–1987. Finn flere tyverier, svindelsaker, smugling og nattelivssaker, slik at utvalget ikke bare preges av drap og terror. Kandidater må kildeundersøkes før publisering. Bruk Nasjonalbibliotekets åpne aviser, Oslo byarkiv, Digitalarkivet, museer og rettskilder. Miljøkilder kan gi spor og fortellinger, men dokumenterer ikke alene skyld.

Kontroller senere rettsoppfølging før status endres. Legg artikler, kildeavvik og rettelser til samme sak. Hendelsene er historiske utvalg, ikke dagens risikokart eller kriminalstatistikk.

## Kontroll

Kjør `node --test tests/krimatlas.test.mjs`. Kontroller også virkelig nettleser: tidslinje, søk, tomt resultat, tilbakeknapp, delbar lenke og kartlasting.
