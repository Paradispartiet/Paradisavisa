# Publiseringsvedtak – desemberpulje 2

8. desember 2026: Godkjenn og publiser alle seks sakene i desemberpulje 2.

PR #306 ble merget etter bestått artikkel- og nettleserkontroll. To artikler og fire notiser er godkjent. Alle seks personbilder kopieres med uendrede Git-blobber, kreditering og lisens. Begrenset NRK-pressebruk gjelder bare den aktuelle redaksjonelle saken. Ingen øvrige oppføringer slettes.

- artikler/2026-12-08-fn-generalsekretaer-20261208.html
- artikler/2026-12-08-new-york-times-grok-soksmal-20261208.html
- notis-nrk-omorganisering-20261208
- notis-barnehagestreik-20261208
- notis-fornebubanen-kostnadsramme-20261208
- notis-eisenkot-regjeringsdannelse-20261208

Nyhetsregister: 20 → 22. Notisregister: 86 → 90. 63 øvrige artikkelregisteroppføringer bevares. Før merge kreves ordinær CI, inkludert målrettet test av nye artikkelsider og portrettvisning. Offentlig utrulling kontrolleres separat.


## Rettelse etter CI 8. desember

Jobb 48133059759 feilet på radiokravet i scripts/notiser.test.cjs: Eisenkot-notisen hadde 414 tegn (maks 400). Notisen er forkortet til 371 tegn, med datoer, forhandlingsstatus, parlamentarisk frist og sittende statsminister bevart. Teksten er synkronisert i offentlig kandidat, redaksjonelt utkast og forhåndsvisning. Alle øvrige notiser er bevart uendret. Kontrollkravet er ikke endret. Ny CI må bekrefte rettelsen før merge.


## Nettleserrettelse etter kansellert jobb 48145837821

Mobilforsiden ble kontrollert før kjøringen stoppet. To nye bildeavkodingskontroller manglet avgrensning; lazy bilder utenfor synsfeltet kan vente ubegrenset. Begge setter nå loading=eager og bruker samme avgrensede decode-mønster som eksisterende kontroller (8 sekunder), og krever fortsatt fullført innlasting, naturalWidth > 0 og object-fit: contain. Start og avslutning logges. Årsakssammenhengen er foreløpig en teknisk hypotese; ny nettleserjobb må bekrefte rettelsen. Ingen endringer i de seks sakene eller publiseringsregistrene.
