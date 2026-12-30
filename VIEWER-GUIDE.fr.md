# Guide de l’Open Genealogy Viewer

Ce guide présente les principales fonctions de l’Open Genealogy Viewer pour travailler avec des projets généalogiques.

## Ouvrir un projet ou essayer un exemple

Utilisez **Projet / exemples…** pour créer un projet vide ou charger un exemple. Les exemples comprennent des champs en anglais et en polonais, des clés personnalisées ainsi qu’un exemple importé depuis GEDCOM.

Vous pouvez aussi créer un lien direct vers un exemple, une fiche et une vue du Viewer. Le paramètre `sample` charge un exemple intégré ; `individual`, `family` ou `source` sélectionne une fiche ; `view` ouvre une visualisation. Les identifiants fonctionnent avec ou sans les caractères `@` qui les entourent.

Par exemple, `?sample=en-timeline&individual=I-T1&view=timeline` ouvre la chronologie d’une personne ; `?sample=en-source-network&source=S1&view=source-network` ouvre le réseau de sources centré sur une source ; `?sample=en-gedcom&individual=I1604&view=map` ouvre la carte de la personne si des coordonnées valides sont disponibles. Utilisez `view=tree` avec une fiche Individual ou Family pour ouvrir l’arbre généalogique.

Les vues prises en charge sont `tree`, `timeline`, `source-network` et `map`. La vue demandée ne s’ouvre qu’après le chargement de l’exemple et la vérification de la fiche. Une fiche ou une vue absente ou incompatible déclenche un message d’état. Les anciens liens `sample` + `individual` continuent de fonctionner.

## Choisir un thème de couleurs

Ouvrez **Configuration du projet** et choisissez Greens-n-Roses, Arboreal ou Meadow dans le sélecteur **Thème de couleurs**. Meadow propose une interface très claire et des couleurs bleues, corail et jaunes pour l’arbre. Le Viewer suit automatiquement les préférences clair/sombre du navigateur ou du système ; il n’existe pas de commutateur d’apparence distinct. Le thème choisi est enregistré dans ce navigateur.

## Travailler avec les fiches

Le Viewer affiche les fiches du projet. Sélectionnez-en une pour consulter ses détails et suivre les liens vers les fiches associées. Enregistrez chaque personne, famille et source dans une fiche distincte et reliez-les par des références.

Lors de la création d’une fiche, le Viewer tente de poursuivre le modèle d’identifiants déjà utilisé pour ce type, en comptant à partir du numéro le plus élevé et non du nombre de fiches. Cela fonctionne avec les identifiants importés de GEDCOM et les conventions YAML reconnaissables. Si le modèle ne peut pas être déterminé de façon fiable, des préfixes inspirés de GEDCOM sont utilisés, par exemple `@I1@` pour les personnes et `@F1@` pour les familles. Les identifiants et références existants ne sont jamais réécrits.

## Comprendre les noms de champs

Le dictionnaire fournit des libellés lisibles et organise l’affichage des champs. La clé reste l’identifiant des données : modifier son libellé ne renomme pas la clé enregistrée. Les clés personnalisées sont autorisées ; ajoutez-les au dictionnaire pour leur attribuer un libellé ou les organiser.

## Afficher une légende sous un portrait

Configurez `@meta@.image_field` pour choisir le champ du portrait. Si la fiche comporte une légende ou un crédit photo, définissez `@meta@.image_caption` avec le nom de ce champ (par exemple `obje_titl`). Sa valeur apparaît en italique sous le portrait de la fiche détaillée. Ce réglage ne modifie pas la donnée enregistrée et n’apparaît pas dans les nœuds de l’arbre.

## Choisir les noms affichés

Une fiche Individual peut contenir plusieurs variantes de nom. Le Viewer utilise les paramètres d’affichage des noms dans `@meta@` pour choisir le titre d’une personne et le nom utilisé dans les références. Modifier ce paramètre ne réécrit pas les noms enregistrés. Consultez [Affichage des noms](specs/NAME-DISPLAY.md), qui présente notamment un exemple de deux mariages avec un nom propre à une famille et un autre nom repris de la fiche Individual liée.

## Explorer l’arbre généalogique

Ouvrez la vue Arbre. Sélectionnez un nœud pour centrer l’affichage sur cette fiche ; utilisez les commandes relatives aux ancêtres, descendants et générations pour modifier l’étendue de l’arbre. Zoomez et déplacez-vous dans le graphe. L’arbre affiche les relations déjà présentes dans les fiches Family ; il n’invente aucune relation manquante. Consultez [Vue Arbre](specs/TREE-VIEW.md) pour les réglages.

## Explorer les liens entre sources

Sélectionnez une fiche Source et utilisez l’action Arbre pour afficher le **Réseau de sources**. Le graphe relie cette source aux personnes et familles qui la citent. Sélectionnez une personne ou une famille liée pour recentrer le graphe et explorer ses autres sources. Lorsque ces informations existent, les détails indiquent l’événement ou le groupe répété où la source est citée. Le réseau est en lecture seule : il affiche les références existantes et n’ajoute, ne modifie ni ne déduit aucune donnée généalogique.

## Explorer la chronologie d’une personne

Ouvrez une fiche Individual et choisissez **Afficher la chronologie**. La chronologie SVG rassemble les dates configurées de cette personne, les mariages et divorces des fiches Family liées, les naissances des enfants et les décès des conjoints et enfants associés par ces familles. La naissance d’un conjoint reste sur sa propre chronologie. Le décès d’un enfant n’est affiché que s’il se situe dans la durée de vie connue du parent sélectionné, bornes incluses ; une date de naissance ou de décès inconnue du parent est considérée comme une borne ouverte. Une personne liée n’apparaît qu’une fois, même si elle figure dans plusieurs familles.

