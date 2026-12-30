# OGF-Viewer-Handbuch

Dieses Handbuch erläutert die wichtigsten Funktionen des Open Genealogy Viewers für genealogische Projekte.

## Ein Projekt öffnen oder ein Beispiel ausprobieren

Verwende **Projekt / Beispiele…**, um ein leeres Projekt anzulegen oder ein Beispiel zu laden. Die Beispiele enthalten englische und polnische Feldnamen, benutzerdefinierte Schlüssel sowie ein aus GEDCOM importiertes Beispiel.

Du kannst auch einen direkten Link zu einem Beispiel, einem Datensatz und einer Viewer-Ansicht erstellen. Mit `sample` wird ein integriertes Beispiel geladen, mit `individual`, `family` oder `source` ein Datensatz ausgewählt und mit `view` eine Visualisierung geöffnet. Datensatz-IDs funktionieren mit oder ohne die umschließenden Zeichen `@`.

Beispielsweise öffnet `?sample=en-timeline&individual=I-T1&view=timeline` die Zeitleiste einer Person; `?sample=en-source-network&source=S1&view=source-network` öffnet das Quellennetzwerk für eine Quelle; und `?sample=en-gedcom&individual=I1604&view=map` öffnet die Karte der ausgewählten Person, sofern gültige Koordinaten vorliegen. Mit `view=tree` und einem Individual- oder Family-Datensatz öffnest du den Stammbaum.

Unterstützte Ansichten sind `tree`, `timeline`, `source-network` und `map`. Die gewünschte Ansicht wird erst geöffnet, wenn das Beispiel geladen und der Datensatz geprüft wurde. Fehlende oder inkompatible Datensätze bzw. Ansichten erzeugen eine Statusmeldung. Bestehende Links mit `sample` + `individual` funktionieren weiterhin.

## Ein Farbthema auswählen

Öffne **Projektkonfiguration** und wähle im Feld **Farbthema** Greens-n-Roses, Arboreal oder Meadow. Meadow bietet eine helle, fast weiße Oberfläche sowie blaue, korallfarbene und gelbe Farben für den Stammbaum. Der Viewer übernimmt automatisch die Hell-/Dunkelpräferenz des Browsers oder Betriebssystems; einen eigenen Darstellungs-Schalter gibt es nicht. Das ausgewählte Farbthema wird in diesem Browser gespeichert.

## Mit Datensätzen arbeiten

Der Viewer zeigt die Datensätze deines Projekts. Wähle einen Datensatz aus, um seine Details zu prüfen und Verknüpfungen zu verwandten Datensätzen zu öffnen. Speichere jede Person, Familie und Quelle als eigenen Datensatz und verbinde sie über Referenzen.

Beim Hinzufügen eines Datensatzes versucht der Viewer, das vorhandene ID-Muster dieses Typs fortzusetzen. Dabei zählt er vom höchsten vorhandenen Nummernwert und nicht von der Anzahl der Datensätze. Das funktioniert mit aus GEDCOM importierten IDs und erkennbaren YAML-Konventionen. Lässt sich das Muster nicht zuverlässig erkennen, werden GEDCOM-ähnliche Präfixe verwendet, etwa `@I1@` für Personen und `@F1@` für Familien. Vorhandene IDs und Referenzen werden niemals umgeschrieben.

## Feldnamen verstehen

Das Wörterbuch stellt lesbare Bezeichnungen bereit und ordnet Felder für die Anzeige. Der Feldschlüssel bleibt die Datenkennung: Eine Änderung der Bezeichnung benennt den gespeicherten Schlüssel nicht um. Benutzerdefinierte Schlüssel sind erlaubt; füge sie dem Wörterbuch hinzu, wenn du ihnen eine verständliche Bezeichnung geben oder sie gruppieren möchtest.

## Eine Bildunterschrift unter einem Porträt anzeigen

Lege mit `@meta@.image_field` das Porträtfeld fest. Wenn ein Datensatz auch eine Bildunterschrift oder einen Bildnachweis enthält, setze `@meta@.image_caption` auf den Namen dieses Feldes (zum Beispiel `obje_titl`). Der Wert erscheint kursiv unter dem Porträt auf der Detailkarte. Diese Einstellung ändert weder den gespeicherten Wert noch die Darstellung in Stammbaum-Knoten.

## Angezeigte Namen auswählen

