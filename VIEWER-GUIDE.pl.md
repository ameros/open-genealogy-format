# Przewodnik Open Genealogy Viewer

Krótki przewodnik po pracy z projektami genealogicznymi w Open Genealogy Viewer.

## Otwórz projekt lub wypróbuj przykład

Użyj menu **Projekt / przykłady…**, aby rozpocząć nowy, pusty projekt albo wczytać przykład. Przykłady obejmują polskie i angielskie nazwy pól, własne klucze oraz dane przykładowe zaimportowane z GEDCOM.

Możesz również utworzyć bezpośredni odnośnik do przykładu, rekordu i widoku Viewer. Parametr `sample` wczytuje wbudowany przykład, jeden z parametrów `individual`, `family` lub `source` wybiera rekord, a `view` otwiera wizualizację. Identyfikatory rekordów działają zarówno z otaczającymi je znakami `@`, jak i bez nich.

Na przykład `?sample=en-timeline&individual=I-T1&view=timeline` otwiera oś czasu osoby; `?sample=en-source-network&source=S1&view=source-network` otwiera sieć źródeł skupioną wokół źródła; a `?sample=en-gedcom&individual=I1604&view=map` otwiera mapę wybranej osoby, jeśli dostępne są prawidłowe współrzędne. Użyj `view=tree` z rekordem Individual lub Family, aby otworzyć drzewo genealogiczne.

Obsługiwane wartości `view` to `tree`, `timeline`, `source-network` i `map`. Żądany widok otwiera się dopiero po wczytaniu przykładu i zweryfikowaniu rekordu. Brakujący lub niezgodny rekord albo widok powoduje wyświetlenie komunikatu o stanie. Dotychczasowe odnośniki `sample` + `individual` nadal działają bez zmian.

## Wybierz motyw kolorystyczny

Otwórz **Konfigurację projektu** i użyj selektora **Motyw kolorystyczny**, aby wybrać Greens-n-Roses, Arboreal lub Meadow. Meadow używa jasnego, niemal białego interfejsu oraz wyrazistych niebieskich, koralowych i żółtych kolorów w widoku drzewa genealogicznego. Viewer automatycznie dostosowuje jasny lub ciemny wygląd do ustawień przeglądarki albo systemu operacyjnego; nie ma osobnego przełącznika wyglądu. Wybrany motyw jest zapisywany w tej przeglądarce.

## Pracuj z rekordami

Viewer wyświetla rekordy znajdujące się w projekcie. Wybierz rekord, aby sprawdzić jego szczegóły i przejść do powiązanych rekordów. Każdą osobę, rodzinę i źródło zapisuj jako osobny rekord, a następnie łącz je za pomocą odwołań.

Podczas dodawania rekordu Viewer próbuje kontynuować schemat identyfikatorów używany już przez rekordy tego typu. Numeruje od najwyższego istniejącego numeru, a nie od liczby rekordów. Działa to również w przypadku identyfikatorów zaimportowanych z GEDCOM i rozpoznawalnych konwencji w projektach YAML. Jeśli nie można wiarygodnie rozpoznać istniejącego schematu, nowe rekordy otrzymują prefiksy inspirowane GEDCOM, takie jak `@I1@` dla osób i `@F1@` dla rodzin. Istniejące identyfikatory i odwołania nigdy nie są przepisywane.

## Zrozum nazwy pól

Słownik dostarcza czytelne etykiety i organizuje pola wyświetlane w interfejsie. Klucz pola nadal jest identyfikatorem danych: zmiana etykiety nie zmienia zapisanego klucza. Możesz używać własnych kluczy; dodaj je do słownika, jeśli chcesz nadać im czytelną etykietę lub uporządkować je w widoku.

## Wyświetl podpis pod portretem rekordu

Ustaw `@meta@.image_field`, aby wskazać pole zawierające portret. Jeśli rekord ma również podpis lub informację o autorze zdjęcia, ustaw `@meta@.image_caption` na nazwę pola rekordu (na przykład `obje_titl`). Jego wartość pojawi się kursywą pod portretem na karcie szczegółów. To ustawienie nie zmienia zapisanej wartości rekordu i nie jest wyświetlane w węzłach drzewa.

## Wybierz wyświetlane warianty imienia i nazwiska

Rekord Individual może przechowywać więcej niż jeden wariant imienia i nazwiska. Viewer używa ustawień wyświetlania nazw w `@meta@`, aby wybrać tytuł osoby i nazwę pokazywaną w odwołaniach. Zmiana ustawienia wyświetlania nie przepisuje zapisanych nazw. Zobacz [Wyświetlanie nazw](specs/NAME-DISPLAY.md), gdzie znajdują się przykłady, w tym przykład dwóch małżeństw: w jednym używana jest nazwa właściwa dla danej rodziny, a w drugim — nazwa powiązanego rekordu Individual.

