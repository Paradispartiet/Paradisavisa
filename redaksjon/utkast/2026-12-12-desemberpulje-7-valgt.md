# Desemberpulje 7 – redaktørens produksjonsvalg

Sak 2 og 7 valgt for produksjon. Én analyse og én astronominotis. Ingen publiseringsgodkjenning ennå. Opprinnelig kandidatregister bevart.

## Faktakontroll

Sak 2: Reuters' tilgjengelige syndikerte utdrag kontrollert; direkte fulltekst og Ipsos' konkrete aldersfordelte datatabell ikke tilgjengelige. Ipsos' novemberoversikt og britiske Issues Index kontrollert. Aldersgruppen 16–34 skilles uttrykkelig fra generasjon Z. Sosiologisk fortolkning skilles fra empiriske resultater.

Sak 7: SHAO-meldingen 10. desember lest. Studiens DOI og arXiv-sammendrag identifisert; fagartikkelens fulltekst ikke lest. 399 kpc tilsvarer omtrent 1,3 millioner lysår, og den bipolare jetforklaringen omtales som hypotese. Publikasjonsdato 25. november skilt fra nyhetsdato 10. desember.

## Bilder

To separate KI-genererte bildekandidater er visuelt inspisert og konvertert til WebP lokalt uten beskjæring. GitHub-verktøyet kan ikke lese de lokale bildefilene direkte. SHA-256 og dimensjoner er registrert i bildeplanen; ingen påstand om import til GitHub. Ingen publisering før bildene er overført og kontrollert. Begge illustrasjoner må merkes tydelig i avisen; de er ikke dokumentarfotografier eller observasjonsdata.

## Kontrollert import

WebP-filene ble gjenskapt 12. desember og begge kontrollsummer samsvarer med bildeplanen. Legg begge filer i `utkast/2026-12-12/bilder/` på denne arbeidsgrenen i samme commit. Importjobben validerer eksakte bytes før den oppdaterer artikkelbildet og notisens bildeobjekt. Utkast forblir upublisert. Direkte binær overføring er fortsatt utestående.

## Etterkontroll

Reuters' originaladresse er identifisert og lagt til. SHAO-meldingen og SciXplorer-oppføringen bekrefter artikkelens DOI og forskningsspørsmål. Begge WebP-filer dekodet lokalt og kontrollert mot de registrerte SHA-256-verdiene. Fire isolerte scenarier for importlogikken bestått med faktiske bilder og syntetiske tekst-fixtures. Dette erstatter ikke GitHub CI. Binæroverføring er fortsatt utestående.
