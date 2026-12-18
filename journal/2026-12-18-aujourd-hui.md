# « Aujourd'hui », premier pas : l'écran de la journée — 18/12/2026

**Statut :** fait sur la branche `aujourd-hui` (partie de `main` à `388da1d`). `npm test` vert ; `brique.py` vert sur un assemblage frais ; captures regardées. Pas en ligne : Côme joue toujours la version du 11.
**Participants :** Jérôme et Claude sur claude.ai (`PROCHAINE-TRANCHE.md`, version du 18/12 à 15 h 30), Claude Code sur le PC.

## Les décisions de Jérôme et de claude.ai

- La PR #88 (P4b) est fusionnée : la chimie de première est finie.
- Les cinq corrections du journal de P4b sont acceptées et faites en tête de cette tranche (partie A).
- La tranche : **V2-C, « Aujourd'hui », premier pas**. C'est un chantier de structure, **additif** : on ajoute un accueil, on ne retire aucune porte.

## Ce qui est fait

### A. Les cinq corrections de chimie

1. **Le résumé de `douzaine8`** est remplacé, mot pour mot (147 signes). L'exception « résumé long admis » est retirée de `brique.test.js`.
2. **`douzaine10` passe à 20 °C** : « environ 24 L à 20 °C » dans le résumé, et « (20 °C, pression atmosphérique) » dans la règle.
3. **La pastille de `douzaine8`** : « Gay-Lussac décrit la burette en 1824 ; en 1832, il dose ainsi l'argent des monnaies. »
4. **La pastille de `rouille6`** : « Lavoisier explique en 1777 combustion et calcination par l'oxygène ; … »
5. **Un nombre et son unité ne se séparent plus, sur toutes les cartes.** C'est fait dans la fabrique (`aLaFrancaise`, `fabriquer.mjs`) :
   - l'espace (ordinaire ou fine) entre un nombre et une unité devient une espace insécable (U+00A0). La liste `UNITES` va de °C à €, et l'unité doit être un mot entier : « 2 m » est lié, « 2 minutes » ne l'est pas ;
   - **en plus**, l'espace qui groupe les chiffres par trois (« 1 000 », « 6 000 000 ») devient une espace fine insécable. C'est le même défaut : la phrase de `douzaine10` coupait « 1 / 000 » ;
   - la correction faite à la main dans `lycee-13.js` est retirée ;
   - deux essais de la fabrique vérifient la règle, puis toutes les cartes, avec `douzaine10` comme carte témoin.

### B. Le compositeur de la journée, `src/seance/aujourdhui.js`

C'est un module pur, avec son essai (13 tests). `journeeDe(enfant, { traverses, faits, comptes, maintenant, devoir, hier, dernier })` rend `{ decouverte, discipline, entrainement, revisions, devoir }`. Il choisit, il ne joue rien.

- **La découverte** est la prochaine étape non traversée du parcours de la classe (`PARCOURS`, dans son ordre). Elle doit se jouer : avoir son écran, n'être ni en construction ni cachée aux enfants, et ne pas se jouer chez l'hôte (les parenthèses).
  - **Les prérequis.** On saute une étape dont un prérequis n'est pas traversé, mais seulement un prérequis du cycle de l'enfant ou au-dessus. Un élève de 2nde connaît le collège même s'il n'en a joué aucune étape ici. Sans cette nuance, la première découverte d'un élève de 2nde sautait à `tresor1`, loin dans le parcours, parce que `racine5` réclame des notions du collège.
  - Une notion qu'aucune étape jouable ne touche ne bloque jamais.
  - Si tout ce qui reste est sauté, on propose la première étape restante : la journée n'est jamais vide quand il reste à découvrir.
- **L'alternance maths / physique-chimie** se fait un jour sur deux **d'ouverture**. L'écran retient `{ jour, discipline }` : le même jour, la journée ne change pas ; un autre jour, on prend l'autre discipline. Une parité du calendrier aurait laissé sur la même discipline un enfant qui ne vient que le lundi et le mercredi.
- **Une classe sans parcours** (le primaire, une classe inconnue) reçoit la suite de la carte : la première étape jouable non traversée, en partant de l'île de la dernière étape ouverte.
- **L'entraînement** est « Ma séance », désignée sur la compétence la plus fragile. Celle-ci est lue dans les comptes de l'hôte (`hote.lecture.comptes`, les dix dernières réponses de chaque compétence) : le plus petit taux de réussite, une compétence jamais pratiquée comptant pour zéro. Avant la 2nde, où la séance ne s'ouvre pas, l'entraînement est la porte « S'entraîner » des chapitres.
- **Les révisions** sont les cartes dues de la boîte, trois au plus, dans son ordre. Aucune due : la section n'apparaît pas.
- **Le devoir** passe tel quel. Il vaut `null` pour ce premier pas, et sa section n'apparaît pas.

### C. L'écran, `src/accueil/Aujourd-hui.svelte`

Il est écrit dans le langage des briques (Bricolage Grotesque et Literata) et contient, de haut en bas :
- la date et une ligne neutre, sans prénom ;
- **Découvrir** : l'île, le titre, la nature, et « Commencer » ;
- **S'entraîner** : « Ma séance », qui insiste aujourd'hui sur une compétence nommée, et « Lancer ma séance » ;
- **Revoir** : les cartes dues en vignettes et « Jamais obligé : elles attendront » ; un toucher ouvre la révision ;
- le devoir, s'il y en a un ;
- les **trois lieux**, puis un lien « Revenir à l'ancien accueil ».

