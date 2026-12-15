# Offentlig kulturkalender: integrasjonskontrakt

- `data/kulturkalender.json` er hele arbeidsregisteret, inkludert kandidater. Det er ikke en ferdig offentlig feed.
- `publicEvents(events)` i `kulturkalender.js` er felles visningsregel. Fravær av status eller eksplisitt `approved` tillater visning. `review-required` og ukjente statusverdier utelates.
- Generer en separat eksport med `node scripts/eksporter-kulturkalender.cjs > kulturkalender-offentlig.json` fra repositoriets rot. Bruk et annet mål enn råregisteret. Eksporten skriver til standard ut, endrer ingen kildedata og fjerner publiseringsstatus og publiseringsbegrunnelse fra de synlige postene.
- Fravær av sperre betyr ikke at alle felter er individuelt kildeverifisert. Pris- og tidsmerknader skal følge med i integrasjoner. Billettstatus er et øyeblikksbilde.
- Importavstemming for Locl og Ticketmaster skal fortsatt bruke hele registeret, også sperrede kandidater, for å unngå duplikater. En kildeoppdatering er ikke en redaksjonell frigivelse av en eksisterende sperre.
- Eksporten er en tilgjengelig lokal funksjon/kommando, ikke en aktivert offentlig URL eller tilgangskontroll. Det statiske råregisteret er fortsatt tilgjengelig der det distribueres. Ingen eksterne konsumenter er automatisk migrert.

## Geografi og bydelsreformen (15. desember 2026)

- `district` er den registrerte bydelen eller geografiske filterverdien etter dagens inndeling. Sentrum er en særskilt geografisk verdi, ikke en sekstende administrativ bydel. Verdien alene garanterer ikke individuell matrikkelverifikasjon.
- Oslo kommune innfører åtte nye bydeler 1. januar 2028. Kilder: https://www.oslo.kommune.no/statistikk/geografiske-inndelinger/ og https://www.oslo.kommune.no/statistikk/slik-regner-du-om-statistikk-til-de-nye-bydelene/.
- Behold dagens `district` og eksisterende arrangements-ID-er. Ikke konverter dagens bydelsnavn automatisk: enkelte områder deles, og statistiske flertallskoblinger er ikke nødvendigvis presise adressekoblinger. En framtidig versjonert geografimodell må bruke verifisert spillested/adresse og gjeldende grensegeometri på en angitt dato.
- Civication og History Go skal identifisere kalenderoppføringer med stabil arrangements-ID, ikke en kombinasjon av bydelsnavn og tittel. Bydel alene skal ikke brukes som entydig stedskobling eller som grunnlag for reisetid. `venue`, `url`, `timeNote` og `priceNote` skal bevares. Ukjent starttid og ukjent pris skal ikke tolkes som midnatt eller null kroner.
- En ordinær utstillingsdag avledet fra åpningstider er ikke en særforestilling eller en bekreftet avtale. Planlegging og eventuell billettbestilling må kontrollere individuelle tids-, adgangs- og prisvilkår. Særlig må døråpning skilles fra konsertstart.
- CI-artefakten er en filtrert eksport med sju dagers oppbevaring etter bestått arbeidsflyt; den er ikke et stabilt offentlig endepunkt. For produksjonsintegrasjon må en vedvarende eksportadresse eller versjonert leveranse etableres, med kildecommit og kontrollert oppdateringsrutine. Ingen slik adresse er aktivert i denne fasen.
