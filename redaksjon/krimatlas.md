# Oslo U – Krimatlas

Eget løpende arbeidsspor under Oslo U i Paradisavisa. Første versjon og andre innholdsbolk 31. desember 2026.

## Formål og ramme

Kart og tidslinje over dokumenterte hendelser innenfor dagens Oslo, inkludert historiske Kristiania og Aker. Rammen er 1827–2026. Registeret har nå 50 hendelser i 48 saksforløp (42 tidligere + 8 nye hendelser); det er ikke full dekning av perioden. Tidligste hendelse er nå Torvslaget 17. mai 1829.

Hendelser har varig ID og caseId. Hendelsestid holdes adskilt fra rettsoppfølging i timeline og legal. Fremtidige artikler skal kobles til samme caseId, slik at en sak kan følges gjennom flere artikler uten å registrere hovedhendelsen på nytt.

## Publisert funksjon

krimatlas.html: kart som lastes ved valg, tidslinje, søk, årstall, periodeknapper, sakstype, saksstatus, delbare hendelseslenker og kilder inne i hver oppføring. Lesbar statisk oversikt hvis JavaScript eller datalasting feiler. Kart og liste bruker samme filtrerte utvalg. Samme kartposisjon samler flere hendelser.

## Kildepraksis

data/krimatlas.json er registeret. Lesedato følger hver kilde, og kildene er lenket per oppføring. Statusnotat viser hvilken tid kilden dokumenterer, og må ikke tolkes som automatisk oppdatert rettsstatus. Siktelse er ikke dom. Kunst som er gjenfunnet betyr ikke at straffesaken er avklart. Torgersen-sakens omstridte dom omtales eksplisitt.

Alle kartkoordinater er redaksjonelle, omtrentlige områdepunkter etter stedsbeskrivelser i kildene. De er ikke oppmålte eller verifiserte inngangsposisjoner. Moderne kartbakgrunn må ikke forveksles med historisk gatenett. Etterstad 1864 viser henrettelsesstedet, ikke drapsstedet. Deportasjonen 1942 er forfølgelse under okkupasjonen, ikke ordinær straffesak.

Kildeavvik: Norges Banks historikk daterer Høilands innbrudd til 1834–1835, mens Oslo byleksikons Bankplassen-artikkel oppgir 1835–1836. Vi følger Norges Bank og viser avviket. Grottefestens senere ankeutfall er ikke kontrollert. Flere oppføringer mangler egne registreringer av rettsoppgjørene.

## Neste produksjon

Prioriter hullene 1827–1833, 1865–1941 og 1943–1987. Finn flere tyverier, svindelsaker, smugling og nattelivssaker, slik at utvalget ikke bare preges av drap og terror. Kandidater må kildeundersøkes før publisering. Bruk Nasjonalbibliotekets åpne aviser, Oslo byarkiv, Digitalarkivet, museer og rettskilder. Miljøkilder kan gi spor og fortellinger, men dokumenterer ikke alene skyld.

Kontroller senere rettsoppfølging før status endres. Legg artikler, kildeavvik og rettelser til samme sak. Hendelsene er historiske utvalg, ikke dagens risikokart eller kriminalstatistikk.

## Kontroll

Kjør `node --test tests/krimatlas.test.mjs`. Kontroller også virkelig nettleser: tidslinje, søk, tomt resultat, tilbakeknapp, delbar lenke og kartlasting.

## Bolk 2

Seks nye oppføringer: Hans Jægers fengsling 1886, Albertine-beslaget 1886, spritslaget på Bygdøy 1923, Høyesteretts avgjørelse om Uten en tråd 1967, bankbokstyveriet 1978 og kunsttyveriet 1982. Kategorien Ytringsfrihet og sensur skiller kriminalisering av litteratur fra vold og tyveri. Jæger-markøren gjelder soning; Uten en tråd gjelder rettsoppgjøret. Albertine har bare byområdepunkt, fordi enkeltbeslag ikke er stedfestet.

