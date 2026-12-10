# Budsjettfoto – formatdialog og sluttstatus

10. desember 2026. PR #326 merget med bestått artikkel- og nettleserkontroll. Juleroser, Herøya og Fensfeltet er integrert. Offentlig registerparitet fra tidligere bildeoppgradering er bekreftet i jobb 48509498496, forsøk 2, men de fire konkrete bildefilene var ikke eksplisitt kontrollert i denne eldre verifikasjonen. Ny publiseringsjobb inkluderer dem.

Arkivrapport 16401666169: STT-23981 hadde ingen synlig nedlastingskontroll. STT-23982 hadde én synlig kontroll og åpnet korrekt dialog, men jobben ventet feilaktig på nedlasting etter å ha klikket på formatetiketten. Skjermbildet viser tre avkrysningsbokser: Original (7924 × 5285), Medium (1920 × 1281), Liten (1080 × 720), samt separat «Last ned». Ny kjøring velger bare Medium, klikker den synlige ordinære nedlastingsknappen og validerer eksakt dimensjon. Ingen tilgangsomgåelse. Ved manglende nedlasting dokumenteres ekstern restanse; ingen gjentatt identisk jobb.

Juleroser: uendret original JPEG, kun redaksjonell omtale med Samlagets medielisens; ikke reklame. Gamle bilder bevart, ingen endringer i de tre beskyttede motivene. Ingen budsjettfil aktivert før inspeksjon og kreditering.

## Faktisk diagnostikk, tredje forsøk (artifact 16405183564)

STT-23981: korrekt dialog åpnet, tre formater verifisert (Original 8192 × 5464, Medium 1920 × 1281, Liten 1080 × 720). Playwright setChecked feilet fordi native input er skjult. Skjermbildet viser de synlige etikettene og den separate nedlastingsknappen. STT-23982: innledende klikk feilet på tidsgrense. Ny korrigering bruker STT-23981 først, klikker synlige assosierte etiketter (medium først, så fjern original), bekrefter faktisk avkrysning, og klikker ordinær Last ned. Ingen skjulte klikk, direkte endring av avkrysningsstatus eller omgåelse. Ingen originalfil tilgjengelig i denne rapporten. Ny kjøring er basert på konkret ny diagnostikk.

## Vellykket nedlasting og visuell kontroll

Kjøring 48547035286 bestått. Artifact 16406193689 hentet og åpnet. STT-23981, original nedlastingsformat 1920 × 1281, WebP 1600 × 1068, 361334 byte. SHA-256 fd4403110f5f08aab0191e1a54dca240d382c52aff28d737e40ebf34ea4b8f73. Visuelt: de fem forhandlerne ved bordene, omgitt av pressekorps i Stortingets vandrehall. Foto Peter Mydske/Stortinget. Eksisterende originaler bevares. Ny avgrenset overføring henter nøyaktig samme artifact, kontrollerer SHA og oppdaterer bare bildehenvisninger, figurer og nødvendige kontroller. Ikke ny nedlasting fra arkivet. Ingen offentlig aktivering før PR-integrering og CI.

## Overføring og Git-integritet

Overføringsjobb 48552098705 bestått. Tre identiske Git-blobber (kandidat, hovedbilde, utkast): a6e68d532f6227167a93c7cfc997a99f9471afc1. Begge gamle budsjettbilder og alle tre beskyttede kvalitetsbilder uendret mot main e71a684e332e05c6c5e272a003d013fb3bb1a7b2. De ordinære kontrollene på bot-commit var action_required; denne dokumentasjonscommitten utløser vanlig CI. Ingen ny nedlasting. Parallelt språkarbeid ligger på main uten filoverlapp med denne grenen.