Configurez les dates supplémentaires dans `@meta@.tree.individual.additional_dates`. Utilisez `event_label` pour un libellé fixe ou `event_field` pour reprendre le libellé de la même occurrence d’événement. Les chemins avec points, comme `resi.date`, permettent de désigner des groupes imbriqués répétés. Chaque occurrence conserve ses détails et utilise les libellés du dictionnaire.

Faites glisser pour déplacer la vue et utilisez la molette ou les boutons de zoom. La chronologie s’adapte à l’espace disponible à l’ouverture ; l’icône de réinitialisation permet de l’ajuster à nouveau. Sélectionnez un événement pour consulter ses détails et ouvrir une personne liée. Cette vue est en lecture seule et ne crée ni ne modifie de faits généalogiques. Consultez [Configuration de la chronologie](specs/TREE-VIEW.md#person-timeline) et essayez l’[exemple de chronologie](samples/sample-en-person-timeline.ogf.yaml).

## Enregistrer et exporter

Avec une fiche Individual sélectionnée, utilisez **Rapport d’ascendance PDF** dans le menu Exporter pour créer un rapport A4 paysage. Il commence par cette personne, suit les fiches Family configurées à travers les générations d’ancêtres connues et n’inclut que la fratrie du probant. Les générations suivantes ne contiennent que les ancêtres directs ; la fratrie des ancêtres est exclue. La dernière section reproduit sous forme de texte les fiches Family concernées, sans dessiner de diagramme familial. Utilisez la boîte de dialogue d’impression du navigateur pour imprimer ou choisir **Enregistrer au format PDF**.

Le rapport intègre les portraits disponibles avant l’ouverture de l’aperçu d’impression, y compris les images d’un dossier multimédia local. Chaque fiche réserve la même colonne pour le portrait, même en l’absence d’image, afin d’aligner le texte. Une légende affichée sous le portrait n’est pas répétée dans les détails. Les textes du rapport, y compris les titres de génération, suivent la langue du Viewer. Les conjoints du probant apparaissent comme fiches associées. La navigation entre parents, conjoints et enfants suit le modèle relationnel GEDCOM/OGF : les liens des fiches individuelles mènent à la fiche Family concernée, jamais directement d’une personne à une autre. Les valeurs utilisent les mêmes libellés de choix que les cartes du Viewer ; les libellés de champs sont alignés à gauche et les identifiants sont masqués. Le nombre de frères et sœurs indique combien sont affichés sur le total connu. Chaque page regroupe une ou deux fiches complètes ; une fiche qui tient entière est déplacée à la page suivante plutôt que coupée.

Le menu **YAML** permet de modifier le YAML dans le Viewer, d’ouvrir un fichier YAML de votre ordinateur ou de télécharger le projet complet. Utilisez **Exporter l’arbre** pour la sortie PDF ; le SVG reste disponible dans les formats d’export avancés.

L’arbre peut être exporté en SVG ou préparé pour l’impression PDF :
- **SVG** exporte l’arbre affiché sous forme vectorielle, sans photographies. Cette option se trouve dans **Formats d’export avancés**.
- **PDF** ouvre une mise en page d’impression. Choisissez **Imprimer → Enregistrer au format PDF** dans le navigateur. Les formats A4 à A0, portrait ou paysage, sont pris en charge, avec deux modes : **Ajuster à une page** réduit tout l’arbre à une feuille ; **Taille réelle** conserve son échelle et le répartit sur plusieurs pages si nécessaire.

Pour obtenir un PDF propre, choisissez le même format et la même orientation dans la boîte d’impression et désactivez les en-têtes et pieds de page. Vérifiez le PDF avant de l’envoyer à l’imprimeur, surtout pour un grand arbre avec des photos.

## Apprendre à écrire des données généalogiques

Consultez [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) pour une introduction progressive à la création de fiches de personnes et de familles, aux dates, aux sources, aux photographies et aux exemples YAML complets.

Le bouton **Ouvrir le YAML de l’exemple actuel** ouvre le fichier réel de l’exemple sélectionné. Le menu **YAML** séparé permet de modifier ou télécharger le projet actuellement en mémoire. Vous pouvez aussi consulter directement les exemples [anglais](samples/sample-en.ogf.yaml), [issu de GEDCOM](samples/sample-en-from-gedcom.ogf.yaml), [polonais](samples/sample-pl.ogf.yaml), [groupes répétés](samples/sample-en-repeated-events.ogf.yaml), [chronologie](samples/sample-en-person-timeline.ogf.yaml), [historique des noms après mariage](samples/sample-en-marriage-name-history.ogf.yaml) et [traditions de nommage](samples/sample-en-naming-traditions.ogf.yaml). L’exemple montre notamment un mari prenant le nom de son épouse (Jack White), ainsi que Jacqueline Kennedy Onassis utilisant des noms différents dans le contexte de deux mariages.

## Documentation technique

- [Spécification OGF](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — règles du format de données.
- [Guide d’import GEDCOM](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — conservation des informations GEDCOM importées, y compris les structures répétées.
- [Vue Arbre](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — configuration et comportement de l’arbre.
- [Affichage des noms](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — variantes de noms et paramètres d’affichage.

## Partager une personne

Utilisez l’icône de partage sur une fiche Individual pour copier un lien vers cette personne. Si la fiche appartient à un exemple intégré, le lien ouvre l’exemple et sélectionne automatiquement la personne.

Pour votre propre projet, le lien contient l’identifiant de la personne. Envoyez également le fichier YAML OGF : le destinataire pourra ouvrir le lien, charger ce fichier et le Viewer sélectionnera la personne indiquée. Les données YAML ne sont ni téléversées ni incluses dans le lien.
