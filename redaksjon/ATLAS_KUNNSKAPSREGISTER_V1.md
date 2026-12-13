# Atlasenes permanente fagregister V1

Kildegrunnlaget og AHA-analysen er adskilt fra publiserte fagoppføringer. Artikkelreferanser fra kategoriatlas-data.json er ikke automatisk fagkunnskap. kategoriatlas-kunnskap.json er et eget offentlig register med stabile atlas-ID-er, append-only revisjoner, kildehash, beleggposisjoner, kontrollstatus og relasjoner til eksisterende oppføringer.

Redaksjonen godkjenner én kandidat med et eksplisitt beslutningsdokument: schema paradisavisa.atlas-review-decision.v1, action approve, candidate_id, evidence_checked true, publication_rights_confirmed true, record_key (stabil slug), expected_version (0 ved ny oppføring), title, summary (redaksjonell egen formulering), topic, classification, review_note, reviewer (redaksjonell rolle), reviewed_at, links (eksisterende atlas-ID-er). Klassene er source_observation, attributed_claim og editorial_interpretation. Kildepåstander blir aldri automatisk verifiserte fakta. Uavklarte slutninger publiseres ikke som fagoppføringer.

CLI: node scripts/godkjenn-atlaskandidat.mjs kategoriatlas-kunnskap.json kilde.json aha-retur.json godkjenning.json > kandidat-register.json

Kommandoen skriver bare en kandidatfil til stdout, aldri over originalregisteret. Bruk separat utfil. Kontroller endringen og gjennomfør vanlig GitHub-review før publisering. Behold tidligere revisjoner og sammenlign expected_version for å avvise samtidige endringer. Kildegrunnlag med fulltekst og AHA-retur er interne arbeidsdokumenter og skal ikke automatisk legges i offentlig repo. Registeret lagrer ikke selve kildeteksten eller evidenssitater, men redaksjonelt godkjent tekst og referanser. Ordrett kildebelegg kontrolleres mot eksakt rettighetsavklart tekst før godkjenning. Menneskelig attestasjon er nødvendig; tekniske kontroller verifiserer ikke om et menneske faktisk har lest kilden. Ingen autentisering eller flerbruker-tjeneste etableres i V1.

Neste: reell AHA-analyse med godkjent motoradresse, første kildekontrollerte fagoppføringer, revisjon og rettelse i nettredaksjon, samt fler-kildesyntese i AHA. Tester bruker fiktive data og teller ikke som publiserte fagoppføringer.
