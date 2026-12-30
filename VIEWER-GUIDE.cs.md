# Průvodce Open Genealogy Viewerem

Tento průvodce popisuje hlavní funkce Open Genealogy Vieweru pro práci s genealogickými projekty.

## Otevřít projekt nebo vyzkoušet ukázku

Pomocí **Projekt / ukázky…** můžete založit prázdný projekt nebo načíst ukázku. Ukázky obsahují anglické a polské názvy polí, vlastní klíče a také příklad importovaný z GEDCOMu.

Můžete také vytvořit přímý odkaz na ukázku, záznam a zobrazení Vieweru. Parametr `sample` načte vestavěnou ukázku; `individual`, `family` nebo `source` vybere záznam; a `view` otevře vizualizaci. ID záznamů fungují s okolními znaky `@` i bez nich.

Například `?sample=en-timeline&individual=I-T1&view=timeline` otevře časovou osu osoby; `?sample=en-source-network&source=S1&view=source-network` otevře síť zdrojů zaměřenou na zdroj; a `?sample=en-gedcom&individual=I1604&view=map` otevře mapu vybrané osoby, pokud jsou dostupné platné souřadnice. Pomocí `view=tree` se záznamem Individual nebo Family otevřete rodokmen.

Podporovaná zobrazení jsou `tree`, `timeline`, `source-network` a `map`. Požadované zobrazení se otevře až po načtení ukázky a ověření záznamu. Chybějící nebo nekompatibilní záznam či zobrazení vyvolá stavovou zprávu. Stávající odkazy `sample` + `individual` fungují i nadále.

## Vybrat barevný motiv

Otevřete **Konfiguraci projektu** a v nabídce **Barevný motiv** vyberte Greens-n-Roses, Arboreal nebo Meadow. Meadow používá světlé, téměř bílé rozhraní a modré, korálové a žluté barvy rodokmenu. Viewer automaticky respektuje světlé či tmavé nastavení prohlížeče nebo operačního systému; samostatný přepínač vzhledu není k dispozici. Vybraný motiv se ukládá v tomto prohlížeči.

## Práce se záznamy

Viewer zobrazuje záznamy v projektu. Vyberte záznam, abyste si prohlédli jeho podrobnosti a následovali odkazy na související záznamy. Každou osobu, rodinu a zdroj uchovávejte jako samostatný záznam a propojujte je pomocí odkazů.

Při přidání záznamu se Viewer pokusí pokračovat ve vzoru identifikátorů, který se již používá pro daný typ. Počítá od nejvyššího existujícího čísla, nikoli od počtu záznamů. Funguje to s ID importovanými z GEDCOMu i s rozpoznatelnými konvencemi YAML. Pokud nelze vzor spolehlivě určit, použijí se předpony inspirované GEDCOMem, například `@I1@` pro osoby a `@F1@` pro rodiny. Existující ID a odkazy se nikdy nepřepisují.

## Porozumět názvům polí

Slovník poskytuje srozumitelné popisky a organizuje pole pro zobrazení. Klíč pole zůstává identifikátorem dat: změna popisku nepřejmenuje uložený klíč. Vlastní klíče jsou povoleny; přidejte je do slovníku, pokud jim chcete přiřadit jasný popisek nebo je uspořádat.

## Zobrazit popisek pod portrétem

Nastavením `@meta@.image_field` vyberete pole portrétu. Pokud záznam obsahuje také popisek nebo kredit fotografie, nastavte `@meta@.image_caption` na název tohoto pole (například `obje_titl`). Hodnota se zobrazí kurzívou pod portrétem na kartě podrobností. Toto nastavení nemění uloženou hodnotu a nezobrazuje se v uzlech rodokmenu.

## Vybrat zobrazovaná jména

