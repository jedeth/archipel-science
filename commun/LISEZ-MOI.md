# Le dossier commun

Ce que **le jeu** (`jeu-physique/`) et **l'appli de la famille** (`olympiade/`) lisent tous les deux.
Créé le 4 décembre 2026, quand les deux dépôts sont devenus un seul (voir `UN-SEUL-DEPOT.md` à la racine).

## Ce qu'il contient

| Fichier | Ce que c'est | Qui l'écrit |
|---|---|---|
| `journal.js` | Les règles du journal : ce qu'est un fait bien formé, dans quel ordre on range les faits, ce qui compte après un « Tout effacer ». | à la main |
| `journal.test.js` | Les essais de ces règles. | à la main |
| `adaptatif.js` | Le cœur de l'engin adaptatif : où en est une compétence, son poids dans le tirage (avec le rappel espacé), le tirage au sort pondéré, l'échelle des modes de saisie (trous, tuiles, chasse à l'erreur), l'espacement des exercices, l'enregistrement d'une réponse. Sorti de l'appli le 10/12/2026 (tranche E1 du recadrage), pour que le jeu s'en serve aussi. Ses réglages (`CONFIG`) se changent ici. | à la main |
| `adaptatif.test.js` | Les essais du cœur, dont un qui relit le fichier pour vérifier les règles 2 et 3 ci-dessous. | à la main |
| `boite-a-cartes.js` | La boîte à cartes de la révision (`REVISION.md`) : les quatre cases, les intervalles, les cartes dues aujourd'hui. Sortie du jeu le 16/12/2026 (tranche A3), pour que la page du parent compte comme le jeu. Ses essais sont dans le jeu : `jeu-physique/src/revision/boite.test.js`. | à la main |
| `en-tete-des-cartes.js` | Les quatre réglages de l'en-tête des cartes du jeu (la classe, le cycle, les deux, rien), choisis par le parent pour chaque enfant (tranche M4b, 16/12/2026). Le serveur refuse le reste, la page du parent les propose, le jeu les lit chez son hôte. Ses essais : `en-tete-des-cartes.test.js`. | à la main |
| `chapitres-du-moment.js` | Les chapitres que le parent choisit pour la classe (« en ce moment », « vu en classe »), et, depuis le 23/12/2026, les compétences du jeu de chaque chapitre (`COMPETENCES_DES_CHAPITRES`), que la séance du jeu et le compte des devoirs lisent. Ses essais : `chapitres-du-moment.test.js`. | à la main |
| `devoirs.js` | Compter un devoir (23/12/2026, les devoirs dans le jeu) : la fin du jour d'échéance, les chapitres d'un devoir, si une réponse du jeu est dans son périmètre, son avancement. Lu par l'appli (`olympiade/client/js/devoirs.js`, qui y ajoute ses gabarits) et par le jeu (`jeu-physique/src/lib/devoirs.js`). Ses essais : `devoirs.test.js`. | à la main |
| `titres-du-jeu.js` | Le titre de chaque étape et de chaque carte du jeu : `air1` s'appelle « Le verre retourné ». Et, depuis le 16/12/2026, les étapes qui ont une carte à réviser (`revisables`). | **un outil** : `npm run titres`, dans `jeu-physique/` |
| `package.json` | Une seule information utile : `"type": "module"`. Elle dit à Node que les fichiers d'ici s'écrivent avec `import` et `export`. | à la main |

## Pourquoi un dossier à part

Avant, la règle « qu'est-ce qu'un fait bien formé » était écrite **trois fois** : dans le jeu, dans le serveur, dans la page du parent. Trois copies finissent toujours par diverger, et un fait accepté d'un côté se retrouve refusé de l'autre. Ici, la règle est écrite **une fois**, et trois lecteurs l'importent.

Pourquoi pas dans `jeu-physique/src/` ? Parce que, sur le serveur, le dossier du jeu n'est pas dans l'image Docker de l'appli : il y est seulement **branché** au démarrage. Si le serveur lisait ses règles dans un dossier branché, il ne démarrerait plus le jour où ce dossier manque. Le dossier commun, lui, est **copié dans l'image**.

## Trois lecteurs, trois façons d'y arriver

| Lecteur | Comment il écrit l'adresse | Ce qui la résout |
|---|---|---|
| Le jeu (`jeu-physique/src/lib/journal.js`) | `"../../../commun/journal.js"` | Vite, au moment de `npm run build` : le fichier est recopié dans le jeu assemblé. |
| Le serveur (`olympiade/outils/journal-du-jeu.js`) | `'../../commun/journal.js'` | Node, sur le disque. Dans l'image Docker, le dossier est à `/app/commun`, à côté de `/app/olympiade`. |
| La page du parent (`olympiade/client/js/…`) | `'../../../commun/journal.js'` | Le navigateur. Il ne peut pas remonter plus haut que la racine du site : il demande `/commun/journal.js`, et `serveur.js` sert à cette adresse les fichiers `.js` de ce dossier, sauf les essais, **seulement à qui est connecté**. |

**Le cœur de l'engin** (`adaptatif.js`) suit les mêmes chemins. L'appli l'importe dans `olympiade/client/js/adaptatif.js` (`'../../../commun/adaptatif.js'`), qui le réexporte au reste de l'appli : le navigateur le demande à `/commun/adaptatif.js` (page de l'élève, page du parent), et Node le lit sur le disque (le serveur, `outils/compte.js`, les essais). Depuis la tranche E2 (10/12/2026), le jeu l'importe aussi, par Vite : « Ma séance » (`jeu-physique/src/seance/seance.js` et `chez-l-hote.js`) tire ses exercices de vecteurs avec lui, et range les réponses dans la progression de l'appli au même format.

## Les règles à tenir ici

1. **Rien de secret.** Les fichiers `.js` de ce dossier sont envoyés au navigateur de quiconque est connecté à l'appli. Ni mot de passe, ni clé, ni nom d'enfant.
2. **Aucun `import` hors de ce dossier.** Un fichier d'ici ne dépend de rien d'extérieur : ni d'une bibliothèque, ni du navigateur, ni de Node. C'est ce qui permet aux trois lecteurs de le lire. Seule exception, depuis le 16/12/2026 : un voisin (`boite-a-cartes.js` importe `./journal.js`), que les trois lecteurs savent trouver.
3. **Du calcul pur.** Une fonction reçoit des valeurs et en rend d'autres. Pas d'horloge, pas de fichier, pas de réseau : ces choses-là restent chez celui qui appelle.
4. **Chaque côté garde ses propres limites.** Le serveur ajoute ses plafonds à lui (longueur d'un nom, poids d'un fait) dans `olympiade/outils/journal-du-jeu.js`. La règle commune dit ce qu'est un fait ; elle ne dit pas ce qu'un serveur accepte de ranger.
5. **Les réglages de l'engin ne s'écrivent qu'une fois, ici.** Le `CONFIG` de l'appli recopie celui de `adaptatif.js` puis ajoute les siens (défi, astéroïdes, dragon…). Un essai de l'appli (`olympiade/test/adaptatif-commun.test.js`) échoue si l'un de ces réglages a été réécrit de son côté avec une autre valeur.
6. **`titres-du-jeu.js` ne se modifie pas à la main.** On change un titre dans le jeu, puis on lance `npm run titres` dans `jeu-physique/`. Un essai du jeu (`src/lib/titres.test.js`) échoue tant que ce n'est pas fait.

## Lancer les essais

À la racine du dépôt : `npm run test:commun`. Ou les trois suites d'un coup : `npm test`.
