# L'entraînement de 4e, lot 1 : les puissances, et le chapitre du moment — 23/12/2026

*Branche `4e-puissances`, partie de `main` à `2968a60` (PR #109 fusionnée). Brief de claude.ai du 23/12
(`PROCHAINE-TRANCHE.md`) ; le plan d'ensemble, `ENTRAINEMENT-4E-MATHS.md`, est versé au dépôt avec cette
branche. Deux choix demandés par Jérôme avant de commencer (voir B). Le cours du professeur de Saul a
servi à régler les gabarits : ni le PDF ni le nom du professeur ne sont dans le dépôt. Rien en ligne.*

## A. Le chapitre du moment

### Où vit le réglage

Le même chemin que la lecture à voix haute.

- **`commun/chapitres-du-moment.js`** : le seul endroit où sont écrits les cinq chapitres de 4e (leurs
  clés et leurs noms) et les états. On y trouve aussi `lireLesChapitres`, qui relit un réglage avec
  méfiance : une clé ou un état inconnu est ignoré, et il ne reste qu'un seul « en ce moment », le premier
  dans l'ordre des chapitres. Le serveur, la page du parent et le jeu lisent ce fichier.
- **Dans la progression**, la clé `chapitresDuMoment` : `{ "4e-puissances": "en-ce-moment",
  "4e-triangles": "vu" }`. « Pas encore » ne s'écrit pas.
- **La route** `POST /api/parent/chapitres/:eleve` : le parent seul, 409 avant la première partie. Elle
  relit le réglage par `lireLesChapitres` et le date, pour que l'appareil de l'enfant reprenne la version
  du serveur. Vide, la clé disparaît. Le réglage est gardé par « tout réinitialiser » ; la « remise à
  neuf » (repartir de zéro) l'efface comme les autres réglages.
- **La page du parent** : un bloc « Le chapitre du moment », montré seulement pour un élève de 4e. Une
  liste par chapitre : pas encore, en ce moment, vu en classe. Choisir « en ce moment » range l'ancien
  chapitre du moment parmi les « vus en classe », puisque la classe est passée au suivant.
  - **Écart** : le bloc est sous le tableau de bord, pas dans « Tout le détail » avec les autres réglages.
    Le parent le change à chaque chapitre de la classe, et ce bloc replié par défaut le cachait (le banc
    l'a montré).
- **Dans le jeu** : l'hôte (`lib/hote.js`) lit le réglage avec le reste, le garde dans le carnet pour les
  jours sans réseau, et le donne par `hote.chapitresDuMoment`.

### Les chapitres, et ce qui a changé autour de `programmeDuGabarit`

Les cinq chapitres (`4e-puissances`, `4e-litteral`, `4e-equations`, `4e-proportions`, `4e-triangles`)
sont des programmes de `seance/programmes.js`, marqués `chapitreDe: "4e"`. Ils sont dans `PROGRAMMES`,
pour que leurs compétences soient des compétences de la séance (rangées, comptées, nommées sur la page du
parent). Mais **`programmesDeLaClasse` ne les donne pas** : un chapitre ne sert sa classe que si le parent
l'a choisi.

- `quatrieme` garde sa clé et ses quatorze compétences. La 3e s'en sert comme avant, et la 4e sans réglage
  aussi.
- `TOUTES_LES_COMPETENCES` retire les doublons, puisqu'une compétence peut maintenant être dans un
  programme et dans un chapitre.
- `programmeDuGabarit` rend toujours le premier programme dans l'ordre de `PROGRAMMES`, c'est-à-dire celui
  d'avant les chapitres (« pui-valeur » : `quatrieme`). Je l'ai gardé ainsi : ses deux lecteurs
  s'intéressent à la classe du programme, et ils voient donc la même chose qu'avant.
  - L'arcade : `quatrieme` sert la 4e et la 3e, comme avant.
  - L'outil des titres du parent : le nom du programme d'une compétence ne change pas pour les quatorze.
  - Les gabarits neufs rendent leur chapitre.
- `programmesDuGabarit` est nouveau, et les rend tous.

### Comment se compose le 7 + 3

`seanceDuChapitre(classe, réglage, hasard)` rend une séance qui n'est pas dans `PROGRAMMES` :

- sa clé et son nom sont ceux du chapitre (le journal note « 4e-puissances:7/10 ») ;
- deux groupes de compétences, celles du chapitre et celles des rappels (les chapitres « vus », sans le
  chapitre du moment) ;
- un **plan** de dix cases, « chapitre » ou « rappel ». Il y a un rappel dans chaque tiers de la séance :
  un aux exercices 2 à 4, un aux exercices 5 à 7, un aux exercices 8 à 10, tirés au hasard. Il n'y en a
  donc jamais trois à la fin, et le premier exercice est toujours du chapitre.

`tirerUnItem` reçoit le rang de l'exercice, et tire dans le groupe de ce rang avec ses règles
d'aujourd'hui : le poids, l'espacement, les nombres neufs. Sans chapitre vu, les dix viennent du chapitre.
Sans chapitre en ce moment, `seanceDuChapitre` rend null, et la séance est celle d'avant.

- **« Ma séance »** prend la séance du chapitre quand elle est ouverte sans programme désigné, ou désignée
  `quatrieme`, ou désignée sur ce chapitre.
- **Pas de porte à franchir** : un chapitre n'a pas le pont découverte → entraînement, il est ouvert en
  entier.
- **« Aujourd'hui »** propose la séance du chapitre. Le jour des maths, il propose comme découverte la
  prochaine étape du chapitre du parcours que suit le chapitre (`titreDuParcours`) : pour les puissances,
  l'île « Géants et minuscules ». S'il n'y reste rien, c'est la découverte d'avant. Rien n'est imposé.

### Un défaut trouvé au passage (d'avant cette tranche)

Hors ligne, la séance ne connaissait pas la classe. L'hôte ne la dit pas sans réseau, et la classe retenue
par l'appareil n'arrive dans le dépôt qu'après sa synchronisation, trop tard pour la séance. **Un élève de
4e sans réseau recevait donc les vecteurs.** La séance relit maintenant la classe retenue pour ce compte
(`classeRetenue`, `commun/appareil.js`). Le banc l'a trouvé en coupant l'appli.

## B. Les puissances

Les gabarits sont au moule de `quatrieme.js`, dans une liste à part (`GABARITS_QUATRIEME_LOT_1`) : les
quatorze ne bougent pas.

- **`pui-base-negative`**. Deux écritures : (−2)⁵, deux fois sur trois, et −3⁴, l'exposant pair seulement,
  là où les deux écritures diffèrent. Les erreurs : SIGNE, PRODUIT (−10) et SANS-PARENTHESES (−3⁴ lu
  (−3)⁴). Jamais (−2)² : son signe et le produit vaudraient tous deux −4.
- **`pui-petits-exposants`**. Trois sortes : a⁰, a¹ et a⁻ⁿ, pour tout a de 2 à 5 comme dans le cours.
  - a⁰ : ZERO-NUL (0) et ZERO-BASE (a) ;
  - a¹ : UN-UN (1) ;
  - a⁻ⁿ : NEGATIF (−8) et NEGATIF-PRODUIT (−6).
  La réponse est une fraction (1/8) ; 0,125 tapé est juste aussi.
- **`pui-puissance`**. (10ⁿ)ᵖ, avec deux erreurs, AJOUT et PUISSANCE ; jamais n = p = 2.
- **`pui-prefixe`**. De giga à nano. Deux sortes :
  - « 1 µg = 10^☐ g », avec SIGNE et VOISIN (le préfixe d'à côté, vers l'unité ; pour déca et déci,
    celui d'au-delà) ;
  - « 2 Go = … Mo », avec SENS et DEUX-RANGS.
  Les unités s'écrivent après la case, comme en physique.
- **`pui-sci-ecrire`**. Deux cases « ☐ × 10^☐ » : c'est la nouvelle écriture `scientifique`, dans
  `gabarits.js` (`latexDe`) et dans `SaisieMath`, à côté d'`affine`. La mantisse s'écrit en décimal (4,5),
  jamais en fraction. Deux sortes de départ : un nombre (45 000, 0,0073), ou un nombre déjà écrit avec une
  puissance de 10 (0,45 × 10³, 45 × 10²), jamais « × 10⁰ ». Les erreurs :
  - TROP-GRAND (45 et 3) et TROP-PETIT (0,45 et 5), avec le message du brief ;
  - SIGNE ;
  - ENVERS, la virgule compensée à l'envers.

**Les deux choix de Jérôme (23/12)** :
1. **ENVERS seulement pour un nombre déjà écrit avec une puissance de 10.** Pour 45 000, la « virgule
   compensée à l'envers » donnait la bonne réponse, 4,5 et 4. Pour 0,45 × 10³, elle donne 4,5 et 4, quand
   la bonne réponse est 4,5 et 2.
2. **DEUX-RANGS seulement entre préfixes voisins de mille** (giga-méga, méga-kilo, kilo-unité,
   unité-milli). Entre hecto, déca, déci et centi, « deux rangs de mille » n'a pas de sens.

**Les mots du cours** : `pui-valeur` dit « un produit de 5 facteurs égaux à 2 », à la place de
« 2 multiplié par lui-même 5 fois », qui ferait six facteurs. Seul le texte a changé (le message, la
chasse, le « pourquoi » de la démarche), pas le code ni la valeur.

**La virgule qui glisse** (`composants/VirguleQuiGlisse.svelte`) est la figure de `pui-sci-ecrire` : un
champ `figure: { sorte: "virgule", ecrit }` que « Ma séance » montre à la place du repère.
- Le nombre est écrit en grands chiffres. Les zéros de remplissage sont en gris : ceux de devant le
  premier chiffre non nul, et ceux d'après le dernier, de l'autre côté de la virgule.
- On tire la virgule au doigt ou à la souris, ou on la pousse avec les flèches (Début et Fin aussi). Un
  petit arc marque chaque rang franchi.
- **Elle n'écrit pas l'exposant.** Un lecteur d'écran la lit comme un curseur : « 00007,2 : 4 rangs vers
  la droite ». Il entend le chemin parcouru, pas l'exposant.
- C'est des boîtes HTML, sans canevas ni moteur, et elle ne juge rien.

**geants6, « Empiler les exposants »**, entre au chapitre « Les puissances » du parcours de 4e, juste
après geants5 (comme en 3e), avec la notion `regles-puissances`. La 4e passe de 62 à 63 étapes et de 52 à
53 notions promises. Elle montre le produit (« Multiplier », « Avec un exposant négatif ») ; un de ses
défis demande déjà le quotient (10⁸ ÷ 10³). La puissance d'une puissance n'y est pas : question 2.

## C. Pythagore en rappel

**`pyth-reciproque`** : deux cases nommées, avec l'écriture `membres` (dans `gabarits.js` et
`SaisieMath`). La première est « le plus grand côté au carré », la seconde « la somme des carrés des deux
autres ».
- Les cases ne disent pas quel côté est le plus grand : c'est à l'élève de le trouver.
- Les côtés sont donnés dans le désordre, sur AB, AC et BC.
- Les triangles sont à moitié rectangles (des triplets entiers jusqu'à 29 : 7-24-25, 20-21-29…), à
  moitié non.
- Une explication conclut après la correction : « égaux, donc le triangle est rectangle en A (la
  réciproque de Pythagore) », ou « différents, donc le triangle n'est pas rectangle ».
- Les erreurs : SOMME (les longueurs, 11 et 14) et GRAND-DANS-LA-SOMME (le premier côté de l'énoncé
  pris pour le plus grand).

## D. Changer de fonction dans le tableau de valeurs (Côme)

boite6 a un quatrième geste, **« Une fonction, deux visages »** : le portrait avec la courbe, et le
réglage `machine` offert à l'élève (« La fonction ») ; le tableau se recalcule à chaque changement
(`garder`). Le reste de boite6 n'a pas bougé. **Deux écarts**, tous deux imposés par les règles du moule :
1. **Quatre gestes.** Le moule en permettait trois au plus (MOULE.md, « un à trois boutons »). La limite
   passe à quatre, par exception, et MOULE.md le dit. Une fiche neuve reste à trois.
2. **Quatre fonctions, pas cinq.** Un réglage du moule a quatre valeurs au plus : x², x³, 1/x et √x, sans
   2x + 1. x² vient en premier, car un réglage part de sa première valeur.

**Les fenêtres font-elles perdre des points ?** Peu, avec le texte du geste : −2, 0 et 2 posés sur x²
restent sur x³ (fenêtre de −2 à 2) et sur 1/x (de −4 à 4, « — » en 0). Sur √x (de −1 à 9), −2 s'en va.
De x² vers x³, les x au-delà de 2 en valeur absolue s'en vont aussi. Après un changement, le curseur
revient à son départ, à la même place sur la glissière, mais la même place n'est pas le même x d'une
fenêtre à l'autre (1 sur x², 1,25 sur 1/x).

## La vérification

- `npm test` à la racine : vert. `commun` 61, appli 836, jeu **4 714** (167 fichiers).
- **Les nouveaux essais** :
  - `olympiade/quatrieme-lot1.test.js` : 600 tirages par gabarit ; l'attendu recalculé par un autre
    chemin ; aucune erreur égale à la bonne réponse ; les démarches ; les exemples du brief ; et le
    **vrai Giac** sur 40 tirages de chacun, où la bonne réponse tapée est juste et chaque erreur connue
    est reconnue par son code ;
  - `seance/chapitres.test.js` : 7 + 3 sur 100 séances jouées par l'engin ; sans réglage, rien ne
    change ; 3e et 2nde inchangées ; la progression pui-* gardée ; « Aujourd'hui » ;
  - `commun/chapitres-du-moment.test.js` ;
  - les essais de l'hôte et de la route du serveur.
- **Banc `essais/chapitre_du_moment.py`, 18/18**, sur le vrai serveur avec des données jetables, et un
  élève de 3e créé pour le banc :
  - leo (4e) sans réglage : dix exercices de `quatrieme`, aucun neuf ;
  - la page du parent : le bloc pour leo, pas pour zoe (2nde) ;
  - avec « les puissances en ce moment, Pythagore vu » : 7 et 3, un rappel par tiers ;
  - hors ligne (les /api coupées), le chapitre tient ;
  - les cinq fenêtres pui-* d'avant sont gardées et prolongées ;
  - tim (3e), même avec un réglage rangé, et zoe (2nde) ne voient rien changer.
- **Banc `essais/virgule_et_fonctions.py`, 13/13** :
  - la virgule au doigt et au clavier, ses arcs, la bonne réponse jugée juste dans les deux cases ;
  - boite6 : x² puis x³, 1/x et √x, le tableau et la courbe suivent.
- `jouer_moule.py boite5 boite6 geants6` : sans faute.
- Captures : `essais/captures/chapitre-du-moment-*.png`, `virgule-*.png`, `deux-visages-*.png`.

## Les questions

1. **La place du bloc sur la page du parent** : sous le tableau de bord. Les autres réglages restent dans
   « Tout le détail ». — Jérôme.
2. **geants6** : y ajouter la puissance d'une puissance, (10²)³ ? Le quotient y est déjà, par un défi. —
   claude.ai.
3. **Quatre gestes dans boite6** : garder l'exception, ou déplacer « Une fonction, deux visages » ailleurs
   (une étape « fonctions de référence ») ? Et 2x + 1, laissé de côté par la limite de quatre valeurs. —
   Jérôme et claude.ai.
4. **La virgule qui glisse** ne montre pas le sens par une flèche : l'élève lit le sens au déplacement des
   arcs. Faut-il une pointe de flèche ? — Côme et Saul, à l'essai.
5. **`pui-sci-ecrire` accepte 9/2 tapé à la place de 4,5** : c'est la même valeur, et le moule ne refuse
   que les calculs. Faut-il exiger l'écriture décimale (un verdict « juste, mais écris-le en décimal »,
   cousin de R1) ? — claude.ai.
6. **Le chapitre suivant de Saul** n'est pas encore connu (le plan, § 8) : il décidera du lot 2.
