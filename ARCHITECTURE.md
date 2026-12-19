# Le plan du dépôt

*Créé le 17 décembre 2026 (tranche « confort et P2 », `PROCHAINE-TRANCHE.md` de 16 h 30), à tenir à jour comme `HISTOIRE.md` : quand une tranche ajoute un dossier, change le rôle d'un fichier ou une brique d'architecture, elle met cette page à jour dans le même mouvement. Pour le reste, la carte d'entrée est `ETAT-DE-LA-PLATEFORME.md` ; la règle du travail, `CLAUDE.md`.*

## Les trois morceaux

| Dossier | Ce que c'est |
|---|---|
| `jeu-physique/` | **Le jeu de sciences** : Svelte 5 et Vite, la carte des îles, l'océan des cartes, les étapes, les ateliers. Sert aussi de site installable, hors ligne. Essais : `npm test` (vitest), et les essais navigateur de `jeu-physique/essais/` (Playwright, Python). |
| `olympiade/` | **L'appli de la famille** (Express) : les comptes, la page du parent, l'exerciseur d'algèbre, la progression et le journal du jeu. Elle sert le jeu sous `/jeu-physique/`. Son propre `CLAUDE.md` et `REPRISE.md`. |
| `commun/` | Ce que l'appli et le jeu partagent : le cœur de l'engin adaptatif, les règles du journal, la boîte de révision, les titres du jeu (fabriqués), les valeurs de l'en-tête des cartes. |

