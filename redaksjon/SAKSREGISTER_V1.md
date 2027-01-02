# Felles saksregister og sakshistorie

Saken lever videre mellom publiseringer og byråer. Artikkelen er én datert publisering. En løpende sak samler oppfølginger; en føljetong er en planlagt serie; en enkeltsak står selvstendig og kan senere flyttes inn i en sak med samme artikkel-ID.

## Første fungerende del

- `data/saksregister.json`: felles, versjonert register. Inneholder piloten «Byens fellesrom» med tre eksisterende artikler.
- `saksregister.mjs`: validering, saksgraf og artikkelens forgjengere/oppfølginger. Flere foreldre tillates. Sirkler, ukjente foreldre, duplikater og koblinger til senere publiseringer avvises.
- `sakshistorie.html?sak=SAKS-ID`: saksside med sammendrag, åpne spørsmål, klikkbart sakstre, artikkelliste og hendelsestidslinje. Uten sak-ID vises registeret.
- `redaksjon/sakstre-demo.html`: merket, noindex demonstrasjon av to greiner som møtes igjen. Oppdiktet innhold går ikke inn i nyhetsstrømmene. Ingen demoartikler er lokale publiserte nyheter.
- Valgfri artikkelboks: last `sakshistorie.css` og `sakshistorie-ui.mjs`; sett `data-sakshistorie`, `data-sak-id` og `data-artikkel-id` på en beholder med klassen `sakshistorie`. Behold en vanlig lenke til sakssiden som reserve dersom JavaScript er av.

## Redaksjonens kontrakt

Hver artikkel har stabil ID, publisert URL, publiseringsdato, byrå/opphav, hva den tilfører, eksplisitte foreldre og endringshistorikk. En forelder betyr «bygger på», ikke nødvendigvis årsak eller bekreftelse. En motstridende oppfølging forklarer forskjellen i feltet `contribution`; fullstendige kilder står i artikkelen. Ingen automatisk gruppering på grunnlag av samme emne, person eller sted.

Saken har ID, tittel, kort oppdatert sammendrag, type (`ongoing`/`serial`), status (`active`/`waiting`/`closed`), åpne spørsmål og artikler. `events` inneholder hendelsesdato, tittel, status (`occurred`/`planned`) og direkte kildelenker. Artikkelens `revisions` inneholder dato, type (`update`/`correction`) og beskrivelse. Hendelsesdato, publiseringsdato og rettelsesdato blandes ikke sammen.

`followUp` beskriver handling, ansvarlig redaksjon og valgfri frist. Det offentlige registeret må bare inneholde opplysninger som kan offentliggjøres; upubliserte tips, navn på beskyttede kilder og intern arbeidsplan beholdes i eksisterende privat redaksjonsrom. Feltet vises ikke av leservisningen. En oppfølgingsfrist er ikke bevis for at en hendelse har skjedd.

Enkeltsaker registreres i `standalone` uten foreldre. Ved senere kobling flyttes artikkelen til sakens `articles`, ID beholdes, og relevante foreldre legges til etter kontroll. Alle byråer bruker samme register via Git; nye endringer legges i arbeidsgren/PR slik at konkurrerende endringer ikke overskrives.

## Videre integrering

Denne delen leser kontrollerte registerdata. Den endrer ikke eksisterende publiseringsløp og oppretter ikke automatiske oppfølgingsjobber. Neste integrering er et valg av sak/foreldre i Nyhetsfinners eksisterende private redaksjonsrom, med versjonskontroll og eksplisitt redaksjonell vurdering før registeret oppdateres. Føljetongenes særskilte delnummer og redaksjonell rekkefølge må legges til før serier med annen rekkefølge enn publiseringsdato tas i bruk.

Kontroll: `node --test tests/saksregister.test.mjs`. Nettleservisningen må også kontrolleres på mobil, nettbrett, tastatur og uten JavaScript før den kobles til faktiske artikler. SVG-treet har intern rulling på små skjermer; fulltekstlisten har samme koblinger og er tilgjengelig uten å tolke grafikken.

## Pilot: Byens fellesrom

De to artiklene fra 27. desember 2026 er parallelle røtter. «Monopoliserte sosiale rom» fra 31. desember lenker uttrykkelig til begge under «Les også» og videreutvikler problemstillingene. Koblingene er vurdert ut fra artiklenes innhold, ikke bare emnelikhet. Dette er en temaserie, ikke en rekonstruert nyhetshendelse eller uavhengig kildebekreftelse. Det er ikke satt delnumre eller antatt publiseringsrekkefølge innen samme dato.

Oppdateringen 2. januar 2027 er registrert for de tre artiklene: sakstilknytning og historieboks, samt samordnet kildeplassering, kvalitetsdokumentasjon og forklaringsfigur i den siste artikkelen. Ingen daterte feltobservasjoner er lagt inn. Eldre, udokumenterte redigeringer rekonstrueres ikke. De publiserte tekstene opplyser selv at feltarbeid gjenstår. Planlegging av feltbesøk må skje i det private redaksjonsrommet. Piloten endrer ingen godkjennings- eller faktasjekkstatus i publiseringsregisteret.
