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
| — | «Stå opp om morran» – arbeidslinjens språk | [Selvstendig tekstutkast](sprak/sta-opp-om-morran.md); 39 eksterne kildesider; historisk og tverrpolitisk retorikkanalyse, SSB og IPS-evaluering; utvidet med Solbergs arbeidsinnsatsretorikk 2012–2023 og Perspektivmeldingens scenario, historiske arbeidstidsreformer, SSBs 2014-scenario og Perspektivmeldingen 2024; supplert med Solbergs gullgruvemetafor, ufrivillig deltid og bredere velferdsbegrep; sentrale påstander og sitater kontrollert 5. desember, inkludert Solbergs egen omtale av gjentakelsen som et mantra; [HTML-forhåndsvisning](../utkast/2026-12-06/sta-opp-om-morran.html); bildekandidat generert 6. desember (1672 × 941 px), lokal WebP SHA-256 ef53f3a237efa9676099375b1ba47ef1c87a7ae0e3ea0fdb51e798e168f78c4f; [original-PNG i Drive](https://drive.google.com/file/d/1rr4cIsMgxXiiI9NB4iRFxl_dEfSqCl2f/view?usp=drivesdk), [WebP i Drive](https://drive.google.com/file/d/12ygL_8qje4dcD4qq1w7buPag0Ywp6n5q/view?usp=drivesdk); begge SHA-256-verifisert; WebP integrert, bildetekst og alt-tekst lagt inn, artikkelkø registrert som utkast; de fire handlingsalternativene i Perspektivmeldingen 2017 presisert 6. desember og fire tabelltekster lagt til for tilgjengelighet; endelig godkjenning og nettlesertest gjenstår |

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
