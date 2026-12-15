# Offentlig kulturkalender: integrasjonskontrakt

- `data/kulturkalender.json` er hele arbeidsregisteret, inkludert kandidater. Det er ikke en ferdig offentlig feed.
- `publicEvents(events)` i `kulturkalender.js` er felles visningsregel. Fravær av status eller eksplisitt `approved` tillater visning. `review-required` og ukjente statusverdier utelates.
- Generer en separat eksport med `node scripts/eksporter-kulturkalender.cjs > kulturkalender-offentlig.json` fra repositoriets rot. Bruk et annet mål enn råregisteret. Eksporten skriver til standard ut, endrer ingen kildedata og fjerner publiseringsstatus og publiseringsbegrunnelse fra de synlige postene.
- Fravær av sperre betyr ikke at alle felter er individuelt kildeverifisert. Pris- og tidsmerknader skal følge med i integrasjoner. Billettstatus er et øyeblikksbilde.
- Importavstemming for Locl og Ticketmaster skal fortsatt bruke hele registeret, også sperrede kandidater, for å unngå duplikater. En kildeoppdatering er ikke en redaksjonell frigivelse av en eksisterende sperre.
- Eksporten finnes som lokal funksjon/kommando og som versjonert integrasjonskandidat på utviklingsgrenen, men er ikke en aktivert produksjons-URL eller tilgangskontroll. Det statiske råregisteret er fortsatt tilgjengelig der det distribueres. Ingen eksterne konsumenter er automatisk migrert.

## Geografi og bydelsreformen (15. desember 2026)

- `district` er den registrerte bydelen eller geografiske filterverdien etter dagens inndeling. Sentrum er en særskilt geografisk verdi, ikke en sekstende administrativ bydel. Verdien alene garanterer ikke individuell matrikkelverifikasjon.
- Oslo kommune innfører åtte nye bydeler 1. januar 2028. Kilder: https://www.oslo.kommune.no/statistikk/geografiske-inndelinger/ og https://www.oslo.kommune.no/statistikk/slik-regner-du-om-statistikk-til-de-nye-bydelene/.
- Behold dagens `district` og eksisterende arrangements-ID-er. Ikke konverter dagens bydelsnavn automatisk: enkelte områder deles, og statistiske flertallskoblinger er ikke nødvendigvis presise adressekoblinger. En framtidig versjonert geografimodell må bruke verifisert spillested/adresse og gjeldende grensegeometri på en angitt dato.
- Civication og History Go skal identifisere kalenderoppføringer med stabil arrangements-ID, ikke en kombinasjon av bydelsnavn og tittel. Bydel alene skal ikke brukes som entydig stedskobling eller som grunnlag for reisetid. `venue`, `url`, `timeNote` og `priceNote` skal bevares. Ukjent starttid og ukjent pris skal ikke tolkes som midnatt eller null kroner.
- En ordinær utstillingsdag avledet fra åpningstider er ikke en særforestilling eller en bekreftet avtale. Planlegging og eventuell billettbestilling må kontrollere individuelle tids-, adgangs- og prisvilkår. Særlig må døråpning skilles fra konsertstart.
- CI-artefakten er en filtrert eksport med sju dagers oppbevaring etter bestått arbeidsflyt; den er ikke et stabilt offentlig endepunkt. En versjonert leveranse på fast filsti er nå etablert i utviklingsgrenen; en produksjonsadresse er fortsatt ikke aktivert.

## Versjonert integrasjonskandidat (fase 104–105)

- `data/kulturkalender-offentlig.json` er den genererte, filtrerte leveransen. Civication og History Go skal bruke denne filen, ikke råregisteret, etter godkjent produksjonssetting.
- Etter enhver endring i råregisteret eller eksportreglene: kjør `node scripts/eksporter-kulturkalender.cjs --sync` og inkluder den genererte filen i samme endringssett. Ikke rediger integrasjonsfilen manuelt.
- `node scripts/eksporter-kulturkalender.cjs --check` sammenligner filen byte for byte med en ny eksport. CI stopper før nettlesertestene hvis filen er foreldet. Den etterfølgende CI-artefakten skal også være identisk.
- Konsumenter kan feste sin import til en godkjent Git-commit for reproduserbarhet. Filens `version` er skjemaversjon, ikke en sekvensiell dataversjon. Ved ny import må konsumenten validere skjema og unike ID-er før den erstatter sin forrige godkjente kopi. Behold forrige kopi ved nettverks- eller valideringsfeil.
- Et arrangement som forsvinner fra den filtrerte leveransen kan være redaksjonelt sperret; det skal ikke automatisk behandles som avlyst. Konsumenten skal ikke bruke et slikt arrangement til nye forslag, men må beholde eventuell eksisterende brukerhistorikk.
- Ingen produksjonsadresse eller integrasjonsmigrering er gjennomført. Den versjonerte filen er en kandidat i PR #456; en eventuell offentlig URL må verifiseres etter merge og deploy.
