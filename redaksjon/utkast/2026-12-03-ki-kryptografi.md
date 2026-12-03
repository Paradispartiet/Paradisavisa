# Maskinene som utfordrer internetts låser

**VITENSKAP / TEKNOLOGI · REDAKSJONELT UTKAST – IKKE PUBLISERT**  
**Oppdatert 3. desember 2026**

**Ingress:** KI-assistert matematisk forskning utfordrer deler av teorien bak framtidens sikkerhetssystemer. Men et teoretisk gjennombrudd er ikke det samme som et praktisk sikkerhetsbrudd.

Anthropic har publisert fire arbeider om gitterbasert kryptografi. Britiske NCSC understreker at forskningen ikke utgjør en praktisk trussel mot ML-KEM og ML-DSA. Forskningsresultatene er interessante nettopp fordi de viser at bedre matematiske metoder kan endre sikkerhetsvurderinger over tid.

## Samfunnets usynlige infrastruktur

Kryptografi beskytter ikke bare hemmelig informasjon. Den muliggjør også autentisering, digitale signaturer og kontroll av at informasjon ikke er endret. Banker, offentlige tjenester og kommunikasjon er avhengige av disse egenskapene.

RSA er et kjent eksempel på kryptografi knyttet til vanskeligheten ved faktorisering av store tall. Gitterbaserte metoder bygger på andre matematiske problemer. I et todimensjonalt gitter er det lett å finne et nærliggende punkt; tilsvarende problemer i svært mange dimensjoner kan være langt vanskeligere.

## Kvantedatamaskiner og postkvantekryptografi

Shors algoritme fra 1994 viste hvordan en tilstrekkelig kraftig kvantedatamaskin i prinsippet kan løse problemer som ligger bak RSA og elliptisk kurve-kryptografi. Dette er ikke en generell påstand om at kvantedatamaskiner løser alle problemer raskere.

NIST standardiserte i 2024 ML-KEM for nøkkelutveksling, ML-DSA for signaturer og SLH-DSA for hashbaserte signaturer. De to første bygger på gitterbasert matematikk.

Den nye forskningen omfatter en teoretisk kvantebasert angrepsmetode. Bedre asymptotisk skalering er ikke nødvendigvis bedre ytelse for praktiske nøkkelstørrelser. Ifølge NCSC er ressursbehovet ved de standardiserte parameterne så stort at resultatene ikke gir grunnlag for å endre dagens anbefalte migrasjonsplaner.

## Hva betyr dette for sikkerheten?

Ingen av de omtalte resultatene viser at nettbanker er knekket. RSA, AES og elliptisk kurve-kryptografi er ikke direkte berørt av den aktuelle gitterforskningen; det betyr ikke at de er immune mot andre trusler.

Informasjon som samles inn i kryptert form i dag, kan i noen tilfeller forsøkes dekryptert senere. Derfor bør organisasjoner kartlegge hvor lenge informasjonen må beskyttes, hvilke algoritmer som brukes, og hvilke leverandører som må bidra ved en oppgradering.

## Utskiftbare låser

Kryptografisk smidighet innebærer at sikkerhetsmetoder kan erstattes uten å bygge hele systemet på nytt. Hybride løsninger kan kombinere metoder, men må designes og vurderes faglig. Det er ikke tilstrekkelig å legge sammen tilfeldige algoritmer.

Saken reiser også et spørsmål om teknologisk makt. Dersom noen få selskaper får tilgang til KI-systemer som gjør avanserte matematiske oppdagelser, blir åpen forskning, ansvarlig offentliggjøring og uavhengig faglig kontroll særlig viktig. Formelle bevisverktøy gjør deler av matematikken maskinelt etterprøvbar, men erstatter ikke vurderingen av hvordan en matematisk modell svarer til virkelige systemer.

### Kilder
- Anthropics forskningsarkiv: https://github.com/anthropics/formal-math/tree/main/lattices
- NISTs postkvanteprogram: https://csrc.nist.gov/Projects/Post-Quantum-Cryptography
- NCSC-vurdering omtalt av ITPro 2. desember: https://www.itpro.com/cybersecurity/encryption/anthropic-research-does-not-threaten-post-quantum-cryptography-says-ncsc
- Nasjonal sikkerhetsmyndighets anbefalinger: https://nsm.no/fagomrader/digital-sikkerhet/kryptosikkerhet/kryptografiske-anbefalinger/

**Før publisering:** Kontroller originalarbeidene, hent direkte uttalelse fra NCSC og ekstern kryptografisk vurdering. Lean-bevisene er ikke kjørt av redaksjonen. Ikke framstill teoretisk forskning som et praktisk angrep. Illustrasjon: digitale signaturer, matematiske gitter, kvanteprosessorer og utskiftbare sikkerhetslag.
