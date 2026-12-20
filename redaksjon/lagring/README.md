# Nyhetsfinner 2.6 – privat redaksjonslagring (utviklingspakke)

**Ikke installert i produksjon.** SQL-filen er et migrasjonsforslag, ikke en kjørt migrasjon. Hver redaktør får sitt eget arbeidsrom som kan hentes fra flere enheter etter innlogging. Arbeidsrommet kan ikke brukes til å publisere nyheter. Det er ikke delt redigering mellom forskjellige redaktører.

## Sikkerhetsmodell

- Supabase Auth + eksplisitt medlemskap administrert av en databaseadministrator.
- RLS på begge tabeller; ingen tilgang for anonym besøkende; en vanlig innlogget bruker blir ikke automatisk redaktør.
- Bare eieren med aktivt medlemskap kan lese, opprette, oppdatere og slette sitt arbeidsrom. Inntrukket medlemskap sperrer videre databaseforespørsler. Lokalt nedlastede kopier kan ikke trekkes tilbake.
- Databasegenerert revisjon og tilfeldig versjonstoken med atomisk sammenligning før oppdatering. Det gamle tokenet kan ikke overskrive en ny versjon.
- Server og klient avviser arbeidsutkast med publiserings-/godkjenningsflagg. Ingen kobling til publisering eller offentlig artikkel-/notisregister.
- Kun prosjektets publiserbare nøkkel og innlogget brukers kortlivede access token i klienten; ingen administrator-, service_role- eller hemmelig nøkkel. Ingen tokenlagring i denne adapteren.
- JSON-pakke med valgte/avventende saker og arbeidsutkast. Inntil 480 kB i klient, 524 288 byte i database, ingen automatisk opplasting.
- Bruker kan eksplisitt slette eget arbeidsrom. Kontosletting sletter medlemskap og arbeidsrom via fremmednøkkel. Backuper og lokale eksportkopier følger separat lagrings-/sletterutine.

## Før aktivering

1. Avklar separat, dedikert Paradisavisa-prosjekt og testmiljø; ikke installer i andre appers databaser.
2. Kontroller eksisterende tabeller, autentisering, Data API-eksponering, innloggings- og redirectinnstillinger, og prosjektets sikkerhetsrådgiver.
3. Opprett migrasjonen via prosjektets etablerte Supabase CLI-arbeidsflyt, bruk SQL-forslaget, og verifiser mot faktisk Supabase Auth/API med egne testkontoer. RLS-testen i repoet simulerer verifiserte JWT-roller i en isolert Postgres-instans, ikke ekte Supabase-innlogging.
4. Medlemskap opprettes bare etter at redaktørens auth-ID og tiltaksgrunnlag er bekreftet av eieren. Ingen åpen selvregistrering som redaktør.
5. Koble en innlogget redaksjonsside til `nyhetsfinner-hvelv.mjs`, vis server- og lokalversjon ved konflikt, og krev eksplisitt lagring/sletting. Offentlig Nyhetsfinner skal fortsatt fungere uten tilkobling.
6. Verifiser konto A/B, ikke-medlem, anonym, trekk tilbake tilgang, nettfeil og lagring fra to enheter. Ikke lagre fortrolige kildeopplysninger før disse kontrollene og en redaksjonell databehandler-/tilgangsvurdering er fullført.

Relevant Supabase-dokumentasjon: [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security), [Data API](https://supabase.com/docs/guides/api/securing-your-api), [Auth](https://supabase.com/docs/guides/auth).

## 2.6.1 – lokal skriveflate og konfliktkontroll

Nyhetsfinner lenker til redaksjonsrommet, som åpner private JSON-utkast, redigerer notistekst eller artikkeltittel/ingress/brødtekst og eksporterer en arbeidsfil. Arbeidet er kun i minnet; ingen innlogging, nettlagring eller automatisk lokal lagring er aktivert. Den separate sesjonsmotoren er testet med en simulert autorisert lagringsforbindelse: versjonskonflikt bevarer lokalt utkast, henter serverversjonen, og krever en uttrykkelig beslutning pluss ny lagrehandling før eventuell overskriving. Faktisk Supabase Auth, tilgangsgodkjent prosjekt og brukergrensesnitt for serverkonflikter må integreres og verifiseres før aktivering.

## 2.6.2 – manuell kildekontroll og klarsjekk

Redaksjonsrommet registrerer kildeopplysninger, publiseringsdato og selvstendig kildeopphav, med separat bekreftelse på gjennomlesing. Klarsjekken krever utfylt tekst, kontrollerte unike kildeadresser (fragmenter fjernes), minst én selvstendig kilde, og fire manuelle redaksjonelle kontrollpunkter. Dette er en minimumssjekk, ikke en automatisk faktasjekk eller verifikasjon av uavhengighet. Endringer i teksten nullstiller redaksjonelle kontrollpunkter; kildeendringer nullstiller kildens gjennomlesing og kontrollpunktene. Manglende/ukjent dato eller ugyldig adresse hindrer fullført klarsjekk. Manusutkast kan eksporteres som ren tekst med tydelig upublisert status og kildegrunnlag. JSON-arbeidsfilen bevarer kontrollene ved gjenåpning. Ingen data sendes til serveren, ingen publisering skjer, og redaktørens endelige vurdering er alltid nødvendig.

## 2.7 – arbeidsoversikt og prioritering

Arbeidsoversikten fordeler alle utkast i fire avledede arbeidssteg: skriving (tekst mangler), kildekontroll (tekst finnes, kilder mangler kontroll), klarsjekk (kilder kontrollert, redaksjonelle kontrollpunkter mangler) og klar til vurdering (alle minimumskrav i klarsjekken er oppfylt). Stegene oppdateres etter hver endring. Status er ikke godkjenning eller publisering. Redaktøren velger høy, normal eller lav prioritet per utkast; eldre arbeidsfiler uten prioritet behandles som normal. Prioritet lagres i eksisterende JSON-arbeidsfil uten databaseskjemaendring. Søk, stegs- og prioritetsfilter endrer bare visningen, ikke arbeidsutkastene. Et åpent utkast forblir åpent selv om det faller utenfor filteret. Ingen nye nettforespørsler eller serverlagring.

## 2.8 – dagsplan og redaktørkø

Valgfri arbeidsfrist per utkast (ISO-dato, ikke tidspunkt for publisering) lagres i eksisterende arbeidsfil. Dagsplanen bruker dagens dato i Europe/Oslo som standard, med valgfri plandato for framtidig planlegging. Frister deles i passert, på plandato, senere og ingen frist. Visning av fristgrupper sorterer etter eldste frist og deretter prioritet. Neste oppgave beregnes fra faktisk arbeidssteg. Køen for redaktørens vurdering inkluderer bare utkast med fullført klarsjekk, sortert etter frist og prioritet; endringer som nullstiller klarsjekken fjerner saken fra køen. Privat dagsplan kan eksporteres som tekst, inkludert alle fristgrupper og redaktørkøen. Ingen automatisk publisering, tidsstyrte jobber, varslinger eller serverlagring.