## Przeglądaj drzewo genealogiczne

Otwórz widok drzewa w Viewer. Wybierz węzeł, aby skupić się na danym rekordzie; użyj ustawień przodków, potomków i pozostałych pokoleń, aby zmienić zakres wyświetlanej rodziny. Używaj powiększania i przesuwania, aby poruszać się po grafie. Drzewo pokazuje relacje zapisane już w rekordach Family; nie tworzy brakujących powiązań. Szczegóły konfiguracji opisano w [Widoku drzewa](specs/TREE-VIEW.md).

## Przeglądaj powiązania źródeł

Wybierz rekord Source i użyj istniejącej akcji drzewa, aby otworzyć **Sieć źródeł**. Graf łączy źródło z osobami i rodzinami, które się na nie powołują. Wybierz połączoną osobę lub rodzinę, aby ponownie ustawić punkt początkowy grafu i odkrywać jej pozostałe powiązania ze źródłami. Jeśli dostępne są szczegóły połączenia, wskazują zdarzenie lub powtarzaną grupę, w której przywołano źródło. Sieć źródeł jest tylko do odczytu: przedstawia istniejące odwołania i nie dodaje, nie zmienia ani nie wyprowadza nowych danych genealogicznych.

## Przeglądaj oś czasu osoby

Otwórz kartę Individual i wybierz **Pokaż oś czasu**. Osobna oś SVG zbiera skonfigurowane daty tej osoby, małżeństwa i rozwody z powiązanych rekordów Family, narodziny dzieci oraz zgony współmałżonków i dzieci powiązanych przez te rodziny. Narodziny współmałżonka pozostają na osi czasu tego współmałżonka. Zgon dziecka jest pokazywany tylko wtedy, gdy mieści się w znanym okresie życia wybranego rodzica (łącznie z granicami); nieznana data urodzenia lub śmierci rodzica jest traktowana jako granica otwarta. Powiązane osoby są pokazywane tylko raz, nawet jeśli występują w kilku powiązanych rodzinach. Dodatkowe pola dat można skonfigurować w `@meta@.tree.individual.additional_dates`; użyj `event_label` dla stałej etykiety albo `event_field`, aby pobrać etykietę z tego samego wystąpienia zdarzenia. Używaj ścieżek z kropkami, takich jak `resi.date`, dla powtarzanych grup zagnieżdżonych. Każde wystąpienie zachowuje własne szczegóły i korzysta z etykiet słownika.

