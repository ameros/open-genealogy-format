# Open Genealogy Viewer-veiledning

Denne veiledningen beskriver hovedfunksjonene i Open Genealogy Viewer for arbeid med slektsprosjekter.

## Åpne et prosjekt eller prøve et eksempel

Bruk **Prosjekt / eksempler…** for å starte et tomt prosjekt eller laste inn et eksempel. Eksemplene inneholder engelske og polske feltnavn, egendefinerte nøkler og et eksempel importert fra GEDCOM.

Du kan også lage en direkte lenke til et eksempel, en post og en Viewer-visning. Parameteren `sample` laster et innebygd eksempel; `individual`, `family` eller `source` velger en post; og `view` åpner en visualisering. Post-ID-er fungerer både med og uten de omsluttende `@`-tegnene.

For eksempel åpner `?sample=en-timeline&individual=I-T1&view=timeline` tidslinjen til en person; `?sample=en-source-network&source=S1&view=source-network` åpner kildenettverket rundt en kilde; og `?sample=en-gedcom&individual=I1604&view=map` åpner kartet for den valgte personen hvis gyldige koordinater finnes. Bruk `view=tree` med en Individual- eller Family-post for å åpne slektstreet.

Støttede visninger er `tree`, `timeline`, `source-network` og `map`. Den ønskede visningen åpnes først etter at eksemplet er lastet og posten er kontrollert. Manglende eller inkompatible poster/visninger gir en statusmelding. Eksisterende lenker med `sample` + `individual` fortsetter å fungere.

## Velge et fargetema

Åpne **Prosjektkonfigurasjon** og velg Greens-n-Roses, Arboreal eller Meadow under **Fargetema**. Meadow har et lyst, nesten hvitt grensesnitt og blå, korall- og gulfarger i slektstreet. Viewer følger automatisk nettleserens eller operativsystemets lys-/mørk-preferanse; det finnes ingen egen bryter for utseende. Det valgte temaet lagres i denne nettleseren.

## Arbeide med poster

Viewer viser postene i prosjektet. Velg en post for å se detaljene og følge lenker til relaterte poster. Hold hver person, familie og kilde i en egen post, og koble dem sammen med referanser.

Når du legger til en post, prøver Viewer å fortsette ID-mønsteret som allerede brukes for denne typen. Den teller fra det høyeste eksisterende nummeret, ikke fra antall poster. Dette fungerer med ID-er importert fra GEDCOM og gjenkjennelige YAML-konvensjoner. Hvis mønsteret ikke kan fastslås pålitelig, brukes GEDCOM-inspirerte prefikser, for eksempel `@I1@` for personer og `@F1@` for familier. Eksisterende ID-er og referanser skrives aldri om.

## Forstå feltnavn

Ordboken gir lesbare etiketter og organiserer feltene for visning. Feltnøkkelen er fortsatt dataidentifikatoren: Hvis etiketten endres, får ikke den lagrede nøkkelen nytt navn. Egendefinerte nøkler er tillatt; legg dem til i ordboken hvis du vil gi dem en tydelig etikett eller organisere dem.

## Vise en bildetekst under et portrett

Konfigurer `@meta@.image_field` for å velge portrettfeltet. Hvis posten også har en bildetekst eller fotokreditering, setter du `@meta@.image_caption` til navnet på dette feltet (for eksempel `obje_titl`). Verdien vises i kursiv under portrettet på detaljkortet. Innstillingen endrer ikke den lagrede verdien og vises ikke i trenoder.

## Velge hvilke navn som vises

En Individual-post kan lagre flere navnevarianter. Viewer bruker innstillingene for navnevisning i `@meta@` til å velge personens tittel og navnet som vises i referanser. Endringen skriver ikke om de registrerte navnene. Se [Navnevisning](specs/NAME-DISPLAY.md) for eksempler, blant annet to ekteskap der det ene bruker et familienavn og det andre faller tilbake på navnet i den tilknyttede Individual-posten.

## Utforske slektstreet

Åpne trevisningen. Velg en node for å fokusere på posten; bruk kontrollene for forfedre, etterkommere og generasjoner for å endre hvor mye av familien som vises. Bruk zoom og panorering for å bevege deg i grafen. Treet viser relasjoner som allerede finnes i Family-postene; det finner ikke opp manglende relasjoner. Se [Trevisning](specs/TREE-VIEW.md) for konfigurasjon.

## Utforske kildeforbindelser

Velg en Source-post og åpne trehandlingen for å vise **Kildenettverk**. Grafen kobler kilden til personene og familiene som henviser til den. Velg en tilkoblet person eller familie for å sentrere grafen på nytt og utforske flere kildeforbindelser. Når informasjonen finnes, viser forbindelsesdetaljene hendelsen eller den gjentatte gruppen der kilden er sitert. Kildenettverket er skrivebeskyttet: Det viser eksisterende referanser og legger ikke til, endrer eller utleder slektsdata.

## Utforske en persons tidslinje

Åpne et Individual-kort og velg **Vis tidslinje**. SVG-tidslinjen samler personens konfigurerte datoer, ekteskap og skilsmisser fra tilknyttede Family-poster, barns fødsler og dødsfall for ektefeller og barn som er knyttet gjennom disse familiene. En ektefelles fødsel forblir på ektefellens egen tidslinje. Et barns dødsfall vises bare hvis det ligger innenfor den valgte forelderens kjente levetid, inkludert grensene; ukjent fødsels- eller dødsgrense for forelderen regnes som åpen. Relaterte personer vises bare én gang selv om de finnes i flere tilknyttede familier.

