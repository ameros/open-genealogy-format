# Open Genealogy Viewer-handleiding

Deze handleiding beschrijft de belangrijkste functies van Open Genealogy Viewer voor genealogische projecten.

## Een project openen of een voorbeeld proberen

Gebruik **Project / voorbeelden…** om een leeg project te starten of een voorbeeld te laden. De voorbeelden bevatten Engelse en Poolse veldnamen, aangepaste sleutels en een voorbeeld dat uit GEDCOM is geïmporteerd.

Je kunt ook rechtstreeks linken naar een voorbeeld, een record en een Viewer-weergave. Met `sample` laad je een ingebouwd voorbeeld; `individual`, `family` of `source` selecteert een record; en `view` opent een visualisatie. Record-ID's werken met of zonder de omringende `@`-tekens.

Bijvoorbeeld: `?sample=en-timeline&individual=I-T1&view=timeline` opent de tijdlijn van een persoon; `?sample=en-source-network&source=S1&view=source-network` opent het bronnennetwerk rond een bron; en `?sample=en-gedcom&individual=I1604&view=map` opent de kaart van de geselecteerde persoon als geldige coördinaten beschikbaar zijn. Gebruik `view=tree` met een Individual- of Family-record om de stamboom te openen.

Ondersteunde weergaven zijn `tree`, `timeline`, `source-network` en `map`. De gevraagde weergave opent pas nadat het voorbeeld is geladen en het record is gecontroleerd. Ontbrekende of ongeschikte records/weergaven geven een statusbericht. Bestaande links met `sample` + `individual` blijven werken.

## Een kleurthema kiezen

Open **Projectconfiguratie** en kies Greens-n-Roses, Arboreal of Meadow bij **Kleurthema**. Meadow heeft een lichte, bijna witte interface en blauwe, koraalkleurige en gele kleuren voor de stamboom. Viewer volgt automatisch de lichte of donkere voorkeur van de browser of het besturingssysteem; er is geen aparte weergaveschakelaar. Het gekozen thema wordt in deze browser opgeslagen.

## Met records werken

Viewer toont de records in je project. Selecteer een record om de details te bekijken en links naar gerelateerde records te volgen. Bewaar iedere persoon, familie en bron als een afzonderlijk record en verbind ze met verwijzingen.

Bij het toevoegen van een record probeert Viewer het bestaande ID-patroon voor dat type voort te zetten. Daarbij telt het vanaf het hoogste bestaande nummer, niet vanaf het aantal records. Dit werkt met uit GEDCOM geïmporteerde ID's en herkenbare YAML-conventies. Als het patroon niet betrouwbaar kan worden vastgesteld, gebruikt Viewer GEDCOM-achtige voorvoegsels, zoals `@I1@` voor personen en `@F1@` voor families. Bestaande ID's en verwijzingen worden nooit herschreven.

## Veldnamen begrijpen

Het woordenboek levert leesbare labels en ordent velden voor de weergave. De veldsleutel blijft de gegevensidentificatie: een label wijzigen hernoemt de opgeslagen sleutel niet. Aangepaste sleutels zijn toegestaan; voeg ze toe aan het woordenboek om ze een duidelijk label te geven of te ordenen.

## Een bijschrift onder een portret tonen

Stel `@meta@.image_field` in om het portretveld te kiezen. Als een record ook een bijschrift of fotocredit heeft, stel dan `@meta@.image_caption` in op de naam van dat veld (bijvoorbeeld `obje_titl`). De waarde verschijnt cursief onder het portret op de detailkaart. Deze instelling wijzigt de opgeslagen waarde niet en wordt niet in boomknooppunten getoond.

## Kiezen welke namen worden getoond

Een Individual-record kan meerdere naamvarianten bevatten. Viewer gebruikt de naamweergave-instellingen in `@meta@` om de titel van een persoon en de naam in verwijzingen te kiezen. Het wijzigen van deze instelling herschrijft de vastgelegde namen niet. Zie [Naamweergave](specs/NAME-DISPLAY.md) voor voorbeelden, waaronder twee huwelijken waarbij het ene een familienaam gebruikt en het andere terugvalt op de naam van het gekoppelde Individual-record.

