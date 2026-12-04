# Maskinene som utfordrer internetts låser

**VITENSKAP / TEKNOLOGI · REDAKSJONELT UTKAST – IKKE PUBLISERT**  
**Oppdatert 4. desember 2026**

**Ingress:** KI-assistert matematisk forskning utfordrer deler av teorien bak framtidens sikkerhetssystemer. Men et teoretisk gjennombrudd er ikke det samme som et praktisk sikkerhetsbrudd.

Anthropic offentliggjorde fire forskningsarbeider om gitterbasert kryptografi 30. november. Ifølge selskapets forskningsarkiv ble resultatene oppdaget av en intern Claude-modell, og formaliseringen i Lean 4 ble skrevet av KI-modeller. Britiske NCSC vurderer at arbeidet ikke utgjør en praktisk trussel mot ML-KEM og ML-DSA. Det interessante er hvordan nye matematiske metoder kan endre framtidige sikkerhetsvurderinger.

## Samfunnets usynlige infrastruktur

Kryptografi beskytter ikke bare hemmelig informasjon. Den muliggjør også autentisering, digitale signaturer og kontroll av at informasjon ikke er endret. Banker, offentlige tjenester og kommunikasjon er avhengige av disse egenskapene.

RSA er et kjent eksempel på kryptografi knyttet til vanskeligheten ved faktorisering av store tall. Gitterbaserte metoder bygger på andre matematiske problemer. I et todimensjonalt gitter er det lett å finne et nærliggende punkt; tilsvarende problemer i svært mange dimensjoner kan være langt vanskeligere.

Tenk på en sikker nettforbindelse: nøkkelutvekslingen etablerer en felles hemmelighet, symmetrisk kryptering beskytter selve dataene, og digitale signaturer bidrar til å kontrollere identitet og integritet. ML-KEM er laget for den første oppgaven, ML-DSA og SLH-DSA for signaturer. En svakhet i én algoritme er derfor ikke automatisk et brudd i alle sikkerhetslag.

## Kvantedatamaskiner og postkvantekryptografi

Shors algoritme fra 1994 viste hvordan en tilstrekkelig kraftig kvantedatamaskin i prinsippet kan løse problemer som ligger bak RSA og elliptisk kurve-kryptografi. Dette er ikke en generell påstand om at kvantedatamaskiner løser alle problemer raskere.

NIST standardiserte i 2024 ML-KEM for innkapsling av kryptografiske nøkler, ML-DSA for signaturer og SLH-DSA for hashbaserte signaturer. De to første bygger på gitterbasert matematikk.

Den nye forskningen omfatter en teoretisk kvantebasert angrepsmetode for visse problemer i strukturerte gitter. I sin foreløpige vurdering 30. november forklarer Cryptography Incident Review Group (CIRG) at metoden gir bedre skalering når dimensjonen i de strukturerte komponentene vokser. Ved parameterne i ML-KEM og ML-DSA krever den derimot vesentlig mer beregning enn tidligere kjente angrep, som også er utenfor praktisk rekkevidde.

Dette er ikke det samme som at all gitterbasert kryptografi er svekket. CIRG peker også på at andre resultater gir teoretisk støtte til sikkerheten i systemer basert på ustrukturerte gitter. Fagmiljøet etterlyser videre forskning på om den nye metoden kan forbedres slik at den blir relevant ved praktiske parameterstørrelser.

Britiske NCSC bekreftet 1. desember at rådene om overgang til postkvantekryptografi er uendret. For britiske virksomheter er 2031 fortsatt en viktig milepæl for høyt prioriterte systemer. Dette er en britisk anbefaling, ikke en generell norsk lovfrist.

Forskjellen mellom teoretisk skalering og en praktisk trussel er avgjørende. CIRGs foreløpige vurdering sier at den nye metoden selv under gunstige antakelser ville kreve langt mer enn 2 opphøyd i 1000 kvanteoperasjoner for de minste standardiserte parameterkombinasjonene. Det er en illustrasjon av beregningskostnaden, ikke et målt angrep, en tidsprognose eller en ny sikkerhetsgaranti. Samtidig oppfordrer forskerne til å utvikle flere standarder med ulike matematiske grunnlag.

## Hva betyr dette for sikkerheten?