Kildeavvik: Nasjonalarkivet skiller mellom Jægers 80 dager i byretten og 60 i Høyesterett; dette er ikke motstridende tall. For kunsttyveriet 1982 angir Journalen gjenfinning etter to år og VG etter tre; ikke fastsett eksakt gjenfinningsår uten ytterligere kontroll. Unngå å slå fast individuelle gjerningspersoner eller gruppetilknytning ut fra et senere intervju. Bankbokssaken har bare delvis registrert rettsoppfølging. Ingen verdianslag eller påstander om eiernes penger tas med.


## Bolk 3

Fem nye hendelser: Torvslaget 1829, Høilands rømning 1839, kjærlighetssvindelen fra Akersgata 1910–1911, Mykle-avgjørelsen 1958 og Sinnataggen-tyveriet 1992. Torvslaget er et myndighetsinngrep, ikke en påstand om straffeskyld hos folkemengden. Ingen skadetall fastsettes. Mykle og Grieg var allerede frifunnet for straff i byretten; Høyesterettsavgjørelsen gjelder forlagets anke over inndragning. Borgenstjernes senere ankeutfall er ikke kontrollert.

Høiland-punktene deler caseId hoiland-1834, men har ulike hendelses-ID-er. Samme sak-lenker viser de andre hendelsene i saksforløpet uten å gjøre alle hendelser til nye saker. Oppføringer og saksforløp må telles separat. Lenken åpner hele atlasperioden, slik at et aktivt årfilter ikke skjuler målhendelsen.


## Bolk 4 – 1. januar 2027

Fire nye oppføringer: Tønnesens rømning 1913, utpressingssaken som ble avdekket i 1932, Høyesteretts kjennelse i Listesaken 1979 og tyveriet av Brødre 1990. Kilder til disse fire ble lest 01.01.2027; eldre oppføringer beholder sine tidligere lesedatoer. Atlasrammen er fortsatt de 200 hele årene 1827–2026.

Utpressingssaken viser 1932 som avdekkings- og oppfølgingsår; starten i 1929 ligger i sakshistorien. Hotelladressen er ukjent og skal ikke utledes fra den generelle omtalen av møtesteder i Slottsparken eller Karl Johan. Ingen påstand om seksuallovbrudd hos fornærmede. Listesaken kartfestes som rettsavgjørelse, ikke på redaksjons- eller bostedsadresser. Brødre-punktet gjelder Oslo-tyveriet; funnstedet ved Nesodden ligger utenfor atlasområdet. Tønnesens faktiske rømning holdes adskilt fra fiksjonen om ham.


## Bolk 5 – 1. januar 2027

Fire nye hendelser: beruset lastebilkjøring med innbringelse i 1929, funnet av Edvard Rustad i 1934, Ekeberg-tyveriet i 1935 og kronjuveltyveriet på Plaza i 2012.

Lastebil- og Ekeberg-notisene er lest i Gamlebyen historielags gjengivelse, ikke i originale avisfaksimiler. Kilden oppgir Arbeideren 14.12.1929 (note 53) og Nationen 06.07.1935 (note 54). Avisdato er ikke lik eksakt hendelsesdato. Politiets innbringelse og pågripelse er ikke dom. Andre tidsangivelser i den lange historielagsartikkelen virker innbyrdes motstridende; de brukes ikke til nye oppføringer uten nærmere kontroll.

Rustad-punktet viser funnsted for bilen. Drapssted og gjerningsperson er ikke fastslått. Uoppklart-statusen viser til historikerens kilde fra 14.01.2024. Plaza-saken skiller hendelsesdatoen 10.10.2012 fra domsomtalen 03.04.2013. Ikke kall Ashantikongen Ghanas statsoverhode eller beskriv reisen som statsbesøk. Senere ankeutfall er ikke kontrollert.

Bilbanden 1933–1934 er foreløpig bare et researchspor. Hringariki 2/2016 ble funnet i søk, men hele PDF-en lot seg ikke lese i nettverktøyet. Ingen oppføring publiseres fra utdragene alene. Hullene 1936–1941 og 1943–1956 er fortsatt prioriterte.

## Bolk 6 – 1. januar 2027

Fire nye hendelser: brannen i Kongens gate 1903 med omtalt bot i 1904, Hovedøya-interneringen 1945–1946, Spareskillingsbank-ranet i 1950 og rockeopptøyene i 1956.