## De stamboom verkennen

Open de boomweergave. Selecteer een knooppunt om dat record centraal te stellen; gebruik de bediening voor voorouders, nakomelingen en generaties om het getoonde deel van de familie te wijzigen. Zoom en verschuif om door de grafiek te navigeren. De boom toont relaties die al in Family-records staan; ontbrekende relaties worden niet verzonnen. Zie [Boomweergave](specs/TREE-VIEW.md) voor configuratiedetails.

## Bronverbindingen verkennen

Selecteer een Source-record en open de bestaande boomactie om het **Bronnennetwerk** te bekijken. De grafiek verbindt de bron met de personen en families die ernaar verwijzen. Selecteer een verbonden persoon of familie om de grafiek opnieuw rond dat record op te bouwen en andere bronverbindingen te verkennen. Indien beschikbaar tonen de verbindingsdetails de gebeurtenis of herhaalde groep waarin de bron wordt genoemd. Het netwerk is alleen-lezen: het toont bestaande verwijzingen en voegt geen genealogische gegevens toe, wijzigt of leidt ze af.

## De tijdlijn van een persoon verkennen

Open een Individual-kaart en kies **Tijdlijn tonen**. De afzonderlijke SVG-tijdlijn verzamelt de ingestelde datums van die persoon, huwelijken en echtscheidingen uit gekoppelde Family-records, geboorten van kinderen en overlijdens van partners en kinderen die via die families zijn gekoppeld. De geboorte van een partner blijft op diens eigen tijdlijn. Het overlijden van een kind wordt alleen getoond als het binnen de bekende levensduur van de geselecteerde ouder valt, inclusief de grenzen; een onbekende geboorte- of overlijdensgrens van de ouder geldt als open. Gerelateerde personen worden maar één keer getoond, ook als ze in meerdere gekoppelde families voorkomen.

Extra datumvelden stel je in via `@meta@.tree.individual.additional_dates`. Gebruik `event_label` voor een vaste aanduiding of `event_field` om de aanduiding uit dezelfde gebeurtenisinstantie te halen. Paden met punten, zoals `resi.date`, verwijzen naar herhaalde geneste groepen. Elke instantie behoudt eigen details en gebruikt de woordenboeklabels.

