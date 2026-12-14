# Offentlig kulturkalender: integrasjonskontrakt

- `data/kulturkalender.json` er hele arbeidsregisteret, inkludert kandidater. Det er ikke en ferdig offentlig feed.
- `publicEvents(events)` i `kulturkalender.js` er felles visningsregel. Fravær av status eller eksplisitt `approved` tillater visning. `review-required` og ukjente statusverdier utelates.
- Generer en separat eksport med `node scripts/eksporter-kulturkalender.cjs > kulturkalender-offentlig.json` fra repositoriets rot. Bruk et annet mål enn råregisteret. Eksporten skriver til standard ut, endrer ingen kildedata og fjerner publiseringsstatus og publiseringsbegrunnelse fra de synlige postene.
- Fravær av sperre betyr ikke at alle felter er individuelt kildeverifisert. Pris- og tidsmerknader skal følge med i integrasjoner. Billettstatus er et øyeblikksbilde.
- Importavstemming for Locl og Ticketmaster skal fortsatt bruke hele registeret, også sperrede kandidater, for å unngå duplikater. En kildeoppdatering er ikke en redaksjonell frigivelse av en eksisterende sperre.
- Eksporten er en tilgjengelig lokal funksjon/kommando, ikke en aktivert offentlig URL eller tilgangskontroll. Det statiske råregisteret er fortsatt tilgjengelig der det distribueres. Ingen eksterne konsumenter er automatisk migrert.