Kongens gate-punktet gjelder brannen; dødsfallene er ikke likestilt med den omtalte botens strafferettslige ansvarsomfang. Lokalhistoriewikis gjennomgang er lest, men ikke original dom eller avisfaksimiler. Hendelsen kan også høre hjemme i Ulykkesatlas; registrene må ikke summeres som uavhengige hendelser.

Hovedøya gjelder frihetsberøvelse uten dom. Kvinnene merkes ikke som lovbrytere. Oslo byleksikon dokumenterer oktober 1945–april 1946; tidligere internering på Ljanskollen holdes utenfor denne oppføringen. En annen kommunal forvaltningsplan opptrer i søk med juni som startdato på Hovedøya; den er ikke brukt som grunnlag. Perioden skal fortsatt kontrolleres mot leirarkivet ved fordypning.

Bankranet bygger på Aftenpostens åpne omtale av Ragnar Olsens lokalhistorie fra 25.05.2014. Eksakt dag, bankinngang og dommens detaljer er ikke dokumentert. Oslobilder ga katalogtreff, men oppslagene lot seg ikke åpne i researchverktøyet; ingen bilde eller nye faktapåstander er hentet derfra.

Rockeopptøyene bygger på Johanne Bergkvists arkivbaserte artikkel fra 2021. Ikke likestill dans eller deltakelse i folkemengden med lovbrudd; skill arrestasjon fra dom og synliggjør politi og presses rolle. Ingen musikk, filmklipp eller bilder er kopiert.

## Bolk 7 – 1. januar 2027

Fire nye hendelser fra byens musikk- og motkulturhistorie: jazzrazziaen vinteren 1967, Nisseberget natt til 1. mai 1978, Skippergata-okkupasjonen 1981–1982 og brannbombeangrepet under en konsert på Blitz i 1989.

Jazzrazziaen bygger på Steinar Kristiansens musikkhistoriske framstilling publisert av UiO. Trompeterens betingede dom må skilles fra de to andre musikernes frifinnelser. Ingen navn eller adresse utledes fra andre avsnitt i teksten; Club 7 er ikke registrert som åsted. Originale dommer er ikke lest.

Nisseberget bygger på Johanne Bergkvists historiske gjennomgang. Oppføringen har ingen påstand om felles skyld eller én arrangør for hele folkemengden. Senere opptøyer i 1979–1984 inngår ikke i samme hendelse. Ulike samtidige påstander om hendelsesforløp og maktbruk må behandles som kildeutsagn ved fordypning.

Skippergata-kildene dokumenterer perioden og avtalen om et ungdomshus; det er ingen påstand om straffedom. Bare Dagsavisens åpent synlige ingress og bildetekst er brukt. Abonnementsdelen er ikke lest. Eksakt sluttdato er ikke fastsatt; endYear 1982 sørger for at perioden kan finnes på begge sider av årsskiftet.

Blitz-angrepet i 1989 bygger på Lokalhistoriewikis omtale. Eksakt dato og rettsoppfølging mangler. Ikke slå hendelsen sammen med angrepene i 1994 og 1995, tilskriv den navngitte gjerningspersoner eller merk den som uoppklart uten nye kilder. Ingen bilder, film eller musikk er hentet.

## Bolk 8 – 1. januar 2027

Fire nye oppføringer fra atlasets første hundreår: brødtyveridommen 1863, lommeboktyveriet i Oscars gate med dom 1871, Gaustad-flukten i august 1889 og Diskontobankens disposisjoner vinteren 1898–1899.

Brød- og lommebokoppføringene bruker domsår fordi eksakt hendelsesdato ikke er oppgitt i biografiene. Brødtyveriets enkeltsted er ukjent. Oscars gate er et områdepunkt; datidens husnummer er ikke kontrollert mot historisk matrikkel. Ikke utled motiv eller utvid dommens omfang fra resten av personbiografien. Originale rettsprotokoller er ikke lest.

Gaustad-punktet gjelder bare rømningen 18.08.1889, med gjenpågripelse i sakshistorien. Rømningen i desember er ikke samme hendelse. Historiske pasientdiagnoser eller verdiladede beskrivelser videreføres ikke som moderne vurderinger. Ingen avdeling eller fluktvei stedfestes.

