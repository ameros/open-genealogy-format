# Open Genealogy Viewer-guide

Den här guiden beskriver de viktigaste funktionerna i Open Genealogy Viewer för arbete med släktforskningsprojekt.

## Öppna ett projekt eller prova ett exempel

Använd **Projekt / exempel…** för att starta ett tomt projekt eller läsa in ett exempel. Exemplen innehåller engelska och polska fältnamn, egna nycklar och ett exempel som importerats från GEDCOM.

Du kan också skapa en direktlänk till ett exempel, en post och en Viewer-vy. Parametern `sample` läser in ett inbyggt exempel; `individual`, `family` eller `source` väljer en post; och `view` öppnar en visualisering. Post-ID:n fungerar både med och utan de omgivande tecknen `@`.

Till exempel öppnar `?sample=en-timeline&individual=I-T1&view=timeline` en persons tidslinje; `?sample=en-source-network&source=S1&view=source-network` öppnar källnätverket kring en källa; och `?sample=en-gedcom&individual=I1604&view=map` öppnar kartan för den valda personen om giltiga koordinater finns. Använd `view=tree` med en Individual- eller Family-post för att öppna släktträdet.

Vyerna som stöds är `tree`, `timeline`, `source-network` och `map`. Den begärda vyn öppnas först när exemplet har lästs in och posten har verifierats. Saknade eller inkompatibla poster/vyer ger ett statusmeddelande. Befintliga länkar med `sample` + `individual` fortsätter att fungera.

## Välj ett färgtema

Öppna **Projektkonfiguration** och välj Greens-n-Roses, Arboreal eller Meadow under **Färgtema**. Meadow har ett ljust, nästan vitt gränssnitt och blå, korallfärgade och gula färger i släktträdet. Viewer följer automatiskt webbläsarens eller operativsystemets ljusa/mörka inställning; det finns ingen separat utseendeväxlare. Det valda temat sparas i den här webbläsaren.

## Arbeta med poster

Viewer visar posterna i projektet. Välj en post för att granska detaljerna och följa länkar till relaterade poster. Håll varje person, familj och källa i en egen post och koppla ihop dem med referenser.

När du lägger till en post försöker Viewer fortsätta det ID-mönster som redan används för den typen. Den räknar från det högsta befintliga numret, inte från antalet poster. Detta fungerar med ID:n som importerats från GEDCOM och igenkännbara YAML-konventioner. Om mönstret inte kan identifieras säkert används GEDCOM-inspirerade prefix, till exempel `@I1@` för personer och `@F1@` för familjer. Befintliga ID:n och referenser skrivs aldrig om.

## Förstå fältnamn

Ordlistan ger begripliga etiketter och organiserar fälten för visning. Fältnyckeln är fortfarande dataidentifieraren: en ändring av etiketten byter inte namn på den lagrade nyckeln. Egna nycklar är tillåtna; lägg till dem i ordlistan om du vill ge dem en tydlig etikett eller organisera dem.

## Visa en bildtext under ett porträtt

Konfigurera `@meta@.image_field` för att välja porträttfältet. Om posten också har en bildtext eller fotokredit anger du `@meta@.image_caption` som namnet på det fältet (till exempel `obje_titl`). Värdet visas kursivt under porträttet på detaljkortet. Inställningen ändrar inte det lagrade värdet och visas inte i trädnoder.

## Välj vilka namn som visas

En Individual-post kan innehålla flera namnvarianter. Viewer använder inställningarna för namnvisning i `@meta@` för att välja personens titel och namnet som visas i referenser. Ändringen skriver inte om de registrerade namnen. Se [Namnvisning](specs/NAME-DISPLAY.md) för exempel, bland annat två äktenskap där det ena använder ett familjespecifikt namn och det andra använder namnet från den länkade Individual-posten.

## Utforska släktträdet

Öppna trädvyn. Välj en nod för att fokusera på posten; använd kontrollerna för anor, ättlingar och generationer för att ändra hur mycket av familjen som visas. Använd zoom och panorering för att röra dig i diagrammet. Trädet visar relationer som redan finns i Family-poster; det hittar inte på saknade relationer. Se [Trädvy](specs/TREE-VIEW.md) för konfiguration.

## Utforska källkopplingar

Välj en Source-post och öppna trädåtgärden för att visa **Källnätverket**. Diagrammet kopplar källan till de personer och familjer som hänvisar till den. Välj en ansluten person eller familj för att centrera diagrammet kring den posten och utforska dess övriga källkopplingar. När uppgifterna finns visar anslutningsdetaljerna händelsen eller den upprepade grupp där källan citeras. Källnätverket är skrivskyddat: det visar befintliga referenser och lägger inte till, ändrar eller härleder genealogiska uppgifter.

## Utforska en persons tidslinje

Öppna ett Individual-kort och välj **Visa tidslinje**. SVG-tidslinjen samlar personens konfigurerade datum, äktenskap och skilsmässor från länkade Family-poster, barns födslar och dödsfall för makar och barn som är kopplade genom dessa familjer. En makes födelse ligger kvar på makens egen tidslinje. Ett barns död visas bara om den inträffar inom den valda förälderns kända livstid, inklusive gränserna; en okänd födelse- eller dödsgräns för föräldern betraktas som öppen. Relaterade personer visas bara en gång även om de förekommer i flera länkade familjer.

