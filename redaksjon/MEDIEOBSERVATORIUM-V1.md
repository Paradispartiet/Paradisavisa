# Medieobservatoriet V1 – metodepilot
Tre separate, manuelle rubrikker med til sammen 34 kriterier. Ikke en automatisk semantisk modell. Klisjémeteret står uendret. Artikkelmetadata er klargjort for senere felles arkiv, men V1 lagrer eller eksporterer ikke data.

## Metode
Enheten er en tydelig avgrenset tekststemme: redaksjonell tekst, sitat eller overskrift. 0 betyr vurdert uten påvist forekomst, 1 avgrenset, 2 vesentlig eller gjennomgående, 3 dominerende. Ukjent er null og skal ikke behandles som fravær. Indeksen er 100 × summen / (3 × antall kriterier), avrundet, bare ved full vurdering. Lik vekting er et eksplisitt pilotvalg, ikke empirisk kalibrert. Ordrett belegg og faglig begrunnelse kreves for positive vurderinger. Tekstbelegget beviser ikke at begrunnelsen er riktig. Ingen slutning om faktisk bevisst eller ubevisst motiv. Religiøst språk, politisk ståsted, legitim maktkritikk og dokumentert samordning er ikke i seg selv propaganda eller konspirasjon. Vurder sitater, negasjon, ironi, sjanger og kontekst.

## Pilot før publisering av statistikk
Forhåndsdefiner utvalg på tvers av etablerte og alternative medier: VG, Dagbladet, Aftenposten, Klassekampen, Dagens Næringsliv, Document.no, Steigan.no, iNyheter og Paradisavisa. Ingen antatte skårer per medium. Skill leder/kommentar fra nyhet; sammenlign tilsvarende sjanger og tidsrom. Registrer utvalgsregel, dato, originaladresse, forfatter, faktisk tilgang og manglende materiale; ingen betalingsmuromgåelse. Dobbeltkod et pilotutvalg, vurder uenighet per kriterium, revider rubrikken før rangering. Hold påstander om kildegrunnlag adskilt fra hvorvidt de faktisk er sanne. For kriterier som trenger ekstern kildekontroll: ikke vurdert før kontroll. Første versjon har ingen ekstern verifikasjon, tekstimport, automatisk scoring, varig arkiv eller faktiske artikkelmålinger.

## Test
node tests/medieobservatorium.test.cjs