Ein Individual-Datensatz kann mehrere Namensvarianten enthalten. Der Viewer verwendet die Namensanzeige-Einstellungen in `@meta@`, um den Titel einer Person und den in Referenzen verwendeten Namen auszuwählen. Eine Änderung dieser Einstellung schreibt die gespeicherten Namen nicht um. Siehe [Namensanzeige](specs/NAME-DISPLAY.md) mit Beispielen zu zwei Ehen, bei denen einmal ein familienbezogener Name und einmal der Name des verknüpften Individual-Datensatzes verwendet wird.

## Den Stammbaum erkunden

Öffne die Baumansicht. Wähle einen Knoten aus, um diesen Datensatz in den Mittelpunkt zu stellen. Mit den Steuerungen für Vorfahren, Nachkommen und weitere Generationen legst du den Umfang des angezeigten Stammbaums fest. Verwende Zoom und Verschieben, um dich im Diagramm zu bewegen. Der Baum zeigt Beziehungen, die bereits in Family-Datensätzen vorhanden sind; fehlende Beziehungen werden nicht erfunden. Details zur Konfiguration stehen unter [Baumansicht](specs/TREE-VIEW.md).

## Quellenverbindungen erkunden

Wähle einen Source-Datensatz und öffne über die Baumaktion das **Quellennetzwerk**. Das Diagramm verbindet die Quelle mit den Personen und Familien, die sie zitieren. Wähle eine verbundene Person oder Familie aus, um das Diagramm auf diesen Datensatz neu auszurichten und weitere Quellenverbindungen zu erkunden. Wenn verfügbar, zeigen die Verbindungsdetails das Ereignis oder die wiederholte Gruppe, in der die Quelle zitiert wird. Das Quellennetzwerk ist schreibgeschützt: Es zeigt vorhandene Referenzen und fügt keine genealogischen Daten hinzu, ändert oder erschließt sie.

## Die Zeitleiste einer Person erkunden

Öffne eine Individual-Karte und wähle **Zeitleiste anzeigen**. Die separate SVG-Zeitleiste sammelt konfigurierte Daten der Person, Eheschließungen und Scheidungen aus verknüpften Family-Datensätzen, Geburten der Kinder sowie Todesfälle von Ehepartnern und Kindern, die über diese Familien verbunden sind. Die Geburt eines Ehepartners bleibt in dessen eigener Zeitleiste. Der Tod eines Kindes wird nur angezeigt, wenn er innerhalb der bekannten Lebenszeit des ausgewählten Elternteils liegt, einschließlich der Grenzen. Ein unbekanntes Geburts- oder Sterbedatum des Elternteils gilt als offene Grenze. Verwandte Personen erscheinen auch dann nur einmal, wenn sie in mehreren verknüpften Familien vorkommen.

Weitere Datumsfelder lassen sich unter `@meta@.tree.individual.additional_dates` konfigurieren. Verwende `event_label` für eine feste Bezeichnung oder `event_field`, um die Bezeichnung aus derselben Ereignisinstanz zu übernehmen. Punktpfade wie `resi.date` verweisen auf wiederholte verschachtelte Gruppen. Jede Instanz behält ihre eigenen Details und verwendet die Wörterbuch-Bezeichnungen.