Sleep om te verschuiven en gebruik het muiswiel of de zoomknoppen. Bij het openen past de tijdlijn in het beschikbare gebied; met het resetpictogram kun je opnieuw passend maken. Selecteer een gebeurtenis om details te bekijken en een gerelateerde persoon te openen. De tijdlijn is alleen-lezen en maakt of wijzigt geen genealogische feiten. Zie [Configuratie van de persoonstijdlijn](specs/TREE-VIEW.md#person-timeline) en probeer het [tijdlijnvoorbeeld](samples/sample-en-person-timeline.ogf.yaml).

## Opslaan en exporteren

Selecteer een Individual-record en gebruik **Voorouderrapport PDF** in het menu Exporteren om een liggend A4-rapport te maken. Het begint bij die persoon, volgt de ingestelde Family-records door alle bekende vooroudergeneraties en bevat alleen de broers en zussen van de proband. Latere generaties bevatten alleen directe voorouders; broers en zussen van voorouders worden uitgesloten. De laatste sectie geeft de relevante Family-records als tekst weer; er wordt geen familiediagram getekend. Gebruik het afdrukvenster van de browser om af te drukken of **Opslaan als PDF** te kiezen.

Het rapport voegt beschikbare portretten in voordat de afdrukweergave wordt geopend, ook afbeeldingen uit een lokale mediamap. Elke persoonskaart reserveert dezelfde portretkolom, ook als er geen afbeelding is, zodat de tekst op dezelfde positie begint. Een bijschrift onder het portret wordt niet opnieuw in de gegevensdetails opgenomen. Rapportteksten, waaronder generatiekoppen, volgen de gekozen Viewer-taal. Partners van de proband worden als gerelateerde persoonskaarten opgenomen. Navigatie tussen ouders, partners en kinderen volgt het GEDCOM/OGF-relatiemodel: links op persoonskaarten verwijzen naar het betreffende Family-record, nooit rechtstreeks van Individual naar Individual. Veldwaarden gebruiken dezelfde keuzelabels als de Viewer-kaarten; veldlabels staan links uitgelijnd en record-ID's worden niet getoond. Het aantal broers en zussen geeft aan hoeveel er van het bekende totaal worden getoond. Elke afdrukpagina bevat één of twee volledige recordkaarten; een kaart die volledig past, verhuist naar de volgende pagina in plaats van te worden gesplitst.

Via het menu **YAML** kun je YAML in Viewer bewerken, een YAML-bestand vanaf je computer openen of het volledige project downloaden. Gebruik **Boom exporteren** voor PDF; SVG blijft beschikbaar onder geavanceerde exportformaten.

De boom kan ook als SVG worden geëxporteerd of voor PDF-afdruk worden klaargemaakt:
- **SVG** exporteert de huidige boom als vectorafbeelding zonder foto's. De optie staat onder **Geavanceerde exportformaten**.
- **PDF** opent een afdruklay-out. Kies in de browser **Afdrukken → Opslaan als PDF**. Papierformaten A4 tot A0, staand of liggend, worden ondersteund met twee schaalmodi: **Op één pagina passen** verkleint de hele boom tot één vel; **Ware grootte** behoudt de oorspronkelijke schaal en verdeelt de boom zo nodig over meerdere pagina's.

Kies voor een nette PDF hetzelfde papierformaat en dezelfde afdrukstand in het afdrukvenster en schakel kop- en voetteksten uit. Controleer de PDF voordat je deze naar een drukker stuurt, vooral bij grote bomen met foto's.

## Genealogische gegevens leren schrijven

Bezoek [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) voor een stapsgewijze introductie in persoons- en familierecords, datums, bronnen, foto's en complete YAML-voorbeelden.

De knop **Huidige voorbeeld-YAML openen** opent het daadwerkelijke bestand achter het geselecteerde voorbeeld. Met het aparte menu **YAML** kun je het huidige project in het geheugen bewerken of downloaden. Je kunt ook rechtstreeks de voorbeelden bekijken: [Engels](samples/sample-en.ogf.yaml), [afgeleid van GEDCOM](samples/sample-en-from-gedcom.ogf.yaml), [Pools](samples/sample-pl.ogf.yaml), [herhaalde groepen](samples/sample-en-repeated-events.ogf.yaml), [tijdlijn](samples/sample-en-person-timeline.ogf.yaml), [naamgeschiedenis bij huwelijken](samples/sample-en-marriage-name-history.ogf.yaml) en [naamgevingstradities](samples/sample-en-naming-traditions.ogf.yaml). Het voorbeeld toont ook een echtgenoot die de achternaam van zijn vrouw aanneemt (Jack White), naast Jacqueline Kennedy Onassis met verschillende contextuele namen in twee huwelijken.

## Technische documentatie

- [OGF-specificatie](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — regels van het gegevensformaat.
- [GEDCOM-importhandleiding](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — behoud van geïmporteerde GEDCOM-informatie, inclusief herhaalde structuren.
- [Boomweergave](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — configuratie en gedrag van de boom.
- [Naamweergave](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — naamvarianten en weergave-instellingen.

## Een persoon delen

Gebruik het deelpictogram op een Individual-kaart om een link naar die persoon te kopiëren. Als het record bij een ingebouwd voorbeeld hoort, opent de link het voorbeeld en selecteert automatisch de persoon.

Bij een eigen project bevat de link de record-ID van de persoon. Stuur ook het OGF-YAML-bestand mee; de ontvanger kan de link openen, het bestand laden en Viewer selecteert de genoemde persoon. De YAML-gegevens worden niet geüpload of in de link opgenomen.
