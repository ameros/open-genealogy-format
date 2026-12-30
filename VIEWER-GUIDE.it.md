# Guida di Open Genealogy Viewer

Questa guida presenta le funzioni principali di Open Genealogy Viewer per lavorare con progetti genealogici.

## Aprire un progetto o provare un esempio

Usa **Progetto / esempi…** per creare un progetto vuoto o caricare un esempio. Gli esempi includono nomi dei campi in inglese e polacco, chiavi personalizzate e un esempio importato da GEDCOM.

Puoi anche creare un collegamento diretto a un esempio, a un record e a una vista del Viewer. Il parametro `sample` carica un esempio integrato; `individual`, `family` o `source` seleziona un record; `view` apre una visualizzazione. Gli ID dei record funzionano con o senza i caratteri `@` che li racchiudono.

Ad esempio, `?sample=en-timeline&individual=I-T1&view=timeline` apre la cronologia di una persona; `?sample=en-source-network&source=S1&view=source-network` apre la rete delle fonti centrata su una fonte; `?sample=en-gedcom&individual=I1604&view=map` apre la mappa della persona se sono disponibili coordinate valide. Usa `view=tree` con un record Individual o Family per aprire l’albero genealogico.

Le viste supportate sono `tree`, `timeline`, `source-network` e `map`. La vista richiesta si apre solo dopo il caricamento dell’esempio e la verifica del record. Record o viste mancanti o incompatibili producono un messaggio di stato. I vecchi collegamenti `sample` + `individual` continuano a funzionare.

## Scegliere un tema di colore

Apri **Configurazione progetto** e scegli Greens-n-Roses, Arboreal o Meadow nel selettore **Tema di colore**. Meadow offre un’interfaccia chiara, quasi bianca, e colori blu, corallo e gialli per l’albero. Viewer segue automaticamente la preferenza chiara/scura del browser o del sistema operativo; non esiste un interruttore separato per l’aspetto. Il tema scelto viene salvato in questo browser.

## Lavorare con i record

Viewer mostra i record del progetto. Selezionane uno per consultarne i dettagli e seguire i collegamenti ai record correlati. Mantieni ogni persona, famiglia e fonte in un record distinto e collegali tramite riferimenti.

Quando aggiungi un record, Viewer prova a continuare lo schema di identificatori già usato per quel tipo, contando dal numero esistente più alto e non dal numero totale dei record. Funziona con gli identificatori importati da GEDCOM e con le convenzioni YAML riconoscibili. Se lo schema non può essere identificato con sicurezza, vengono usati prefissi ispirati a GEDCOM, ad esempio `@I1@` per le persone e `@F1@` per le famiglie. Gli ID e i riferimenti esistenti non vengono mai riscritti.

## Comprendere i nomi dei campi

Il dizionario fornisce etichette leggibili e organizza i campi per la visualizzazione. La chiave del campo resta l’identificatore dei dati: cambiarne l’etichetta non rinomina la chiave salvata. Le chiavi personalizzate sono consentite; aggiungile al dizionario per assegnare un’etichetta chiara o organizzarle.

## Mostrare una didascalia sotto il ritratto

Configura `@meta@.image_field` per scegliere il campo del ritratto. Se il record include anche una didascalia o un credito fotografico, imposta `@meta@.image_caption` con il nome del campo (ad esempio `obje_titl`). Il valore appare in corsivo sotto il ritratto nella scheda dettagli. Questa impostazione non modifica il valore salvato e non viene mostrata nei nodi dell’albero.

## Scegliere quali nomi visualizzare

Un record Individual può contenere più varianti del nome. Viewer usa le impostazioni di visualizzazione dei nomi in `@meta@` per scegliere il titolo della persona e il nome mostrato nei riferimenti. Cambiare l’impostazione non riscrive i nomi registrati. Consulta [Visualizzazione dei nomi](specs/NAME-DISPLAY.md), con esempi di due matrimoni in cui uno usa un nome specifico della famiglia e l’altro riprende il nome dell’Individual collegato.

## Esplorare l’albero genealogico

Apri la vista ad albero. Seleziona un nodo per concentrarti sul relativo record; usa i controlli per antenati, discendenti e generazioni per modificare l’estensione della famiglia mostrata. Usa zoom e panoramica per muoverti nel grafico. L’albero mostra le relazioni già presenti nei record Family; non inventa relazioni mancanti. Consulta [Vista ad albero](specs/TREE-VIEW.md) per i dettagli di configurazione.

## Esplorare i collegamenti tra le fonti

Seleziona un record Source e usa l’azione ad albero per visualizzare la **Rete delle fonti**. Il grafico collega la fonte alle persone e alle famiglie che la citano. Seleziona una persona o famiglia collegata per ricentrare il grafico su quel record ed esplorare gli altri collegamenti alle fonti. Quando disponibili, i dettagli indicano l’evento o il gruppo ripetuto in cui la fonte è citata. La rete è di sola lettura: mostra i riferimenti esistenti e non aggiunge, modifica o deduce dati genealogici.

## Esplorare la cronologia di una persona

Apri una scheda Individual e scegli **Mostra cronologia**. La cronologia SVG raccoglie le date configurate della persona, matrimoni e divorzi dai record Family collegati, nascite dei figli e decessi dei coniugi e dei figli collegati tramite quelle famiglie. La nascita di un coniuge resta nella cronologia del coniuge stesso. La morte di un figlio viene mostrata solo se ricade nella vita nota del genitore selezionato, estremi inclusi; una data di nascita o morte sconosciuta del genitore è considerata un limite aperto. Le persone correlate compaiono una sola volta anche se presenti in più famiglie collegate.

