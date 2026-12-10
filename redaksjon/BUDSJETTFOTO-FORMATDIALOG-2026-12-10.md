# Budsjettfoto – formatdialog og sluttstatus

10. desember 2026. PR #326 merget med bestått artikkel- og nettleserkontroll. Juleroser, Herøya og Fensfeltet er integrert. Offentlig registerparitet fra tidligere bildeoppgradering er bekreftet i jobb 48509498496, forsøk 2, men de fire konkrete bildefilene var ikke eksplisitt kontrollert i denne eldre verifikasjonen. Ny publiseringsjobb inkluderer dem.

Arkivrapport 16401666169: STT-23981 hadde ingen synlig nedlastingskontroll. STT-23982 hadde én synlig kontroll og åpnet korrekt dialog, men jobben ventet feilaktig på nedlasting etter å ha klikket på formatetiketten. Skjermbildet viser tre avkrysningsbokser: Original (7924 × 5285), Medium (1920 × 1281), Liten (1080 × 720), samt separat «Last ned». Ny kjøring velger bare Medium, klikker den synlige ordinære nedlastingsknappen og validerer eksakt dimensjon. Ingen tilgangsomgåelse. Ved manglende nedlasting dokumenteres ekstern restanse; ingen gjentatt identisk jobb.

Juleroser: uendret original JPEG, kun redaksjonell omtale med Samlagets medielisens; ikke reklame. Gamle bilder bevart, ingen endringer i de tre beskyttede motivene. Ingen budsjettfil aktivert før inspeksjon og kreditering.

## Faktisk diagnostikk, tredje forsøk (artifact 16405183564)

STT-23981: korrekt dialog åpnet, tre formater verifisert (Original 8192 × 5464, Medium 1920 × 1281, Liten 1080 × 720). Playwright setChecked feilet fordi native input er skjult. Skjermbildet viser de synlige etikettene og den separate nedlastingsknappen. STT-23982: innledende klikk feilet på tidsgrense. Ny korrigering bruker STT-23981 først, klikker synlige assosierte etiketter (medium først, så fjern original), bekrefter faktisk avkrysning, og klikker ordinær Last ned. Ingen skjulte klikk, direkte endring av avkrysningsstatus eller omgåelse. Ingen originalfil tilgjengelig i denne rapporten. Ny kjøring er basert på konkret ny diagnostikk.