Ingen av de omtalte resultatene viser at nettbanker er knekket. RSA, AES og elliptisk kurve-kryptografi er ikke direkte berørt av den aktuelle gitterforskningen; det betyr ikke at de er immune mot andre trusler.

Informasjon som samles inn i kryptert form i dag, kan i noen tilfeller forsøkes dekryptert senere. Derfor bør organisasjoner kartlegge hvor lenge informasjonen må beskyttes, hvilke algoritmer som brukes, og hvilke leverandører som må bidra ved en oppgradering.

Amerikanske NSA anbefalte 2. desember en raskere overgang til postkvantekryptografi for nasjonale sikkerhetssystemer. Dette er en bred beredskapsanbefaling, ikke en bekreftelse på at Anthropics gitterforskning har knekket dagens standarder. I Norge anbefaler NSM at virksomheter kartlegger kryptografien de bruker, planlegger overgangen til kvanteresistente løsninger og forbereder utskifting av algoritmer.

NSAs uttalelse 2. desember omtaler også nylig rapporterte funn fra KI-selskaper som berører kryptografi i bruk, uten å identifisere de konkrete funnene i pressemeldingen. Det er derfor ikke grunnlag for å slå fast at advarselen gjelder nettopp Anthropics fire gitterarbeider. NCSC understreket samme dag behovet for handling etter sin eksisterende tidsplan: kartlegging og plan innen 2028, de viktigste tiltakene innen 2031 og full overgang som mål i 2035. Dette er britiske milepæler, ikke norske lovkrav. Utstyr som har lang levetid og vanskelig oppdaterbar fastvare kan kreve tidlig planlegging.

## Utskiftbare låser

Kryptografisk smidighet innebærer at sikkerhetsmetoder kan erstattes uten å bygge hele systemet på nytt. Hybride løsninger kan kombinere metoder, men må designes og vurderes faglig. Det er ikke tilstrekkelig å legge sammen tilfeldige algoritmer.

Saken reiser også et spørsmål om teknologisk makt. Dersom noen få selskaper får tilgang til KI-systemer som gjør avanserte matematiske oppdagelser, blir åpen forskning, ansvarlig offentliggjøring og uavhengig faglig kontroll særlig viktig. Formelle bevisverktøy gjør deler av matematikken maskinelt etterprøvbar, men erstatter ikke vurderingen av hvordan en matematisk modell svarer til virkelige systemer.

### Kilder
- Anthropics forskningsarkiv: https://github.com/anthropics/formal-math/blob/main/lattices/README.md
- NISTs postkvanteprogram: https://csrc.nist.gov/Projects/Post-Quantum-Cryptography
- NCSC-vurdering omtalt av ITPro 2. desember: https://www.itpro.com/cybersecurity/encryption/anthropic-research-does-not-threaten-post-quantum-cryptography-says-ncsc
- Nasjonal sikkerhetsmyndighets anbefalinger: https://nsm.no/regelverk-og-hjelp/veiledere-og-handboker/kryptografiske-anbefalinger-en-veileder-fra-nsm
- NCSC, original uttalelse 1. desember: https://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research
- CIRG, uavhengig foreløpig fagvurdering 30. november: https://cirg.org/statements/1/
- Peter W. Shor, originalpublikasjon, 1994: https://doi.org/10.1109/SFCS.1994.365700
- NSA, anbefaling for nasjonale sikkerhetssystemer, 2. desember 2026: https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/
- NIST, FIPS 203: https://csrc.nist.gov/pubs/fips/203/final
- NIST, standardene fra 2024: https://csrc.nist.gov/News/2024/postquantum-cryptography-fips-approved/
- NCSC, 2. desember: https://www.ncsc.gov.uk/news/ncsc-advises-urgent-action-on-migration-to-post-quantum-cryptography
- NCSC, migrasjonstidsplan: https://www.ncsc.gov.uk/guidance/pqc-migration-timelines

**Før publisering:** Hovedpåstandene er kontrollert 3. desember mot Anthropics forskningsarkiv, CIRG, NCSC, NIST, NSA, NSM og Shors originalpublikasjon. Redaksjonen har ikke selv kjørt Lean-bevisene eller reprodusert ressursberegningene. CIRGs vurdering er foreløpig. Endelig hovedbilde, visuell kontroll og eksplisitt redaksjonell godkjenning gjenstår.
