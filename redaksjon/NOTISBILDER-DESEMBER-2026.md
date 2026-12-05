# Bildekontroll – desember 2026

18 motivutkast er produsert. Originalene er bevart i arbeidsområdet; 18 WebP-versjoner er generert lokalt. Bildefilene er ikke overført til GitHub. Ikke aktiver image-felter før filene faktisk finnes og notisene er kildekontrollert.

## Visuelt egnede motiv (2)

- `notis-wooleen-naturreservat-20261203`: symbolsk landskap, ikke dokumentarfoto fra reservatet.
- `notis-kvantesikker-kryptering-20261203`: symbolsk kvantedatamaskin og digital sikkerhet.

## Revisjon før aktivering (16)

| Notis-ID | Rettelse |
|---|---|
| notis-ki-hjerterisiko-nhs-20261202 | Fjern fiktivt risikotall og konstruert medisinsk grensesnitt |
| notis-sjomateksport-november-20261203 | Fjern oppdiktet skilting og vekstgrafikk |
| notis-wmo-el-nino-20261203 | Rent havmotiv uten konstruert temperaturkart |
| notis-doshi-pen-heaney-20261201 | Symbolsk bok- og poesimotiv uten oppdiktet prisutdeling |
| notis-usa-skolemat-20261202 | Fjern informasjonstavle og udokumenterte ernæringspåstander |
| notis-cognition-kapital-20261203 | Fjern konstruert produktgrensesnitt, logo og prosjektreferanser |
| notis-jsw-bilmerke-20261203 | Nøytral monteringslinje uten fiktiv bilmodell |
| notis-miro-art-basel-20261202 | Ingen oppdiktede kunstverk eller feilaktig attribusjon |
| notis-bad-bunny-spotify-20261202 | Nøytralt musikkmotiv uten reklamepreg |
| notis-oecd-vekst-20261204 | Ingen konstruert fasade eller udokumentert graf |
| notis-buffett-dod-20261201 | Fjern vekstgrafikk; kontroller nyheten på nytt før bruk |
| notis-trump-nobelkomiteen-20261203 | Rent fredsprissymbol uten feilaktig fasade |
| notis-g20-imf-verdensbanken-20261203 | Nøytralt konferansemotiv uten uverifiserte logoer |
| notis-gonzalez-venezuela-20261204 | Symbolsk Venezuela-motiv uten konstruert hjemkomst |
| notis-sverige-ny-regjering-20261204 | Institusjonsmotiv uten oppdiktet regjeringsgruppe |
| notis-lettlest-likestillingsstrategi-20261203 | Tilgjengelighetsmotiv uten oppdiktede offentlige dokumenter og skilt |

Publiseringsformat: lokal WebP under `bilder/notiser/`, type `illustrasjon`, alternativ tekst, bildetekst og kreditering `Paradisavisa / KI-generert illustrasjon`. Bevar PNG-originaler uendret. Kategoriillustrasjonene i PR #290 fungerer som reserve når individuelt motiv ikke er klart.

## Sluttkontroll 5. desember 2026

Alle 18 motiver er visuelt klargjort. PNG og WebP er bevart lokalt; 36 SHA-256-kontroller bestått. De første 17 godkjente motivparene er uendret. Importskriptet er kontrollert i fire scenarier med syntetisk lokal notisfil, inkludert kontrollmodus, import, gjentatt import og avvisning ved manglende ID. Dette er ikke en faktisk import i GitHub. Main inneholder samtlige 18 ID-er, men ingen av dem har individuelle image-felter ennå.

Arbeidspakke: `Paradisavisa-godkjente-notisbilder-18.zip`. Pakk ut, kjør `python3 importer_notisbilder.py /sti/til/Paradisavisa` og deretter eventuelt med `--apply`. Behold kildeoriginaler. Kontroller faktagrunnlaget separat før bildeaktivering. Ikke aktiver manglende bildefiler.

### Endelige WebP-kontrollsummer

Samlet 3 446 710 byte. Filsti: `bilder/notiser/<notis-ID>.webp`.

| Notis-ID | Byte | SHA-256 |
|---|---:|---|
| notis-wooleen-naturreservat-20261203 | 293882 | b10980942c0fb5d98f15e06ff8d3dfda314ebc6bef8caa76ec59458735e3f514 |
| notis-kvantesikker-kryptering-20261203 | 194366 | e342d05b3b9f0fc12c7eed48d52fd35cf7ea110a69c0208124bc19045ea3968f |
| notis-ki-hjerterisiko-nhs-20261202 | 252370 | 1196153bd3716223d95e302ab0bd36f592125af1912273ffaadad4db6443b2bf |
| notis-sjomateksport-november-20261203 | 242490 | 0b00bfa5f167c413d183a3d153601b58be22f86a09fc519988bf206986d93d55 |
| notis-wmo-el-nino-20261203 | 242624 | 76d556c0962fd841071cc5132f5fc5ed4a4431f5dbd4c0580b7db268ab305819 |
| notis-doshi-pen-heaney-20261201 | 246230 | b526a158adb3cc64a79a38a7e19961d4884af46ec7fdbb684cf13172973ffd31 |
| notis-lettlest-likestillingsstrategi-20261203 | 200472 | 0a598cc2d9a717d02f4d028294d4ea9724b1a805e7c79016bb1e9c500c8fb712 |
| notis-usa-skolemat-20261202 | 171000 | 3b79a97ba4028de4d1b0974db52c56fd2e23dc597fed0b665c429ae578f98eec |
| notis-cognition-kapital-20261203 | 246062 | e168c728e0628a87192e649cd7bbe29bf2c0e997ef38b6f427dc5ab3413d02b7 |
| notis-jsw-bilmerke-20261203 | 343592 | b29ca5efeeeb3d523643bc3d5048ad021ad1c33b32b590186e232cd6c2e11a30 |
| notis-miro-art-basel-20261202 | 40374 | c518c8820cf9f455d8c5db0084ead0d37f9b5a83a030343e434afdc91b8dec67 |
| notis-bad-bunny-spotify-20261202 | 176684 | bd7030864617e873884d30685ed5faa5c35a59de4bd006633b1449f916012168 |
| notis-oecd-vekst-20261204 | 119774 | 5c7285cbc93934d224be8fbc709235ae7c2db896b6b95a67e9affd64f2765b45 |
| notis-trump-nobelkomiteen-20261203 | 246806 | 591f13444a7e449c30eb2819d7ea90878b0c5115a569515e1831717cbc85906d |
| notis-buffett-dod-20261201 | 129588 | 7e035aeb81f82a1d69f8946ff57658daec891e036650e4a56ae5d57327841b50 |
| notis-g20-imf-verdensbanken-20261203 | 86430 | f3ea95bdb427cc25ec488bba213361100cab9448951e2a9c031b38a6ded1cfde |
| notis-gonzalez-venezuela-20261204 | 16770 | 9343c1af8afc1c75fc87fe41ab67b4094420bd8238ba4118ceb502477c8ded4e |
| notis-sverige-ny-regjering-20261204 | 197196 | 18a1eb77784e4f49705e2a9f7e5f7c8706f7061c97a957e95de7737d55a08940 |