Configura date aggiuntive in `@meta@.tree.individual.additional_dates`. Usa `event_label` per un’etichetta fissa o `event_field` per ricavare l’etichetta dalla stessa occorrenza dell’evento. I percorsi con punti, come `resi.date`, indicano gruppi annidati ripetuti. Ogni occorrenza mantiene i propri dettagli e usa le etichette del dizionario.

Trascina per spostare la vista e usa la rotellina o i pulsanti di zoom. All’apertura la cronologia si adatta allo spazio disponibile; l’icona di ripristino la adatta di nuovo. Seleziona un evento per vederne i dettagli e aprire una persona collegata. La cronologia è una vista di sola lettura e non crea né modifica fatti genealogici. Consulta [Configurazione della cronologia](specs/TREE-VIEW.md#person-timeline) e prova l’[esempio della cronologia](samples/sample-en-person-timeline.ogf.yaml).

## Salvare ed esportare

Con un record Individual selezionato, usa **Rapporto antenati PDF** nel menu Esporta per creare un rapporto A4 orizzontale. Inizia da quella persona, segue i record Family configurati attraverso le generazioni note degli antenati e include solo i fratelli del probando. Le generazioni successive contengono solo antenati diretti; i fratelli degli antenati sono esclusi. L’ultima sezione riproduce come testo i record Family pertinenti, senza disegnare un diagramma familiare. Usa la finestra di stampa del browser per stampare o scegliere **Salva come PDF**.

Il rapporto incorpora i ritratti disponibili prima di aprire la stampa, comprese le immagini selezionate da una cartella multimediale locale. Ogni scheda riserva la stessa colonna per il ritratto anche quando manca un’immagine, così il testo resta allineato. La didascalia mostrata sotto il ritratto non viene ripetuta nei dettagli. I testi del rapporto, compresi i titoli delle generazioni, seguono la lingua selezionata nel Viewer. I coniugi del probando sono inclusi come schede correlate. La navigazione tra genitori, coniugi e figli segue il modello GEDCOM/OGF: i collegamenti dalle schede delle persone puntano al record Family pertinente, mai direttamente da un Individual a un altro. I valori usano le stesse etichette di scelta delle schede Viewer; le etichette dei campi sono allineate a sinistra e gli identificatori sono nascosti. Il conteggio dei fratelli indica quanti ne vengono mostrati rispetto al totale noto. Ogni pagina raggruppa una o due schede complete; una scheda che può stare intera viene spostata alla pagina successiva anziché essere divisa.

Il menu **YAML** consente di modificare YAML nel Viewer, aprire un file YAML dal computer o scaricare l’intero progetto. Usa **Esporta albero** per l’output PDF; SVG resta disponibile nei formati di esportazione avanzati.

L’albero può anche essere esportato in SVG o preparato per la stampa PDF:
- **SVG** esporta l’albero visualizzato come grafica vettoriale senza fotografie; si trova in **Formati di esportazione avanzati**.
- **PDF** apre un layout di stampa. Nel browser scegli **Stampa → Salva come PDF**. Sono supportati i formati da A4 ad A0, verticale o orizzontale, e due modalità: **Adatta a una pagina** riduce l’intero albero a un foglio; **Dimensioni effettive** mantiene la scala originale e lo distribuisce su più pagine se necessario.

Per un PDF pulito, seleziona lo stesso formato carta e orientamento nella finestra di stampa e disattiva intestazioni e piè di pagina. Controlla il PDF prima di inviarlo in tipografia, soprattutto per alberi grandi con fotografie.

## Imparare a scrivere dati genealogici

Visita [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) per un’introduzione guidata alla scrittura di record di persone e famiglie, all’uso di date e fonti, all’aggiunta di fotografie e agli esempi YAML completi.

Il pulsante **Apri YAML dell’esempio corrente** apre il file effettivo dell’esempio selezionato. Il menu **YAML** separato permette di modificare o scaricare il progetto attualmente in memoria. Puoi anche consultare gli esempi [inglese](samples/sample-en.ogf.yaml), [derivato da GEDCOM](samples/sample-en-from-gedcom.ogf.yaml), [polacco](samples/sample-pl.ogf.yaml), [gruppi ripetuti](samples/sample-en-repeated-events.ogf.yaml), [cronologia](samples/sample-en-person-timeline.ogf.yaml), [storia dei nomi nei matrimoni](samples/sample-en-marriage-name-history.ogf.yaml) e [tradizioni onomastiche](samples/sample-en-naming-traditions.ogf.yaml). L’esempio mostra anche un marito che assume il cognome della moglie (Jack White) e Jacqueline Kennedy Onassis che usa nomi contestuali diversi in due matrimoni.

## Documentazione tecnica

- [Specifiche OGF](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — regole del formato dei dati.
- [Guida all’importazione GEDCOM](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — conservazione delle informazioni importate, comprese le strutture ripetute.
- [Vista ad albero](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — configurazione e comportamento dell’albero.
- [Visualizzazione dei nomi](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — varianti dei nomi e impostazioni di visualizzazione.

## Condividere una persona

Usa l’icona di condivisione nella scheda Individual per copiare un link alla persona. Se il record appartiene a un esempio integrato, il link apre l’esempio e seleziona automaticamente la persona.

Per un progetto personale, il link contiene l’ID del record della persona. Invia anche il file YAML OGF: il destinatario può aprire il link, caricare il file e Viewer selezionerà la persona indicata. I dati YAML non vengono caricati né inclusi nel link.
