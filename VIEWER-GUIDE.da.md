# Open Genealogy Viewer-vejledning

Denne vejledning gennemgår de vigtigste funktioner i Open Genealogy Viewer til genealogiske projekter.

## Åbn et projekt eller prøv et eksempel

Brug **Projekt / eksempler…** til at starte et tomt projekt eller indlæse et eksempel. Eksemplerne omfatter engelske og polske feltnavne, brugerdefinerede nøgler og et eksempel importeret fra GEDCOM.

Du kan også oprette et direkte link til et eksempel, en post og en Viewer-visning. Parameteren `sample` indlæser et indbygget eksempel; `individual`, `family` eller `source` vælger en post; og `view` åbner en visualisering. Post-id'er fungerer både med og uden de omgivende `@`-tegn.

For eksempel åbner `?sample=en-timeline&individual=I-T1&view=timeline` en persons tidslinje; `?sample=en-source-network&source=S1&view=source-network` åbner kildenetværket omkring en kilde; og `?sample=en-gedcom&individual=I1604&view=map` åbner kortet for den valgte person, hvis gyldige koordinater findes. Brug `view=tree` med en Individual- eller Family-post for at åbne stamtræet.

Understøttede visninger er `tree`, `timeline`, `source-network` og `map`. Den ønskede visning åbnes først, når eksemplet er indlæst, og posten er kontrolleret. Manglende eller inkompatible poster/visninger giver en statusmeddelelse. Eksisterende links med `sample` + `individual` fungerer fortsat.

## Vælg et farvetema

Åbn **Projektkonfiguration**, og vælg Greens-n-Roses, Arboreal eller Meadow under **Farvetema**. Meadow har en lys, næsten hvid grænseflade og blå, koral- og gule farver i stamtræet. Viewer følger automatisk browserens eller operativsystemets lys-/mørkepræference; der er ingen separat kontakt til udseendet. Det valgte tema gemmes i denne browser.

## Arbejd med poster

Viewer viser posterne i projektet. Vælg en post for at se dens detaljer og følge links til relaterede poster. Gem hver person, familie og kilde som en separat post, og forbind dem med referencer.

Når du tilføjer en post, forsøger Viewer at fortsætte det id-mønster, der allerede bruges til denne type. Den tæller fra det højeste eksisterende nummer, ikke fra antallet af poster. Det fungerer med id'er importeret fra GEDCOM og genkendelige YAML-konventioner. Hvis mønsteret ikke kan bestemmes pålideligt, bruges GEDCOM-inspirerede præfikser som `@I1@` for personer og `@F1@` for familier. Eksisterende id'er og referencer omskrives aldrig.

## Forstå feltnavne

Ordbogen giver læsbare etiketter og organiserer felter til visning. Feltnøglen er stadig dataidentifikatoren: Hvis etiketten ændres, omdøbes den gemte nøgle ikke. Brugerdefinerede nøgler er tilladt; føj dem til ordbogen for at give dem en tydelig etiket eller organisere dem.

## Vis en billedtekst under et portræt

Konfigurer `@meta@.image_field` for at vælge portrætfeltet. Hvis posten også har en billedtekst eller fotokreditering, skal `@meta@.image_caption` sættes til navnet på dette felt (for eksempel `obje_titl`). Værdien vises med kursiv under portrættet på detaljekortet. Indstillingen ændrer ikke den gemte værdi og vises ikke i træets noder.

## Vælg hvilke navne der vises

En Individual-post kan gemme flere navnevarianter. Viewer bruger indstillingerne for navnevisning i `@meta@` til at vælge personens titel og navnet i referencer. En ændring af indstillingen omskriver ikke de registrerede navne. Se [Navnevisning](specs/NAME-DISPLAY.md) for eksempler, herunder to ægteskaber, hvor det ene bruger et familienavn, og det andet bruger navnet fra den tilknyttede Individual-post.

## Udforsk stamtræet

Åbn trævisningen. Vælg en node for at fokusere på posten; brug kontrollerne for aner, efterkommere og generationer til at ændre, hvor meget af familien der vises. Brug zoom og panorering til at bevæge dig rundt i grafen. Træet viser relationer, der allerede findes i Family-poster; det opfinder ikke manglende relationer. Se [Trævisning](specs/TREE-VIEW.md) for konfiguration.

## Udforsk kildeforbindelser

Vælg en Source-post, og åbn træhandlingen for at se **Kildenetværk**. Grafen forbinder kilden med de personer og familier, der henviser til den. Vælg en forbundet person eller familie for at centrere grafen på posten igen og udforske dens øvrige kildeforbindelser. Når oplysningerne findes, viser forbindelsesdetaljerne hændelsen eller den gentagne gruppe, hvor kilden citeres. Kildenetværket er skrivebeskyttet: Det viser eksisterende referencer og tilføjer, ændrer eller udleder ikke genealogiske data.

## Udforsk en persons tidslinje

Åbn et Individual-kort, og vælg **Vis tidslinje**. SVG-tidslinjen samler personens konfigurerede datoer, ægteskaber og skilsmisser fra tilknyttede Family-poster, børns fødsler samt dødsfald for ægtefæller og børn, der er knyttet gennem familierne. En ægtefælles fødsel forbliver på ægtefællens egen tidslinje. Et barns dødsfald vises kun, hvis det ligger inden for den valgte forælders kendte levetid, inklusive grænserne; en ukendt fødsels- eller dødsgrænse for forælderen betragtes som åben. Relaterede personer vises kun én gang, også hvis de optræder i flere tilknyttede familier.