Ytterligare datumfält kan konfigureras under `@meta@.tree.individual.additional_dates`. Använd `event_label` för en fast etikett eller `event_field` för att hämta etiketten från samma händelseförekomst. Punktnotation, till exempel `resi.date`, anger upprepade nästlade grupper. Varje förekomst behåller sina egna detaljer och använder ordlistans etiketter.

Dra för att panorera och använd mushjulet eller zoomknapparna. Tidslinjen anpassas till det tillgängliga utrymmet när den öppnas; återställningsikonen anpassar den igen. Välj en händelse för att se detaljer och öppna en relaterad person. Tidslinjen är skrivskyddad och skapar eller ändrar inga genealogiska fakta. Se [Konfiguration av persontidslinje](specs/TREE-VIEW.md#person-timeline) och prova [tidslinjeexemplet](samples/sample-en-person-timeline.ogf.yaml).

## Spara och exportera

När en Individual-post är vald använder du **Förfädersrapport PDF** i menyn Exportera för att skapa en liggande A4-rapport. Den börjar med personen, följer konfigurerade Family-poster genom kända förfädersgenerationer och inkluderar endast probandens syskon. Senare generationer innehåller bara direkta anor; anornas syskon utesluts. Det sista avsnittet återger relevanta Family-poster som text och ritar inget familjediagram. Använd webbläsarens utskriftsdialog för att skriva ut eller välja **Spara som PDF**.

Rapporten bäddar in tillgängliga porträtt innan utskriftsvyn öppnas, även bilder från en lokal mediamapp. Varje personkort reserverar samma porträttkolumn även om en bild saknas, så texten börjar på samma position. En bildtext under porträttet upprepas inte i datadetaljerna. Rapporttexter, inklusive generationsrubriker, följer det valda Viewer-språket. Probandens makar inkluderas som relaterade personkort. Navigeringen mellan föräldrar, makar och barn följer GEDCOM/OGF-relationsmodellen: länkar från personkort går till den relevanta Family-posten, aldrig direkt från Individual till Individual. Fältvärden använder samma valetiketter som Viewer-korten; fältetiketter är vänsterställda och post-ID:n visas inte. Ett syskonantal anger hur många som visas av det kända totalantalet. Varje utskriftssida grupperar ett eller två fullständiga kort; ett kort flyttas till nästa sida i stället för att delas om det ryms helt.

Menyn **YAML** används för att redigera YAML i Viewer, öppna en YAML-fil från datorn eller ladda ned hela projektet. Använd **Exportera träd** för PDF; SVG finns kvar under avancerade exportformat.

Trädet kan också exporteras som SVG eller förberedas för PDF-utskrift:
- **SVG** exporterar det visade trädet som vektorgrafik utan fotografier. Funktionen finns under **Avancerade exportformat**.
- **PDF** öppnar en utskriftslayout. Välj **Skriv ut → Spara som PDF** i webbläsaren. A4 till A0, stående eller liggande, stöds med två skalningslägen: **Anpassa till en sida** minskar hela trädet till ett ark; **Faktisk storlek** behåller skalan och delar vid behov upp trädet på flera sidor.

För en ren PDF väljer du samma pappersstorlek och orientering i utskriftsdialogen och stänger av sidhuvuden och sidfötter. Kontrollera PDF-filen före tryck, särskilt för stora träd med fotografier.

## Lär dig skriva genealogiska data

Besök [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) för en stegvis introduktion till person- och familjeposter, datum, källor, fotografier och fullständiga YAML-exempel.

Knappen **Öppna aktuell exempel-YAML** öppnar den faktiska filen bakom det valda exemplet. Den separata menyn **YAML** låter dig redigera eller ladda ned projektet som finns i minnet. Du kan också bläddra direkt bland exemplen [engelska](samples/sample-en.ogf.yaml), [från GEDCOM](samples/sample-en-from-gedcom.ogf.yaml), [polska](samples/sample-pl.ogf.yaml), [upprepade grupper](samples/sample-en-repeated-events.ogf.yaml), [tidslinje](samples/sample-en-person-timeline.ogf.yaml), [namnhistorik genom äktenskap](samples/sample-en-marriage-name-history.ogf.yaml) och [namntraditioner](samples/sample-en-naming-traditions.ogf.yaml). Exemplet visar också en make som tar sin hustrus efternamn (Jack White) och Jacqueline Kennedy Onassis som använder olika kontextuella namn i två äktenskap.

## Teknisk dokumentation

- [OGF-specifikation](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — reglerna för dataformatet.
- [GEDCOM-importguide](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — hur importerad GEDCOM-information bevaras, även upprepade strukturer.
- [Trädvy](specs/TREE-VIEW.md) — trädets konfiguration och beteende.
- [Namnvisning](specs/NAME-DISPLAY.md) — namnvarianter och visningsinställningar.

## Dela en person

Använd delningsikonen på ett Individual-kort för att kopiera en länk till personen. Om posten tillhör ett inbyggt exempel öppnar länken exemplet och väljer personen automatiskt.

I ett eget projekt innehåller länken personens post-ID. Skicka även OGF-YAML-filen; mottagaren kan öppna länken, läsa in filen och Viewer väljer den angivna personen. YAML-data laddas inte upp och ingår inte i länken.