Záznam Individual může obsahovat více variant jména. Viewer používá nastavení zobrazení jmen v `@meta@` k výběru názvu osoby a jména používaného v odkazech. Změna nastavení nepřepisuje zaznamenaná jména. Viz [Zobrazení jmen](specs/NAME-DISPLAY.md), kde jsou příklady dvou manželství: v jednom se používá jméno specifické pro rodinu a ve druhém jméno propojeného záznamu Individual.

## Prozkoumat rodokmen

Otevřete zobrazení stromu. Výběrem uzlu se zaměříte na daný záznam; pomocí ovládacích prvků předků, potomků a generací změníte rozsah zobrazené rodiny. K pohybu v grafu použijte přiblížení a posun. Strom zobrazuje vztahy, které již existují v záznamech Family; chybějící vztahy nevymýšlí. Podrobnosti konfigurace najdete v části [Zobrazení stromu](specs/TREE-VIEW.md).

## Prozkoumat propojení zdrojů

Vyberte záznam Source a pomocí akce stromu otevřete **Síť zdrojů**. Graf propojuje zdroj s osobami a rodinami, které na něj odkazují. Výběrem propojené osoby nebo rodiny graf znovu zaměříte na tento záznam a prozkoumáte další vazby na zdroje. Jsou-li dostupné, podrobnosti spojení uvádějí událost nebo opakovanou skupinu, v níž je zdroj citován. Síť zdrojů je pouze pro čtení: zobrazuje existující odkazy a nepřidává, nemění ani neodvozuje genealogická data.

## Prozkoumat časovou osu osoby

Otevřete kartu Individual a vyberte **Zobrazit časovou osu**. Samostatná SVG časová osa shromažďuje nakonfigurovaná data osoby, sňatky a rozvody z propojených záznamů Family, narození dětí a úmrtí manželů či dětí propojených prostřednictvím těchto rodin. Narození manžela či manželky zůstává na jejich vlastní časové ose. Úmrtí dítěte se zobrazí pouze tehdy, spadá-li do známé délky života vybraného rodiče včetně hranic; neznámá hranice narození nebo úmrtí rodiče se považuje za otevřenou. Související osoby se zobrazí pouze jednou, i když se vyskytují ve více propojených rodinách.

Další datumová pole lze nakonfigurovat v `@meta@.tree.individual.additional_dates`. Pro pevný popisek použijte `event_label`, pro převzetí popisku ze stejného výskytu události `event_field`. Tečkové cesty, například `resi.date`, označují opakované vnořené skupiny. Každý výskyt si zachovává vlastní podrobnosti a používá popisky ze slovníku.

