# Overgang til AHA som faglig hovedkilde

**Status: arbeidsruting klar for innføring; endelig kildeeierskap ikke aktivert.** Ingen sletting, arkivering, produksjonsendring eller omgåelse av eksisterende CI.

## Omfang

Klisjétidslinjen, uttrykksregisteret og den felles analysemotoren skal ha én redigerbar hovedkilde i [AHA-EchoNet](https://github.com/EchoNetAHA/AHA-EchoNet). [Akademiet](https://echonetaha.github.io/AHA-EchoNet/skrivekunstakademiet.html) er den felles undervisningsinngangen. Artikler, kommentarer, egne redaksjonelle observasjoner, målinger, metodevalg og historiske målerevisjoner forblir i Paradisavisa. Lokale distribusjonskopier er versjonerte, avledede og ikke redigerbare fagregistre.

## Avgrensning av videre arbeid

V35 er på main; V36 #347, head 2c273d7eb3ce024d96ca8c195fc475917b2226ec, er under CI. Bevar hele V36-kandidaten og dokumenter godkjenning før import. Ikke opprett V37 i Paradisavisa; nye felles tidslinjekorreksjoner forberedes i AHA, med eksplisitt kontroll av avhengighet til V36. Ingen automatisk kopiering tilbake før AHA-versjonen er godkjent.

## Aktiveringsport

- Samordnet AHA-main med V3.3, V4, V5, V6.1 og siste kontrollerte tidslinjeversjon, beståtte obligatoriske CI-gates og bekreftet produksjonsvisning.
- Kontroller siste kildehead og alle relevante åpne kilde-PR-er. Registrer eksakte commits, filhashes, ID-integritet og avklar eventuelle uimporterte endringer.
- Samordne aktive utviklingsoppgaver til AHA og dokumenter hvilken AHA-commit distribusjonskopiene bygger på. Skill fagdata fra prosjektspesifikk anvendelse.
- Endre status til aktiv først når porten er dokumentert. Behold eksisterende drift og alle originale kilder. Ingen teknisk håndheving eller automatisk synkronisering innføres av denne planen.

## Skille mellom arbeidsruting og endelig overføring

Når denne dokumentasjons-PR-en er integrert, gjelder arbeidsrutingen for nye generelle fagoppgaver. Aktiveringsporten gjelder fortsatt endelig kildeeierskap, distribusjon og eventuell utfasing. AHA #1362 samler godkjente V38–V40-snapshots; V40 har 117 tekstetterkontroller, 115 originalspråklige, og 7 datokontroller. AHA-testgodkjenning for siste head gjenstår. Ikke stopp prosjektspesifikt arbeid eller endre eksisterende publiserte kopier.

V41 #353 er merget; siste godkjente tidslinjekorreksjoner må bevares i AHA før endelig kildeeierskap aktiveres.