Et autour : `journal/` (les décisions), `audits/`, `decouverte/`, `blender/` (l'agent Blender), `chimiodex/`, `veille/`, des documents de conception à la racine.

## Le jeu, `jeu-physique/src/`

- `App.svelte` : l'aiguillage des écrans. Depuis le 17/12, il décide **avant** tout dessin si les étapes en préparation sont cachées (correctif C : `masquerLesEtapesEnPreparation`, `carte/chantiers.js`, d'après `cacherLesEtapesEnPreparation`, `lib/hote.js`).
- **`accueil/`** (18/12, V2-C) : **`Aujourd-hui.svelte`**, l'écran de la journée de l'enfant : une découverte, un entraînement, trois révisions au plus, le devoir s'il y en a un, et les trois lieux (Aujourd'hui, Le monde, Mon album). C'est l'accueil par défaut d'un compte d'enfant (vue « auto » d'`App.svelte`) ; `#aujourd-hui` l'ouvre, `#portes` ouvre les portes, et le choix entre les deux accueils est retenu le temps de la bascule. Additif : les portes, la carte, l'océan et « Ma séance » restent joignables. Depuis le 19/12, « Mon album » ouvre l'album unifié (`album/`), et les portes restent derrière « Revenir à l'ancien accueil » (décision J11).
- **`album/`** (19/12, V2-C) : « Mon album », toutes les cartes gagnées, île par île. **`album.js`** calcule, sans DOM (`monAlbum(traverses)` → `{ gagnees, ilesCommencees, sections }`) : une section par île commencée, dans l'ordre du catalogue ; ses anciennes cartes gagnées (`grille`) et ses rangées de briques (`rangeesDeLIle` de `ocean/brique.js`) qui ont au moins une brique gagnée. **`MonAlbum.svelte`** l'affiche (`RangeesDeBriques` réemployé, la carte en grand dans une surcouche reprise de `FicheDeLIle.svelte`) ; `#mon-album` l'ouvre. Les traversées se calculent comme dans l'océan (le carnet, le laboratoire, les parenthèses).
- `carte/` : la carte des îles, ce qui se joue (`chantiers.js`) et les lignes de chaque île (`iles/<île>.js` pour les étapes jouables, `.suite.js` pour les autres).
- `ocean/` : les cartes à collectionner. `cartes.js`, `figures.js` et `catalogue.js` sont **fabriqués** par `outils/ocean/fabriquer.mjs` à partir de `outils/ocean/sources/` (les lots `lycee-1.js` à `lycee-14.js`, etc.) : on ne les retouche jamais à la main. `brique.js` déduit ce que porte une carte au moule de la brique. Depuis le 18/12 (« la chimie au propre ») :
  - la fabrique pose l'**espace fine insécable** (U+202F) avant ; : ? ! » et après « dans tous les textes des cartes (`aLaFrancaise`, `fabriquer.mjs`) ;
  - une carte peut porter la clé **`volume`** : ses molécules, montrées en boules et bâtons sur le recto de la brique à la place du dessin (`ocean/volume.js`, sauf sur la vignette).
- `episodes/` : les épisodes faits à la main (le ressort, l'eau…) et `episodes/moule/`, qui joue toutes les autres étapes à partir de leur **fiche** (`moule/contenus/<île>.js`) ; une étape du lycée ne se joue que si elle est inscrite dans `FICHES_DU_LYCEE` (`moule/moule.js`).
- `ateliers/` : l'atelier (`Atelier.svelte`, un canevas) et ses **mondes** (`ateliers/mondes/`, un fichier par monde, branché dans `mondes/index.js`). Depuis le 17/12 :
  - le canevas dessine à sa **taille affichée × la densité de l'écran** (correctif A) ;
  - un monde peut avoir une fonction `preparer()`, que l'atelier appelle une fois, en arrière-plan, pour demander à **Giac** ce qui doit être vrai (correctifs D et E) ;
  - **`mondes/pente.js`** (la dérivation, P1) et **`mondes/roue.js`** (la trigonométrie, P2) s'en servent : dérivées, valeurs exactes, identité cos² + sin² = 1.
  - **`mondes/transformations.js`** (18/12, P4b) : six modes de la chimie de première branchés dans le monde de la mole (`mondes/mole.js`), comme `molecules.js` dans celui de l'atome. Il y a l'avancement, le volume molaire, le titrage, le couple acide-base, les demi-équations et les carburants. La **burette** (`dessinerLaBurette`, partagée par le titrage et le couple) et les **barres d'énergie** sont des dessins du canevas, pas des composants. Une clé de réglage est commune à tous les mondes (`VALEURS_PAR_DEFAUT`, `atelier.js`) : elle doit être unique ;
  - **`mondes/algebre-et-hasard.js`** (19/12, P3) : sept modes de l'algèbre et des probabilités de première, en « paquets » branchés sur cinq mondes par **`brancherLesModes`** (`mondes/commun.js`), une ligne en bas de chaque monde hôte : `marches` dans les réels, `propre` dans la pente, `racines` dans la balance, `scalaire` et `rond` dans le repère, `portes` et `gains` dans le hasard. Le monde hôte est changé sur place (le même objet dans `MONDES_A_CURSEUR`) ; ses modes d'avant ne bougent pas. Une donnée peut cacher ce qui répondrait au pari à l'ouverture (`vraie: 0`, `prevue: 0`) ;
  - depuis le 18/12, un monde peut dire quelle molécule il montre (`avecVolume`, `volume`) : l'atelier ajoute alors un bouton « Voir en 3D » (le monde de l'atome, modes `alcanes`, `isomeres`, `groupes`, `mondes/molecules.js`).
- `clavier/` : le clavier mathématique (MathLive, `SaisieMath.svelte`, `Pave.svelte`, les pavés de `touches.js`) et, depuis le 17/12, **la calculatrice** (`Calculatrice.svelte`, `calculatrice.js`) : exacte par Giac, décimale à la demande, proposée ou retirée par chaque défi (clé `calculatrice`).
- `lib/giac.js` : la seule porte vers Giac (Xcas en WebAssembly, `public/vendor/giac/`), hors ligne. **`lib/giac-pour-les-essais.js`** charge le même Giac sous Node, pour que les essais comparent au vrai Giac.
- **La molécule en volume** (18/12) : `lib/molecule-3d.js` et `composants/Molecule3D.svelte`, nés pour le Chimiodex (des boules et des bâtons en SVG, qu'on tourne au doigt), servent aussi hors du Chimiodex : sur le recto des briques de chimie et dans l'atelier. **`lib/geometrie-alcanes.js`** calcule la place des atomes des alcanes (chaîne en zigzag, ramifications, angle du tétraèdre 109,5°) et des molécules à groupe (–OH, –COOH, –NH₂), au format de `molecule-3d.js`. Pas de Blender ni de three.js pour une molécule.
- `lib/hote.js`, `hote.svelte.js` : ce que le jeu lit chez l'appli qui l'a ouvert (la progression, l'en-tête des cartes, `montrerEnPreparation`).
- `notions/` : la carte des notions (notions, étapes, sortes, noms courts, talons, filières). `parcours/` : les parcours par classe (`PARCOURS` montrés, `PARCOURS_EN_PREPARATION` non).
- `revision/`, `seance/`, `portes/`, `recherche/`, `registre/`, `conferencier/`, `imprimer/`, `hors-ligne/` : la révision des cartes, « Ma séance », les portes d'entrée, la recherche, le registre des défis, le film d'un chapitre, la planche à imprimer, le site hors ligne.
- **`seance/aujourdhui.js`** (18/12, V2-C) : le compositeur de la journée, logique pure (`journeeDe`). La découverte est la prochaine étape non traversée du parcours de la classe, en alternant maths et physique-chimie un jour sur deux, et en sautant une étape dont un prérequis du cycle de l'enfant n'est pas traversé. L'entraînement est « Ma séance » sur la compétence la plus fragile, lue dans les comptes de l'hôte. Les révisions sont les cartes dues de la boîte, trois au plus.

## L'appli, `olympiade/`

`serveur.js` (les routes : `docs/routes.md`), `client/` (servi tel quel), `prive/parent.html` (la page du parent, servie au seul rôle parent), `data/` (hors git en production). Le parent y règle, par enfant, l'en-tête des cartes du jeu et, depuis le 17/12, « montrer les étapes en préparation » (`POST /api/parent/en-preparation/:eleve`).

**Le tableau de bord du parent** (19/12, V2-F) : en tête de l'onglet de chaque enfant (section `#tableau` de `prive/parent.html`, écrite par `rendreTableau` dans `client/js/parent.js`), sa semaine en trois chiffres, où il en est, et ce qu'il a croisé en construction ; l'inventaire d'avant suit, replié (`#inventaire`). Le calcul est dans **`client/js/tableau-de-bord.js`** (pur, testé en Node) : il lit le journal du jeu, la progression de l'appli (`historique`, `validees`), l'état des compétences (`suivi.js`) et les titres du jeu, dont la partie **`iles`** (le nom de chaque île et ses étapes, écrite par `npm run titres` depuis le 19/12). Le fait **`etape-en-construction`** (`commun/journal.js`) est noté par la carte du jeu (`Carte.svelte`, `choisirLEtape`) quand l'enfant touche une étape en construction, une fois par étape et par jour.

## La règle de vérité

Toute vérité algébrique ou analytique du jeu, et toute réponse tapée par l'enfant, passent par **Giac**. Le codage en dur ne sert que de repli, tant que Giac se charge, et les essais le comparent au vrai Giac.