Ekstra datofelter kan konfigureres under `@meta@.tree.individual.additional_dates`. Brug `event_label` til en fast etiket eller `event_field` til at hente etiketten fra samme hændelsesforekomst. Punktstier som `resi.date` angiver gentagne indlejrede grupper. Hver forekomst bevarer sine egne detaljer og bruger ordbogens etiketter.

Træk for at panorere, og brug musehjulet eller zoomknapperne. Tidslinjen tilpasses det tilgængelige område, når den åbnes; nulstillingsikonet tilpasser den igen. Vælg en hændelse for at se dens detaljer og åbne en relateret person. Tidslinjen er skrivebeskyttet og opretter eller ændrer ikke genealogiske fakta. Se [Konfiguration af persontidslinje](specs/TREE-VIEW.md#person-timeline), og prøv [tidslinjeeksemplet](samples/sample-en-person-timeline.ogf.yaml).

## Gem og eksportér

Når en Individual-post er valgt, skal du bruge **Forfædrerapport PDF** i menuen Eksportér for at oprette en liggende A4-rapport. Den begynder med personen, følger konfigurerede Family-poster gennem kendte forfædregenerationer og omfatter kun probandens søskende. Senere generationer indeholder kun direkte aner; anerens søskende udelades. Det sidste afsnit gengiver de relevante Family-poster som tekst og tegner ikke et familiediagram. Brug browserens udskriftsdialog til at udskrive eller vælge **Gem som PDF**.

Rapporten indlejrer tilgængelige portrætter før udskriftsvisningen åbnes, også billeder fra en lokal mediemappe. Hvert personkort reserverer samme portrætkolonne, selv når der ikke findes et billede, så teksten begynder samme sted. En billedtekst under portrættet gentages ikke i datadetaljerne. Rapporttekster, herunder generationsoverskrifter, følger det valgte Viewer-sprog. Probandens ægtefæller medtages som relaterede personkort. Navigation mellem forældre, ægtefæller og børn følger GEDCOM/OGF-relationsmodellen: links fra personkort går til den relevante Family-post, aldrig direkte fra Individual til Individual. Feltværdier bruger de samme valgetiketter som Viewer-kortene; feltetiketter er venstrejusterede, og post-id'er vises ikke. Et søskendeantal angiver, hvor mange der vises af det kendte samlede antal. Hver udskriftsside grupperer et eller to komplette kort; et kort flyttes til næste side i stedet for at blive delt, hvis det kan være helt.

Menuen **YAML** bruges til at redigere YAML i Viewer, åbne en YAML-fil fra computeren eller hente hele projektet. Brug **Eksportér træ** til PDF; SVG findes fortsat under avancerede eksportformater.

Træet kan også eksporteres som SVG eller klargøres til PDF-udskrift:
- **SVG** eksporterer det viste træ som vektorgrafik uden fotografier. Funktionen findes under **Avancerede eksportformater**.
- **PDF** åbner et udskriftslayout. Vælg **Udskriv → Gem som PDF** i browseren. A4 til A0, stående eller liggende, understøttes med to skaleringstilstande: **Tilpas til én side** formindsker hele træet til ét ark; **Faktisk størrelse** bevarer skalaen og fordeler træet på flere sider efter behov.

For en ren PDF skal du vælge samme papirformat og retning i udskriftsdialogen og slå sidehoveder og sidefødder fra. Kontrollér PDF'en før den sendes til trykkeriet, især ved store træer med fotografier.

## Lær at skrive genealogiske data

Besøg [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) for en trinvis introduktion til person- og familieregistre, datoer, kilder, fotografier og komplette YAML-eksempler.

Knappen **Åbn YAML for aktuelt eksempel** åbner den faktiske fil bag det valgte eksempel. Den separate **YAML**-menu kan redigere eller hente projektet, der aktuelt ligger i hukommelsen. Du kan også åbne eksemplerne [engelsk](samples/sample-en.ogf.yaml), [afledt af GEDCOM](samples/sample-en-from-gedcom.ogf.yaml), [polsk](samples/sample-pl.ogf.yaml), [gentagne grupper](samples/sample-en-repeated-events.ogf.yaml), [tidslinje](samples/sample-en-person-timeline.ogf.yaml), [navnehistorik ved ægteskaber](samples/sample-en-marriage-name-history.ogf.yaml) og [navnetraditioner](samples/sample-en-naming-traditions.ogf.yaml). Eksemplet viser også en mand, der tager sin kones efternavn (Jack White), samt Jacqueline Kennedy Onassis, der bruger forskellige kontekstuelle navne i to ægteskaber.

## Teknisk dokumentation

- [OGF-specifikation](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — reglerne for dataformatet.
- [GEDCOM-importvejledning](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — hvordan importerede GEDCOM-oplysninger bevares, herunder gentagne strukturer.
- [Trævisning](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — konfiguration og funktion.
- [Navnevisning](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — navnevarianter og visningsindstillinger.

## Del en person

Brug deleikonet på et Individual-kort til at kopiere et link til personen. Hvis posten tilhører et indbygget eksempel, åbner linket eksemplet og vælger automatisk personen.

I dit eget projekt indeholder linket personens post-id. Send også OGF-YAML-filen; modtageren kan åbne linket, indlæse filen, og Viewer vælger den angivne person. YAML-dataene uploades ikke og er ikke inkluderet i linket.
