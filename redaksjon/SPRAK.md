# Språkredaksjonen – arbeidsflyt

Språk er en fast underseksjon av Kultur. Den har fire stoffområder: språkartikler, språkkommentarer, klisjébiblioteket og språklige avdekkinger.

## Forbindelse til AHA

Kanonisk register: EchoNet, `knowledge/klisjebibliotek/nb.json`. Ved kontroll 4. desember 2026 lå registeret på utviklingsgrenen `feat/klisjebibliotek`, ikke på main. [Kontrollert revisjon](https://github.com/Paradispartiet/EchoNet/blob/89059781a420b92065f5153276e2d73640f2fcce/knowledge/klisjebibliotek/nb.json) inneholder 100 oppføringer; samtlige har status utkast, fem har registrerte kilder. Dette er en intern kilde til artikkelideer, ikke en autoritativ språkhistorisk kilde.

For hvert utvalg registreres ID, kildeversjon (commit), kontrollstatus, valgt sjanger og artikkelens egen analyse. Bevar originalens ID. Ikke bygg en separat redigerbar kopi av biblioteket i avisen. Ingen nettleseravhengighet av utviklingsgrenen; ingen automatisk import eller publisering. Når en stabil versjon er godkjent, vurder en kontrollert import av referanser.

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
| kl-00079 | Vi er alle i samme båt | [Artikkelutkast](../utkast/2026-12-04/samme-bat-ulik-risiko.html), illustrasjon godkjent, endelig artikkelgodkjenning gjenstår |
| — | Effektivisering – for hvem? | [Artikkelutkast med illustrasjon](../utkast/2026-12-04/effektivisering-for-hvem.html); redaksjonell godkjenning og publisering gjenstår |
| — | Når «nødvendig» avslutter diskusjonen | [HTML-utkast](../utkast/2026-12-04/nar-nodvendig-avslutter-diskusjonen.html) fra [tekstutkast](sprak/nar-nodvendig-avslutter-diskusjonen.md); åtte kildelenker; bildeforslag vist, original-PNG må overføres og verifiseres før artikkelkø og publisering |
| kl-00005 | Sannheten ligger ikke nødvendigvis i midten | [Kildebelagt tekstutkast](sprak/sannheten-ligger-ikke-i-midten.md); seks eksterne kilder; tekstgodkjenning før illustrasjon |