Il n'y a ni score, ni verrou, ni chrono, ni animation.

Je n'avais pas les planches du canevas Design « Aujourd'hui ». L'écran suit la description du brief ; à confronter aux planches (voir les questions).

### D. Le branchement, additif

- **Dans `App.svelte`, la vue par défaut est « auto ».** Un compte d'enfant (le jeu ouvert par l'appli, avec un rôle qui n'est pas « parent ») arrive sur « Aujourd'hui ». Les autres arrivent sur les portes, comme avant. Le rôle arrive avec la synchronisation, et « auto » le suit.
- **Les adresses** : `#aujourd-hui` ouvre la journée, `#portes` les portes. En développement, `#aujourd-hui-2nde` donne une classe quand aucun hôte n'en donne.
- **Le temps de la bascule** : « Revenir à l'ancien accueil » d'un côté, « Aujourd'hui : ta journée, composée pour toi » de l'autre, dans les raccourcis des portes. Le choix est retenu dans le carnet du navigateur (`jeu-physique:accueil`).
- **Les trois lieux** :
  - **Le monde** ouvre les portes, donc la carte, l'océan, « Ma séance », les chapitres et le repère : rien n'est retiré.
  - **Mon album** ouvre l'océan (voir les questions).
  - Les chapitres ouverts depuis « Aujourd'hui » y ramènent.

## Les essais

- `npm test` vert : `commun` 57 ; appli 816, dont 7 sautés sous Windows ; jeu 4 217. Il y a 15 tests de plus : 13 pour le compositeur et 2 pour la fabrique.
- `brique.py` : 1 446 vérifications, aucun raté, sur un `npm run build` fait après la partie A.
- **La navigation**, essayée dans le navigateur sans erreur de page :
  - « Commencer » ouvre `racine5` ;
  - « Le monde » ouvre les portes, et le raccourci des portes ramène à « Aujourd'hui » ;
  - « Mon album » ouvre l'océan ;
  - « Lancer ma séance » ouvre la séance ;
  - « Revenir à l'ancien accueil » ouvre les portes ;
  - un compte d'enfant (`?retour=/`) arrive sur « Aujourd'hui », et sur les portes s'il a choisi l'ancien accueil ;
  - sans hôte, le jeu s'ouvre sur les portes, comme avant.

## Les captures, regardées

Elles sont dans `essais/captures/` :
- `aujourdhui-2nde-sans.png` : une élève de 2nde sans carte due, le vendredi 18. Découverte : maths, `racine5`, « Le nombre qui ne finit pas ». Pas de section « Revoir ».
- `aujourdhui-2nde-revisions.png` : quatre cartes gagnées, l'horloge avancée d'un jour (samedi 19). Découverte : physique-chimie, `tri1`, « Solide, liquide, gaz » : **l'alternance sur deux jours**. Trois vignettes dues, la quatrième attend.
- `aujourdhui-2nde-pc.png` : le même sur PC (1280 de large), dans la colonne du jeu.

Elles ont fait corriger une chose : le contenu touchait les bords de l'écran. Il a maintenant les marges des portes (16 px, et la zone de la barre d'état d'Android).

## Les décisions prises parce que le brief ne les disait pas

1. **Les prérequis se jugent selon le cycle de l'enfant** (voir la partie B) : un prérequis d'un cycle antérieur est tenu pour acquis.
2. **L'alternance retient le jour d'ouverture**, pas la parité du calendrier.
3. **La discipline du jour est retenue dans le carnet du navigateur** (`jeu-physique:aujourd-hui:v1`), pas dans la progression. Le brief disait « une clé dans la progression ». La progression (`progression.js`) a un format et une synchronisation à elle, et une préférence d'affichage n'a pas à voyager entre appareils. À déplacer si Jérôme le veut.
4. **Avant la 2nde**, « S'entraîner » ouvre les chapitres, faute de « Ma séance ».
5. **« Mon album » ouvre l'océan.** Il n'existe pas d'album unique des cartes gagnées : chaque île range les siennes dans l'océan, à côté de l'album du Chimiodex et de celui des parenthèses.
6. **L'espace fine dans les grands nombres** a été ajoutée à la correction 5, parce que c'est le même défaut.

## Questions à Jérôme

1. **Regarder « Aujourd'hui »** sur le PC : `http://localhost:5173/#aujourd-hui-2nde` pour une élève de 2nde, `#aujourd-hui-4e` pour un élève de 4e (sans « Ma séance »). Ou le jeu ouvert depuis l'appli avec un compte de test.
2. **La décision J11** : les trois portes disparaissent-elles une fois « Aujourd'hui » vu, ou restent-elles en menu secondaire, derrière « Le monde » comme aujourd'hui ?
3. **« Mon album »** : l'océan te convient-il ? Ou faut-il un vrai album des cartes gagnées, toutes îles confondues, à construire dans une prochaine tranche ?
4. **Le canevas Design** : l'écran suit la description du brief ; si les planches du canevas disent autre chose (l'ordre, les mots, les couleurs), claude.ai peut me les montrer.
5. **La suite** : finir V2-C (le devoir, la bascule), puis V2-F (le parent), ou revenir au contenu (P3, P5) ?