Przeciągaj, aby przesuwać widok, i używaj kółka myszy lub przycisków powiększania. Oś czasu dopasowuje się do dostępnego obszaru po otwarciu; użyj ikony resetowania widoku, aby ponownie ją dopasować po powiększeniu lub przesunięciu. Wybierz zdarzenie, aby zobaczyć jego szczegóły i otworzyć powiązaną osobę. Oś czasu jest widokiem tylko do odczytu, zbudowanym na podstawie istniejących rekordów; nie tworzy ani nie modyfikuje faktów genealogicznych. Zobacz [Konfigurację osi czasu osoby](specs/TREE-VIEW.md#person-timeline) i wypróbuj [przykład osi czasu osoby](samples/sample-en-person-timeline.ogf.yaml).

## Zapisz i eksportuj

Użyj opcji **Raport przodków PDF** w menu Eksport, gdy wybrany jest rekord Individual, aby utworzyć raport w poziomym układzie A4. Raport rozpoczyna się od tej osoby, przechodzi przez skonfigurowane rekordy Family w kolejnych znanych pokoleniach przodków i obejmuje wyłącznie rodzeństwo probanta. Każde następne pokolenie zawiera tylko bezpośrednich przodków; rodzeństwo przodków jest pomijane. Ostatnia sekcja przedstawia odpowiednie rekordy Family w postaci tekstu; nie rysuje diagramu rodzinnego. Użyj okna drukowania przeglądarki, aby wydrukować raport lub wybrać **Zapisz jako PDF**. Raport osadza dostępne portrety przed otwarciem widoku drukowania, także obrazy wybrane z lokalnego folderu multimediów. Każda karta osoby rezerwuje tę samą kolumnę na portret, nawet gdy obraz nie jest dostępny, dzięki czemu tekst zaczyna się w tym samym miejscu. Jeśli pod obrazem wyświetlany jest podpis portretu, to pole nie jest powtarzane w szczegółach danych. Teksty interfejsu raportu, w tym nagłówki pokoleń, są zgodne z wybranym językiem Viewer. Współmałżonkowie probanta są uwzględniani jako karty powiązanych osób. Nawigacja między rodzicami, współmałżonkami i dziećmi jest zgodna z modelem relacji GEDCOM/OGF: odnośniki z kart osób prowadzą do odpowiedniej karty rekordu Family, nigdy bezpośrednio do innego rekordu Individual. Karty Family są miejscami docelowymi tych relacji. Wartości pól używają tych samych skonfigurowanych etykiet wyboru co szczegóły kart Viewer (w tym skonfigurowanych etykiet płci), etykiety pól są wyrównane do lewej, a identyfikatory rekordów nie są widoczne w raporcie. Licznik rodzeństwa informuje, ile osób pokazano z całkowitej znanej liczby rodzeństwa. Na każdej stronie drukowanej umieszczana jest jedna lub dwie kompletne karty rekordów; karta jest przenoszona na następną stronę, zamiast dzielić ją na części, jeśli może zmieścić się w całości.

Użyj menu **YAML** na pasku narzędzi, aby **edytować YAML** w Viewer, **otworzyć plik YAML…** z komputera albo **pobrać YAML** dla całego bieżącego projektu. Użyj opcji **Eksportuj drzewo** do wyjścia PDF; SVG jest nadal dostępne w sekcji zaawansowanych formatów eksportu.

Drzewo można również wyeksportować jako SVG lub przygotować do drukowania w PDF:

- **SVG** eksportuje aktualnie wyświetlane drzewo jako grafikę wektorową bez fotografii. Opcja jest dostępna w sekcji **Zaawansowane formaty eksportu**.
- **PDF** otwiera układ do drukowania. Użyj w przeglądarce opcji **Drukuj → Zapisz jako PDF**. Układ drukowania obsługuje formaty od A4 do A0, orientację pionową lub poziomą oraz dwa tryby skalowania:
  - **Dopasuj do jednej strony** zmniejsza całe drzewo, aby zmieściło się na jednym arkuszu.
  - **Rzeczywisty rozmiar** zachowuje naturalną skalę drzewa i w razie potrzeby dzieli je na wiele stron.

Aby uzyskać czysty PDF, wybierz ten sam format papieru i orientację w oknie drukowania przeglądarki oraz wyłącz nagłówki i stopki. Sprawdź wynikowy PDF przed wysłaniem go do drukarni, szczególnie w przypadku dużego drzewa ze zdjęciami.

## Naucz się zapisywać dane genealogiczne

Przyjazne, prowadzone krok po kroku wprowadzenie znajdziesz na stronie [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/). Wyjaśnia ona, jak zapisywać osoby i rekordy rodzin, używać dat i źródeł, dodawać fotografie oraz uczyć się na kompletnych przykładach YAML.

Przycisk na pasku narzędzi **Otwórz YAML bieżącego przykładu** otwiera rzeczywisty plik wybranego przykładu. Oddzielne menu **YAML** służy do edycji lub pobierania projektu przechowywanego aktualnie w pamięci. Możesz również bezpośrednio przeglądać [przykład angielski](samples/sample-en.ogf.yaml), [przykład pochodzący z GEDCOM](samples/sample-en-from-gedcom.ogf.yaml), [przykład polski](samples/sample-pl.ogf.yaml), [przykład powtarzanych grup](samples/sample-en-repeated-events.ogf.yaml), [przykład osi czasu osoby](samples/sample-en-person-timeline.ogf.yaml), [przykład historii nazwisk w małżeństwie](samples/sample-en-marriage-name-history.ogf.yaml) oraz [przykład tradycji nazewniczych](samples/sample-en-naming-traditions.ogf.yaml). Ten przykład pokazuje również męża przyjmującego nazwisko żony (Jack White), a także Jacqueline Kennedy Onassis używającą różnych nazw w kontekście dwóch małżeństw.

## Dokumentacja techniczna

- [Specyfikacja OGF](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — zasady formatu danych.
- [Przewodnik importu GEDCOM](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — sposób zachowania importowanych informacji GEDCOM, w tym struktur powtarzanych.
- [Widok drzewa](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — konfiguracja i działanie drzewa.
- [Wyświetlanie nazw](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — warianty nazw i ustawienia ich wyświetlania.

## Udostępnij osobę

Użyj ikony udostępniania na karcie Individual, aby skopiować odnośnik do tej osoby. Jeśli rekord należy do wbudowanego przykładu, odnośnik otworzy przykład i automatycznie wybierze tę osobę.

W przypadku własnego projektu odnośnik zawiera identyfikator rekordu osoby. Wyślij również plik YAML OGF; odbiorca może otworzyć odnośnik, wczytać ten plik YAML, a Viewer wybierze osobę wskazaną w odnośniku. Dane YAML nie są przesyłane ani dołączane do odnośnika.
