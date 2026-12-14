# Kulturkalender: ekstern kildeinnhenting V3

Fase 36. Import V2 er merget i b5195d7. Separat Ticketmaster-adapter og lokal prøveklient er utviklet mot dokumentert Discovery API. Ingen live-kall, API-nøkkel eller tidsplan er konfigurert her. Arbeidsflyten kjører kun isolerte tester. Lokalt prøvekall krever TICKETMASTER_API_KEY i miljøet og avklart bruk av data; ikke legg nøkkelen i repo eller nettleser. Første side (maks 200) er kun en avgrenset prøve; den er ikke komplett dekning. Ingen automatisk publisering. Ticketmaster-kandidater er ennå ikke kompatible med Locl-spesifikke godkjenningsvalidatorer. Offsale er ikke utsolgt; null i prisintervall er ikke gratis. Andre valutaer konverteres ikke. Alle kandidater krever redaksjonell kontroll.

Locl: https://locl.no/om-dataene ber tjenester som vil gjenbruke arrangementer om å kontakte hei@locl.no. Avklar tillatt bruk og forespørselsfrekvens før ny produksjonsimport. Ingen omgåelse av rate limit.

Ticketmaster: https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/ dokumenterer land, by, startdato, status og prisintervall. Avklar bruksvilkår før produksjon og bruk egen API-nøkkel server-side.

GitHub Pages-adressene kunne ikke åpnes gjennom nettverktøyet. Det er ikke grunnlag for å konkludere at nettsidene er nede.
