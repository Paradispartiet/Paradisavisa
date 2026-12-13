# AHA-redaksjonsbro V1

Bruker eksisterende AHA-endepunkt /api/aha-agent/semantic-document og kontrakt aha_semantic_model_output_v1. Kilde: https://github.com/EchoNetAHA/AHA-EchoNet/blob/main/server/ahaSemanticModelContract.js . Ingen alternativ motor eller personlig innsiktskammer.

1. Redaksjonen velger en rettighetsavklart offentlig kildetekst (maks 8000 tegn). En artikkelreferanse alene er ikke gyldig kilde. Fulltekst leveres manuelt i et lokalt JSON-dokument med schema paradisavisa.editorial-source.v1, atlas_id, title, url, published_at, text, rights_confirmed: true og public_editorial_only: true.
2. Kjør CLI med eksplisitt godkjent AHA_ENGINE_BASE_URL og --allow-paid-request. Dette kan koste API-kreditter; ingen automatiske kall i CI. Ingen produksjons-URL er hardkodet.
3. AHA utfører semantisk analyse. Broen sjekker kildehash, ordrette belegg, responskontrakt, epistemisk status og skrivepolicy. Offset er UTF-16 i eksakt innsendt kilde, ikke i HTML. Tvetydige treff markeres.
4. Returfil paradisavisa.aha-review.v1 inneholder kandidater som avventer redaksjonell kontroll, ikke verifiserte fakta. Kildetekst returneres ikke som eget felt; påstander kan være ordrette, derfor behandles returfilen som et internt arbeidsdokument. Ingen automatisk publisering. Oppdatering av atlasets permanente fagposter krever egen eksplisitt godkjenningsflyt.

Status: implementert kontraktadapter og CLI; offline-tester med injisert transport. Ingen reell betalt analyse eller aktiv produksjonskobling er utført. Ingen kobling til private AHA-data. Videre arbeid: redaksjonell gjennomgang, kontrollert kunnskapsretur med revisjonshistorikk, fler-kildesyntese i AHA og integrasjon i atlasvisningene.
