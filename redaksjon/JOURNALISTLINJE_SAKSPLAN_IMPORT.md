# Fra journalistlinjens saksplan til redaksjonsrom

Eksporter saksplanen som JSON i AHA-journalistlinjen. Åpne filen med eksisterende filvelger i Nyhetsfinners redaksjonsrom. Mottaket oppretter ett tomt arbeidsutkast per planlagt artikkel. Eksisterende arbeidsrom erstattes bare etter den etablerte bekreftelsen; last ned arbeidsfilen før utskifting.

Artikkelens arbeidstittel, planlagte bidrag, forgjengere, felt-/underfeltreferanser og oppfølgingsplan bevares som researchPlan. Første utkast har også den normaliserte opprinnelige planen i sourceCasePlan. Manusfeltene er tomme, kildelisten er tom, alle redaksjonelle kontroller er nullstilt, og godkjent/publisert er false. Planen eller gjengivelser av den regnes ikke som selvstendige kilder. En kontrolldato er ikke en manusfrist.

Fag-ID-er bevares som referanser, med taxonomyStatus=referanser-ikke-kontrollert. Mottaket hevder ikke å ha slått opp ID-ene i et aktivt AHA-register. Dette fungerer også for eksport uten underfelt. Sirkler, ukjente foreldre, dupliserte noder, publiseringsstatus og ugyldige datoer avvises. Ingen automatisk overføring, nettverksforespørsel, serverlagring eller publisering innføres.

Last ned arbeidsfilen fra redaksjonsrommet for å bevare manus og planmetadata samlet. Dette er en eksplisitt filoverføring til arbeidsrommet, ikke integrering av publiserte artikler i leserens offentlige sakstre. Offentlig sakstilknytning krever senere redaksjonell kobling til faktiske publiseringer.

Kontroll: node --test tests/nyhetsfinner-saksplan.test.mjs. Eksisterende redaksjonsrom-, lagrings- og nettleserprøver beholdes i CI.