Tažením posouvejte zobrazení a použijte kolečko myši nebo tlačítka přiblížení. Časová osa se při otevření přizpůsobí dostupnému prostoru; ikonou obnovení ji lze znovu přizpůsobit. Výběrem události zobrazíte podrobnosti a otevřete související osobu. Časová osa je pouze pro čtení a nevytváří ani nemění genealogická fakta. Viz [Konfigurace časové osy osoby](specs/TREE-VIEW.md#person-timeline) a vyzkoušejte [ukázku časové osy](samples/sample-en-person-timeline.ogf.yaml).

## Uložit a exportovat

Je-li vybrán záznam Individual, použijte v nabídce Export **PDF zprávu o předcích** a vytvořte dokument A4 na šířku. Začíná vybranou osobou, sleduje nakonfigurované záznamy Family napříč známými generacemi předků a zahrnuje pouze sourozence probanda. Další generace obsahují pouze přímé předky; sourozenci předků jsou vynecháni. Poslední část uvádí příslušné záznamy Family jako text, nekreslí rodinný diagram. K tisku nebo volbě **Uložit jako PDF** použijte dialog tisku prohlížeče.

Zpráva před otevřením náhledu tisku vloží dostupné portréty, včetně obrázků z místní složky médií. Každá karta osoby rezervuje stejný sloupec pro portrét i v případě, že obrázek chybí, takže text začíná na stejném místě. Popisek pod portrétem se neopakuje v podrobnostech dat. Texty zprávy včetně nadpisů generací odpovídají zvolenému jazyku Vieweru. Manželé probanda jsou zahrnuti jako karty souvisejících osob. Navigace mezi rodiči, manželi a dětmi odpovídá vztahovému modelu GEDCOM/OGF: odkazy z karet osob vedou na příslušný záznam Family, nikdy přímo z Individual na Individual. Hodnoty polí používají stejné popisky voleb jako karty Vieweru; popisky polí jsou zarovnány vlevo a ID záznamů se nezobrazují. Počet sourozenců uvádí, kolik jich je zobrazeno ze známého celkového počtu. Každá stránka tisku obsahuje jednu nebo dvě úplné karty; karta, která se vejde celá, se přesune na další stránku místo rozdělení.

V nabídce **YAML** můžete upravit YAML ve Vieweru, otevřít soubor YAML z počítače nebo stáhnout celý projekt. Pro výstup PDF použijte **Exportovat strom**; SVG zůstává dostupné v pokročilých formátech exportu.

Strom lze také exportovat jako SVG nebo připravit k tisku do PDF:
- **SVG** exportuje právě zobrazený strom jako vektorovou grafiku bez fotografií. Je dostupné v části **Pokročilé formáty exportu**.
- **PDF** otevře rozvržení pro tisk. V prohlížeči zvolte **Tisk → Uložit jako PDF**. Podporovány jsou formáty A4 až A0, orientace na výšku i na šířku a dva režimy měřítka: **Přizpůsobit na jednu stránku** zmenší celý strom na jeden list; **Skutečná velikost** zachová měřítko a v případě potřeby rozdělí strom na více stran.

Pro čisté PDF vyberte v dialogu tisku stejný formát papíru a orientaci a vypněte záhlaví a zápatí. Před odesláním do tiskárny PDF zkontrolujte, zejména u velkých stromů s fotografiemi.

## Naučit se zapisovat genealogická data

Navštivte [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) a projděte si úvod krok za krokem: záznamy osob a rodin, data, zdroje, fotografie a úplné ukázky YAML.

Tlačítko **Otevřít YAML aktuální ukázky** otevře skutečný soubor vybrané ukázky. Samostatná nabídka **YAML** umožňuje upravit nebo stáhnout projekt aktuálně uložený v paměti. Přímo si můžete prohlédnout také ukázky [anglickou](samples/sample-en.ogf.yaml), [odvozenou z GEDCOMu](samples/sample-en-from-gedcom.ogf.yaml), [polskou](samples/sample-pl.ogf.yaml), [opakovaných skupin](samples/sample-en-repeated-events.ogf.yaml), [časové osy](samples/sample-en-person-timeline.ogf.yaml), [historie jmen v manželství](samples/sample-en-marriage-name-history.ogf.yaml) a [pojmenovacích tradic](samples/sample-en-naming-traditions.ogf.yaml). Ukázka také představuje manžela, který přijal příjmení své ženy (Jack White), a Jacqueline Kennedy Onassis, která používá různá kontextová jména ve dvou manželstvích.

## Technická dokumentace

- [Specifikace OGF](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — pravidla datového formátu.
- [Průvodce importem GEDCOM](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — zachování importovaných informací GEDCOM včetně opakovaných struktur.
- [Zobrazení stromu](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — konfigurace a chování stromu.
- [Zobrazení jmen](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — varianty jmen a nastavení zobrazení.

## Sdílet osobu

Pomocí ikony sdílení na kartě Individual zkopírujete odkaz na osobu. Pokud záznam patří do vestavěné ukázky, odkaz ukázku otevře a osobu automaticky vybere.

Ve vlastním projektu obsahuje odkaz ID záznamu osoby. Pošlete také soubor OGF YAML; příjemce může otevřít odkaz, načíst soubor a Viewer vybere uvedenou osobu. Data YAML se nenahrávají na server ani nejsou součástí odkazu.