Ekstra datofelt konfigureres under `@meta@.tree.individual.additional_dates`. Bruk `event_label` for en fast etikett eller `event_field` for å hente etiketten fra samme hendelsesforekomst. Punktstier som `resi.date` viser til gjentatte nestede grupper. Hver forekomst beholder sine egne detaljer og bruker ordboketikettene.

Dra for å panorere og bruk musehjulet eller zoomknappene. Tidslinjen tilpasses tilgjengelig plass når den åpnes; bruk tilbakestillingsikonet for å tilpasse den på nytt. Velg en hendelse for å se detaljer og åpne en relatert person. Tidslinjen er skrivebeskyttet og oppretter eller endrer ikke slektsfakta. Se [Konfigurasjon av persontidslinje](specs/TREE-VIEW.md#person-timeline) og prøv [tidslinjeeksemplet](samples/sample-en-person-timeline.ogf.yaml).

## Lagre og eksportere

Når en Individual-post er valgt, bruker du **Forfedrerapport PDF** i Eksporter-menyen for å lage en liggende A4-rapport. Den starter med personen, følger konfigurerte Family-poster gjennom kjente forfedregenerasjoner og inkluderer bare probandens søsken. Senere generasjoner inneholder bare direkte forfedre; forfedrenes søsken utelates. Den siste delen gjengir relevante Family-poster som tekst og tegner ikke et familiediagram. Bruk nettleserens utskriftsdialog for å skrive ut eller velge **Lagre som PDF**.

Rapporten bygger inn tilgjengelige portretter før utskriftsvisningen åpnes, også bilder fra en lokal mediemappe. Hvert personkort reserverer samme portrettkolonne selv når et bilde mangler, slik at teksten starter på samme sted. En bildetekst under portrettet gjentas ikke i datadetaljene. Rapporttekst, inkludert generasjonsoverskrifter, følger valgt Viewer-språk. Probandens ektefeller tas med som relaterte personkort. Navigering mellom foreldre, ektefeller og barn følger GEDCOM/OGF-relasjonsmodellen: lenker fra personkort går til den aktuelle Family-posten, aldri direkte fra Individual til Individual. Feltverdier bruker de samme valgtekstene som Viewer-kortene; feltetiketter er venstrejustert og post-ID-er vises ikke. Et søskentall angir hvor mange søsken som vises av det kjente totalantallet. Hver utskriftsside grupperer ett eller to komplette kort; et kort flyttes til neste side i stedet for å deles når det får plass i sin helhet.

**YAML**-menyen lar deg redigere YAML i Viewer, åpne en YAML-fil fra datamaskinen eller laste ned hele prosjektet. Bruk **Eksporter tre** for PDF; SVG er fortsatt tilgjengelig under avanserte eksportformater.

Treet kan også eksporteres som SVG eller klargjøres for PDF-utskrift:
- **SVG** eksporterer det viste treet som vektorgrafikk uten fotografier. Det finnes under **Avanserte eksportformater**.
- **PDF** åpner et utskriftsoppsett. Velg **Skriv ut → Lagre som PDF** i nettleseren. A4 til A0, stående eller liggende, støttes med to skaleringsmoduser: **Tilpass til én side** krymper hele treet til ett ark; **Faktisk størrelse** beholder den opprinnelige skalaen og fordeler treet over flere sider ved behov.

For en ryddig PDF velger du samme papirstørrelse og retning i utskriftsdialogen og slår av topp- og bunntekst. Kontroller PDF-en før du sender den til trykkeriet, særlig for store trær med fotografier.

## Lære å skrive slektsdata

Besøk [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) for en trinnvis introduksjon til person- og familieregistre, datoer, kilder, fotografier og komplette YAML-eksempler.

Knappen **Åpne YAML for gjeldende eksempel** åpner den faktiske filen bak det valgte eksemplet. Den separate **YAML**-menyen lar deg redigere eller laste ned prosjektet som ligger i minnet. Du kan også åpne eksemplene [engelsk](samples/sample-en.ogf.yaml), [GEDCOM-avledet](samples/sample-en-from-gedcom.ogf.yaml), [polsk](samples/sample-pl.ogf.yaml), [gjentatte grupper](samples/sample-en-repeated-events.ogf.yaml), [tidslinje](samples/sample-en-person-timeline.ogf.yaml), [navnehistorikk i ekteskap](samples/sample-en-marriage-name-history.ogf.yaml) og [navnetradisjoner](samples/sample-en-naming-traditions.ogf.yaml). Eksemplet viser også en ektemann som tar konas etternavn (Jack White), og Jacqueline Kennedy Onassis som bruker ulike kontekstuelle navn i to ekteskap.

## Teknisk dokumentasjon

- [OGF-spesifikasjon](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — reglene for dataformatet.
- [GEDCOM-importveiledning](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — hvordan importert GEDCOM-informasjon bevares, også gjentatte strukturer.
- [Trevisning](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — konfigurasjon og virkemåte.
- [Navnevisning](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — navnevarianter og visningsinnstillinger.

## Dele en person

Bruk deleikonet på et Individual-kort for å kopiere en lenke til personen. Hvis posten tilhører et innebygd eksempel, åpner lenken eksemplet og velger personen automatisk.

I et eget prosjekt inneholder lenken personens post-ID. Send også OGF-YAML-filen; mottakeren kan åpne lenken, laste inn YAML-filen, og Viewer velger personen som er angitt. YAML-dataene lastes ikke opp og er ikke inkludert i lenken.
