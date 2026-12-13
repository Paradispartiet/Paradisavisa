# Klisjémeter V8 – utvalgsstatistikk og importkontroll

Kontroll 13. desember 2026. AHA-main e0bccdf951e33bcf09741b3ded5dc60f5ae0f3fc, registerblob d80c51a86febd137312c92d586a425af1a571df2. Paradisavisas gjeldende registerblob b28c0db8cce834cb52b4e1fb01b8e2672aa6afaa (kilderevisjon a7028ea78508f0caaa159592fc01ab90c65ded91).

| | Gjeldende | AHA |
|---|---:|---:|
| Uttrykk | 1005 | 1100 |
| Varianter | 836 | 969 |
| Med kilder | 706 | 1047 |
| Kildehenvisninger | 856 | 1290 |

Sammenligning av hele JSON-registeret: ingen tapte ID-er, endrede hoveduttrykk, tapte varianter eller tapte kilde-URL-er. Ikke kontroll av hver kildekommentar, matcherkompatibilitet eller endelig aktiveringsport. Ingen import utført. Behold historiske revisjoner og avklar overgangsplanen i AHA_FAGKILDE_OVERGANG.md før aktiv distribusjon.

V8 tilfører lokal utvalgsstatistikk for manuelt gjennomgåtte tekster: én sjanger, én registerrevisjon, dag/uke (mandag)/måned og medium. Sum bekreftede treff delt på samlet antall ord ganger 100. Ugyldige rader og identiske kildeadresser uten fragment utelates. Ingen automatiske konklusjoner om et medium, ingen ekstern innhenting eller lagring. Utvalget er selvvalgt, sitater må håndteres ved avgrensning, medienavn er brukerens egen etikett. Videre: strukturert avgrensning av journalisttekst/sitater, samordnet registerimport, rettighetsavklart URL-import og representativt utvalg. Ti nye regresjonstester inngår i eksisterende workflow. CI og nettleserverifisering gjenstår ved opprettelse.
