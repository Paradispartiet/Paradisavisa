# Klisjétidslinjen – faglig kildeaudit, første pulje
Dato: 2026-12-29. Kontrollgrunnlag: PR #624, commit 83bef27d5e69346468988365ed536daa4c6d01d9, timeline.json blob fe59c0372e55aafc27c48492a7ff3bee7164ac3a.
Dette er en ny kildekritisk gjennomgang utført med KI, ikke uavhengig menneskelig fagfellevurdering. CI-resultater inngår ikke i vurderingen av kildebelegg. Ingen endringer i tidslinjedata eller publisering.

## Registerinventar
1000 poster. 984 har feltet text_review, 16 har review_disposition i stedet. 400 originalspråklige digitale utgaver, 450 sitater i sekundærkilde, 116 offentlige primærtekster, 12 oversettelser, 3 historiske gjenfortellinger, 3 moderniserte gjengivelser. Dette er registerverdier, ikke selvstendig verifiserte kvalitetsgrader. Minst tre av de 116 offentlige primærtekstene er eksplisitt merket som indeksert tekst uten direkte treff. 10 av 16 særposter har alternativ fra samme år, 6 kontekstbelegg fra annet år; dette erstatter ikke opprinnelig belegg.

## Resultater – ni risikobaserte poster, ikke representativt utvalg
| ID | Uttrykk / dato | Vurdering | Kilde og handling |
|---|---|---|---|
| time-024 | Små gryter har også ører, 1894 | Kildeavvik bekreftet | [NAOB gryte](https://naob.no/ordbok/gryte), betydning 4, Hørbye s. 70: hinkelek. Ordtak under betydning 1 har 1992-sitat. Behold historikk, ikke tell 1894 som bekreftet ordtaksbruk. |
| time-273 | Øvelse gjør mester, 1990 | Kildeavvik bekreftet | [NAOB mester](https://naob.no/ordbok/mester), betydning 5.1, Wiese s. 27 gjelder malerkunst. Ordtaket har separate sitater fra Nansen 1897 og Sandemose 1939. Ikke tell Wiese som 1990-belegg. |
| time-209 | Å lese mellom linjene, 1831–1847 | Sekundærbelegg og intervall bekreftet; lenkefeil | [Riktig substantivoppslag](https://naob.no/ordbok/linje_2), betydning 3.2.1, Kjerulf s. 131. Registrert linje_1 åpner verbet ved ny kontroll. Ikke eksakt år eller originalkollasjon. Rett lenke med bevart kildehistorikk. |
| time-672 | Å lese mellom linjene, 1847 | Duplikat bekreftet | Samme [Kjerulf-sitat](https://naob.no/ordbok/linje_2) s. 131 som time-209. Sluttåret i samlingen er ikke et nytt datert belegg. Behold historikk, ekskluder fra uavhengige belegg. |
| time-653 | Alle er sin egen lykkes smed, 1978 | Bibliografisk variant bekreftet | [SNL, Kjeldstadli, Utgivelser](https://snl.no/Knut_Kjeldstadli): Kontrast nr. 7/1978. Tittelen bruker en variant; ikke kontroll av artikkelinnhold. |
| time-654 | Skomaker, bli ved din lest, 1978 | Bibliografisk omvendt variant bekreftet | Samme [SNL-bibliografi](https://snl.no/Knut_Kjeldstadli), samme artikkel som time-653. Ikke ordrett ordtak eller uavhengig dokument. |
| time-379 | Hastverk er lastverk, 18.06.1999 | Indeksert passasje, ikke direkte bekreftet | [Stortinget, sak 3](https://stortinget.no/no/Saker-og-publikasjoner/Publikasjoner/Referater/Stortinget/1998-1999/990618/3/). Søket med eksakt frase og dato returnerte passasje om forhandlingstid, direkte sidens tekstfunn ga ingen treff. Behold særskilt indeksstatus, ikke direkte kontrollert primærtekst. |
| time-450 | Konkurranse er sunt, 25.10.2001 | Indeksert passasje, ikke direkte bekreftet | [Stortinget, sak 2](https://www.stortinget.no/no/Saker-og-publikasjoner/Publikasjoner/Referater/Stortinget/2001-2002/011025/2k). Søkeindeksen viser debatt om konkurranseutsetting; direkte tekstfunn ga ingen treff. Krever PDF-/originalkontroll. |
| time-451 | Konkurranse er sunt, 14.12.2007 | Indeksert passasje, ikke direkte bekreftet | [Stortinget, sak 4](https://www.stortinget.no/no/Saker-og-publikasjoner/Publikasjoner/Referater/Stortinget/2007-2008/071214/4). Søkeindeksen viser formulering i Tybring-Gjeddes innlegg; direkte tekstfunn ga ingen treff. Krever PDF-/originalkontroll. |

Oppsummering: to avviste opprinnelige kildekoblinger, én duplikatpost, én støttet sekundærpost med feil lenke og intervall, to bibliografiske varianter med felles kilde, tre indekserte passasjer. To kildeavvik og duplikatet var allerede flagget i V92; de er nå bekreftet gjennom en ny kontroll. Den feilaktige homonymlenken er konkret rettingsbehov. Ingen av de ni dokumenterer uttrykkets første norske bruk eller sikre opphav.

## Videre audit
1. Registrer resultat per stabil post-ID og låst kildeversjon, med faktisk tilgjengelighet, presist tekststed, ordlyd/variant, datoens hva (utgivelse, manuskript, hendelse, oppdatering, intervall), og uavhengig kildegruppe.
2. Prioriter de gjenstående 13 særpostene samt samtlige indeks-, tittel-, homonym-, datering- og duplikatflagg; ikke tell bare lenketreff.
3. Etter risikogruppen: trekk reproduserbart stratifisert utvalg fra øvrige poster fordelt på kildekategori og periode, rapporter feil og usikkerhet separat. Utvalget her kan ikke brukes som feilrate for hele registeret.
4. Skille eksplisitt mellom registerpost, faktisk historisk bruksbelegg, tematisk parallell, og påvist opphav. For kildeavvik skal offentlig visning ikke gi inntrykk av bekreftet historisk bruk.
5. Rett enkeltposter med bevart revisjonshistorikk; oppdater verifiseringsstatistikk slik at begrensede belegg ikke blandes med direkte kildelesing. Avslutt med ekstern menneskelig faglig kontroll før eventuell vitenskapelig kvalitetsmerking.
