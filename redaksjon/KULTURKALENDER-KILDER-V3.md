# Kulturkalender: ekstern kildeinnhenting V3

Fase 36. Import V2 er merget i b5195d7. Separat Ticketmaster-adapter og lokal prøveklient er utviklet mot dokumentert Discovery API. Ingen live-kall, API-nøkkel eller tidsplan er konfigurert her. Arbeidsflyten kjører kun isolerte tester. Lokalt prøvekall krever TICKETMASTER_API_KEY i miljøet og avklart bruk av data; ikke legg nøkkelen i repo eller nettleser. Første side (maks 200) er kun en avgrenset prøve; den er ikke komplett dekning. Ingen automatisk publisering. Ticketmaster-kandidater er ennå ikke kompatible med Locl-spesifikke godkjenningsvalidatorer. Offsale er ikke utsolgt; null i prisintervall er ikke gratis. Andre valutaer konverteres ikke. Alle kandidater krever redaksjonell kontroll.

Locl: https://locl.no/om-dataene ber tjenester som vil gjenbruke arrangementer om å kontakte hei@locl.no. Avklar tillatt bruk og forespørselsfrekvens før ny produksjonsimport. Ingen omgåelse av rate limit.

Ticketmaster: https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/ dokumenterer land, by, startdato, status og prisintervall. Avklar bruksvilkår før produksjon og bruk egen API-nøkkel server-side.

GitHub Pages-adressene kunne ikke åpnes gjennom nettverktøyet. Det er ikke grunnlag for å konkludere at nettsidene er nede.

## Fase 37 – felles godkjenningsflyt
Fase 36: tre av tre CI-jobber bestått. Nye Ticketmaster-kandidater uten uavklarte kildefelt kan nå behandles i kalenderredaksjonen og valideres med eksisterende CLI. Uavklarte tider, statuser og kategorier må avklares i en senere arbeidsflyt; de kan ikke godkjennes direkte. Kilde-ID, status, URL, NOK-prisintervall og uavhengig arrangørlenke kontrolleres; aggregatorkilder og URL-er med innloggingsopplysninger godtas ikke som uavhengig bekreftelse. Fire nye tester. Ticketmaster-oppdateringer og historikk er fortsatt ikke integrert, og ingen live-kall, nøkkel eller publisering er utført. Ny CI og samordning med seks nyere main-commits gjenstår.

## Fase 38 – reparasjon av godkjenningsport
Fase 37: Ticketmaster 9/11 tester bestått, to feil i positiv godkjenningsflyt (Invalid candidate). GitHub-loggene bekrefter feilen; dobbelt escapet domeneregex i servervalidatoren erstattes med eksplisitt vertsnavn eller punktavgrenset underdomene. Én ekstra regresjonstest for fire gyldige og fire ugyldige domenenavn. Ingen test er fjernet eller svekket. Ny CI gjenstår. Ingen ekstern import eller registerendring.

## Fase 40 – Ticketmaster i endringshistorikken
Utvider kildeavgrenset endringsrapport, oppdateringsforslag, redaksjonell arbeidsflate og historikkvalidator til Ticketmaster-ID-er. Locl beholder tidligere sammenligningsfelt. Ticketmaster-status og uavklarte kildefelt inngår i endringsrapporten; uavklarte kandidater kan ikke godkjennes. Separate source-changes.json i prøveimporten; fravær tolkes aldri som avlysning. Fem nye syntetiske tester. Fase 39 var samordnet med main 5425deb, CI 1/5 ferdig grønn ved kontroll. Ingen eksterne kall, ingen registerendring, ingen automatisk publisering. Ny CI gjenstår.

## Fase 41 – samlet flerkildekontroll
Fase 40 d0f923e: alle fem CI-jobber bestått, inkludert 17 Ticketmaster-tester, 45 tidligere importtester, historikk og nettleserflyt. Main 5425deb og ingen etterslep ved kontroll. Fem nye flerkildetester dekker godkjenning i samme kandidatpulje, blokkering av dubletter innen puljen, blandede redaksjonelle endringssaker med to historikkjeder, kollisjon ved oppdatering og foreldet/kildebyttet godkjenning. Syntetiske testdata; ingen ekstern kildeaktivitet eller endring i kalenderens 208 oppføringer. Ny CI gjenstår før fletting.