Diskontobanken: SSBs artikkel av Espen Søbye i Samfunnsspeilet 1/1999 beskriver de undersøkte bankdisposisjonene og en dom mot banksjef Arntzen. SSB oppgir 20 dagers fengsel på vann og brød; Lokalhistoriewiki oppgir 28 med blant annet SSB som referanse. Avviket er ikke løst, og domsdato og lovgrunnlag er ikke kontrollert. Perioden 1898–1899 gjelder disposisjonene, ikke tidspunktet for den senere dommen. Hele Kristianiakrakket skal ikke registreres som én straffbar handling, og konkurs alene skal ikke merkes som kriminalitet. Bankens lokaler er ikke presist kartfestet.

## Stedskontroll – Borgenstjerne, 1. januar 2027

Sammenligning av NBs åpne podkastmanus og Gunnar Bolstads åpne artikkel i VårtOslo avdekket ulike opplysninger: NB oppgir Akersgata 37 og høsten 1910, Bolstad 73 B og 1911. Butikkens tidligere områdebetegnelse er erstattet med et uttrykkelig usikkert gatepunkt. Koordinaten beholdes som generelt Akersgata-punkt, ikke verifisert butikkadresse. Ingen ny hendelse er opprettet; varig ID og søkeperioden 1910–1911 beholdes. Startåret i sakshistorien viser begge opplysninger.

Neste kontroll er historiske adressebøker og samtidige avisfaksimiler. Ingen av de motstridende husnumrene velges før det finnes bedre dokumentasjon. Dommen i januar 1912 står fortsatt som separat rettsoppfølging. Antall er uendret: 42 hendelser i 41 saksforløp.

## Storbolk – 2. januar 2027

Åtte nye hendelser: Thrane til Botsfengselet 1855, Meinertz-affæren 1859, Onsumslaget 1878, aulabrannen og studentaksjonen 1943, moskébombingen 1985, kapellbrannen 1992 og Nygaard-attentatet 1993. Kildenes lesedato er 02.01.2027. Historiske kildeutsagn holdes adskilt fra dagens saksstatus.

Universitetshendelsene deler caseId universitetet-1943 som historisk forløp. Dette tilskriver ikke de arresterte studentene ansvar for brannen. Aulabrannens gjerningsansvar og motiv er usikkert i den brukte SNL-kilden. Thrane-punktet viser soning i 1855, ikke arrestasjon eller historisk høyesterettsadresse. Meinertz har bare kjent gate; Onsumspunktet viser første samlingsområde, ikke hele Kampen-konflikten. Alle kartpunkter er omtrentlige.

Moskébombingen er omtalt i en offentlig handlingsplan; dommen er ikke gjennomgått. Holmenkollen-kilden LB-1998-883 er sivil erstatningsrett, ikke en ny straffedom. Nygaards henleggelse fra våren 2024 kan ikke stå som siste registrerte status: Forleggerforeningen omtaler omgjøring og videre etterforskning i august 2024. Senere etterforskningsutfall er ikke registrert. Privat åsted får bare bypunkt.

Ingen bilder, lyd eller film kopieres. Det er fortsatt store kronologiske og geografiske hull. Renoir-tyveri i Oslo 1985 ble ikke dokumentert og er ikke lagt inn; Paris-kuppet samme år skal ikke blandes inn.

### Dekningskontroll etter storbolken

Oppføringene telles etter startår, slik at én periode ikke dobbelttelles. Dette er produksjonsdekning, ikke kriminalstatistikk.

| Periode | Registrerte hendelser |
|---|---:|
| 1827–1851 | 3 |
| 1852–1876 | 5 |
| 1877–1901 | 5 |
| 1902–1926 | 4 |
| 1927–1951 | 9 |
| 1952–1976 | 5 |
| 1977–2001 | 13 |
| 2002–2026 | 6 |

Alle 42 tidligere oppføringer er bevart. Neste eldre kildearbeid bør særlig prioritere 1827–1851 og 1902–1926, samt stedfeste bypunkter uten å velge mellom motstridende adresser uten dokumentasjon.