Ziehe zum Verschieben und verwende Mausrad oder Zoom-Schaltflächen. Beim Öffnen passt sich die Zeitleiste dem verfügbaren Bereich an; über das Symbol zum Zurücksetzen kannst du sie erneut einpassen. Wähle ein Ereignis aus, um Details zu sehen und eine verknüpfte Person zu öffnen. Die Zeitleiste ist schreibgeschützt und erstellt oder verändert keine genealogischen Fakten. Siehe [Konfiguration der Personen-Zeitleiste](specs/TREE-VIEW.md#person-timeline) und probiere das [Zeitleisten-Beispiel](samples/sample-en-person-timeline.ogf.yaml).

## Speichern und exportieren

Wähle einen Individual-Datensatz aus und verwende im Menü Export den **PDF-Ahnenbericht**, um einen Bericht im Querformat A4 zu erstellen. Er beginnt mit dieser Person, folgt den konfigurierten Family-Datensätzen durch alle bekannten Ahnengenerationen und enthält nur die Geschwister des Probanden. Spätere Generationen enthalten ausschließlich direkte Vorfahren; Geschwister von Vorfahren werden ausgeschlossen. Der letzte Abschnitt gibt die relevanten Family-Datensätze als Text wieder und zeichnet kein Familiendiagramm. Verwende den Druckdialog des Browsers zum Drucken oder **Als PDF speichern**.

Der Bericht bettet verfügbare Porträts vor dem Öffnen der Druckansicht ein, auch Bilder aus einem lokalen Medienordner. Jede Personenkarte reserviert dieselbe Porträtspalte, selbst wenn kein Bild vorhanden ist, damit der Text einheitlich beginnt. Eine unter dem Porträt angezeigte Bildunterschrift wird nicht nochmals in den Datendetails aufgeführt. Die Berichtstexte einschließlich der Generationsüberschriften folgen der ausgewählten Viewer-Sprache. Ehepartner des Probanden erscheinen als verknüpfte Personenkarten. Die Navigation zwischen Eltern, Ehepartnern und Kindern folgt dem GEDCOM/OGF-Beziehungsmodell: Links von Personenkarten führen zum jeweiligen Family-Datensatz, niemals direkt von Individual zu Individual. Feldwerte verwenden dieselben Auswahlbezeichnungen wie die Viewer-Karten; Feldbezeichnungen sind linksbündig und Datensatz-IDs werden nicht angezeigt. Eine Geschwisterzahl gibt an, wie viele Geschwister von der bekannten Gesamtzahl dargestellt werden. Jede Druckseite enthält ein oder zwei vollständige Karten; eine Karte wird auf die nächste Seite verschoben, statt geteilt zu werden, sofern sie vollständig passt.

Über das Menü **YAML** kannst du YAML im Viewer bearbeiten, eine YAML-Datei vom Computer öffnen oder das gesamte aktuelle Projekt herunterladen. **Baum exportieren** erzeugt die PDF-Ausgabe; SVG bleibt unter den erweiterten Exportformaten verfügbar.

Der Baum kann auch als SVG exportiert oder für den PDF-Druck vorbereitet werden:
- **SVG** exportiert den aktuell dargestellten Baum als Vektorgrafik ohne Fotos. Die Option befindet sich unter **Erweiterte Exportformate**.
- **PDF** öffnet ein Drucklayout. Wähle im Browser **Drucken → Als PDF speichern**. Unterstützt werden A4 bis A0, Hoch- und Querformat sowie zwei Skalierungsmodi: **An eine Seite anpassen** verkleinert den gesamten Baum auf ein Blatt; **Originalgröße** behält den Maßstab bei und verteilt den Baum bei Bedarf auf mehrere Seiten.

Für ein sauberes PDF wähle im Druckdialog dasselbe Papierformat und dieselbe Ausrichtung und schalte Kopf- und Fußzeilen aus. Prüfe das PDF vor dem Druck, besonders bei großen Bäumen mit Fotos.

## Genealogische Daten schreiben lernen

[OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) bietet eine schrittweise Einführung in Personen- und Familiendatensätze, Datumsangaben, Quellen, Fotos und vollständige YAML-Beispiele.

Die Schaltfläche **Aktuelles Beispiel-YAML öffnen** öffnet die tatsächliche Datei des ausgewählten Beispiels. Über das separate Menü **YAML** kannst du das aktuelle Projekt im Arbeitsspeicher bearbeiten oder herunterladen. Außerdem kannst du die Beispiele [Englisch](samples/sample-en.ogf.yaml), [aus GEDCOM abgeleitet](samples/sample-en-from-gedcom.ogf.yaml), [Polnisch](samples/sample-pl.ogf.yaml), [wiederholte Gruppen](samples/sample-en-repeated-events.ogf.yaml), [Zeitleiste](samples/sample-en-person-timeline.ogf.yaml), [Namensgeschichte in Ehen](samples/sample-en-marriage-name-history.ogf.yaml) und [Namenskonventionen](samples/sample-en-naming-traditions.ogf.yaml) direkt öffnen. Das Beispiel zeigt auch einen Ehemann, der den Nachnamen seiner Frau annimmt (Jack White), sowie Jacqueline Kennedy Onassis mit unterschiedlichen kontextbezogenen Namen in zwei Ehen.

## Technische Dokumentation

- [OGF-Spezifikation](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — Regeln des Datenformats.
- [GEDCOM-Importleitfaden](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — Erhaltung importierter GEDCOM-Informationen einschließlich wiederholter Strukturen.
- [Baumansicht](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — Konfiguration und Verhalten des Baums.
- [Namensanzeige](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — Namensvarianten und Anzeigeeinstellungen.

## Eine Person teilen

Verwende das Teilen-Symbol auf einer Individual-Karte, um einen Link zu dieser Person zu kopieren. Gehört der Datensatz zu einem integrierten Beispiel, öffnet der Link das Beispiel und wählt die Person automatisch aus.

Bei einem eigenen Projekt enthält der Link die Datensatz-ID der Person. Sende zusätzlich die OGF-YAML-Datei; der Empfänger kann den Link öffnen, die Datei laden und der Viewer wählt die angegebene Person aus. Die YAML-Daten werden weder hochgeladen noch in den Link aufgenommen.
