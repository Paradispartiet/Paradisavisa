# Paradisavisa – Nyhetsfinner 1.0

Vedtaksgrunnlag: redaksjonens bestilling 18. desember 2026. Supplerer [redaksjonsplanen](../REDAKSJONSPLAN.md) og [notisrutinen](NOTISRUTINE.md). Nyhetsfinner finner og prioriterer saker; den godkjenner eller publiserer ikke automatisk.

## Rytme
- Morgen ca. 08:00 norsk tid: nattens hendelser, nye rapporter, dagens agenda, siste sju dagers oversette saker.
- Ettermiddag ca. 15:00: dagens vedtak, reaksjoner, resultater, rettelser og oppfølging. Også helger.
- Nyheter kan publiseres fortløpende etter individuell kontroll; ikke vent på neste runde.

## Fast kildeløype
| Område | Primærkilder | Uavhengige kilder |
| --- | --- | --- |
| Innenriks, politikk, rett | regjeringen.no, stortinget.no, domstol.no, lovdata.no, riksrevisjonen.no | NRK, NTB der tilgjengelig, nasjonale og regionale medier |
| Økonomi, bolig, arbeid, velferd | ssb.no, norges-bank.no, nav.no, finanstilsynet.no, partenes dokumenter | E24, DN, fag- og lokalmedier |
| ParadisOslo | aktuelt.oslo.kommune.no, bystyrets saksinnsyn, Ruter, Sporveien, Bane NOR | Avisa Oslo, VårtOslo, lokalaviser, berørte innbyggere |
| Norden og verden | EU, FN, nasjonale myndigheter, nordiske institusjoner, humanitære organisasjoner | Reuters, AP, AFP, BBC, SVT, DR, Yle, lokale medier i berørte land |
| Klima, natur, forskning | miljodirektoratet.no, nve.no, met.no, forskningsinstitusjoner og originale studier | forskning.no, uavhengige fagpersoner og fagmedier |
| Teknologi og forbruker | nkom.no, nsm.no, datatilsynet.no, forbrukerradet.no, originalrapporter | Digi, Teknisk Ukeblad, uavhengige eksperter |
| Kultur | Kulturdirektoratet, TONO, NFI, biblioteker, museer, arrangører | kulturredaksjoner og lokale medier |
| Sport | fotball.no, idrettsforbundet.no, klubber, forbund og offisielle resultater | sportsredaksjoner og lokalmedier |

Kildelisten er et startpunkt, ikke en uttømmende liste. Loggfør utilgjengelige kilder og søk etter alternativer. Ikke kopier redaksjonelle tekster eller betalingssperret materiale.

## Sjekkliste for hver runde
- [ ] Fastslå norsk dato/tid og tidsvindu siden sist; bruk siste sju dager som reserve.
- [ ] Søk i alle åtte områder, inkludert lokale og regionale saker utenfor Oslo.
- [ ] Sjekk egne registre: Nyhetshjul.json, Nyhetshjul2.json, Kulturhjul.json, Sportshjul.json, kommentarer.json, notiser.json, utkast/artikler.json; oppdater tidligere sak heller enn å duplisere.
- [ ] Sjekk hva som faktisk er nytt, hendelsesdato, kildedato, siste status, tall og kontekst.
- [ ] Finn direkte originalkilde og helst uavhengig bekreftelse; pressemeldinger er partsinformasjon. Merk kildehull og omstridte påstander.
- [ ] Vurder samfunnsbetydning, aktualitet, relevans, originalitet, dokumentasjon og praktiske konsekvenser; ikke prioriter etter klikk eller partiets syn.
- [ ] Spør hvem som berøres, hva som endres, hva som mangler og hvilke stemmer som bør høres.
- [ ] Klassifiser: notis (kort faktanyhet), nyhet (ny dokumentert hendelse), feature (fordypende journalistikk), kommentar (redaksjonell vurdering), debatt (meningsinnlegg).
- [ ] Lever 8–15 kandidater dersom grunnlaget finnes; ingen kunstig kvote. Marker hvilke som er nye, oppfølging eller ubekreftet.
- [ ] Velg de viktigste til videre research og ordinær individuell godkjenningsflyt. Ikke endre offentlig feed eller status automatisk.

## Rapportformat
For hver kandidat: stabil hendelsesnøkkel, foreslått tittel, kategori, sjanger, hendelsesdato, kildedato, fakta, hvorfor saken angår leseren, direkte kildelenker, status (bekreftet / delvis / uavklart), prioritet og neste journalistiske steg. Rapporter dessuten hvilke kildeområder som ble sjekket, hva som ikke kunne kontrolleres, og hva som følges opp neste gang.

## Redaksjonelle sperrer
Ingen oppdiktede fakta, intervjuer, sitater, resultater eller bilder. Skill forslag fra vedtak og gjennomføring, nyhetsdato fra rapportdato, og fakta fra tolkning. Ved alvorlige beskyldninger: vurder samtidig imøtegåelse. Følg [artikkelstandarden](ARTIKKELSTANDARD.md) og [bildehåndboken](BILDEHANDBOK.md). Ingen automatisk publisering av uverifiserte kandidater. Teknisk CI er ikke faktasjekk.
