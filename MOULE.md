# Le moule : une étape du primaire, écrite comme une fiche

> 4 décembre 2026. Ce document sert à qui écrit ou relit une étape du primaire.
> 6 décembre 2026 : § 8, les fiches du collège, un prototype de deux fiches à valider.

Le jeu compte 106 cartes « dès le primaire ». Six d'entre elles ont un épisode fait à la main
(les cinq des parts du gâteau, et la première de l'air). Les **100 autres** sont jouées par un
seul écran, toujours le même : **le moule**. Une étape y est décrite par une **fiche**, qui ne
contient que des textes, des nombres et des dessins. Écrire une étape, c'est écrire sa fiche.

Le moule est volontairement plus simple qu'un épisode fait à la main : pas de manipulation à
la souris, mais un pari, des gestes qu'on déclenche, trois défis et une carte à gagner.

## 1. Ce que l'enfant voit

1. **La scène.** Deux à quatre phrases courtes posent une situation de tous les jours, avec un
   dessin. La dernière phrase est une question.
2. **Le pari.** Trois réponses. L'enfant en choisit une AVANT de savoir. Une des deux fausses
   est l'idée fausse la plus courante. Le jeu ne dit pas encore qui a raison.
3. **Les gestes.** Un à trois boutons, l'un après l'autre (« Verser l'eau », « Regarder de
   près »). Quatre au plus, par exception (le 23/12/2026, boite6 : « Une fonction, deux visages »). Chaque geste montre un nouveau dessin et une phrase qui dit ce qu'on voit. C'est
   l'expérience, déroulée devant l'enfant.
4. **La relecture du pari.** Une phrase qui répond à CE que l'enfant a parié. Elle ne se
   moque jamais : elle explique d'où vient l'erreur.
5. **À refaire** (facultatif). Une petite expérience à refaire à la maison, sans danger.
6. **Trois défis.** Du plus simple au plus fin. Le troisième est un piège : il vérifie que
   l'idée fausse est partie. Une erreur donne un coup de pouce, jamais la réponse.
7. **La trouvaille.** Deux ou trois mots nouveaux, chacun avec sa phrase. C'est ICI, et
   seulement ici, qu'on donne le nom savant.
8. **La carte gagnée**, puis **la porte** vers l'étape suivante.

Règle d'or : **la découverte d'abord, le nom ensuite**. La scène et le pari ne prononcent ni
le nom de la notion ni la règle de la carte. Les gestes y mènent. La trouvaille la nomme.

## 2. Où sont les fichiers

Tout est dans `jeu-physique/`.

| Fichier | Rôle |
|---|---|
| `src/episodes/moule/contenus/<île>.js` | les fiches d'une île : `export const ETAPES = { <étape>: fiche }` |
| `src/episodes/moule/contenus/zero.js` | **l'île modèle** : à lire en premier |
| `src/episodes/moule/moule.js` | les règles : ce qu'une fiche a le droit de contenir |
| `src/ocean/cartes.js` | les 106 cartes (titre, compétence, règle, phrase) : **ne pas le modifier** |
| `src/ocean/catalogue.js` | les îles et leurs étapes (titre, notion, niveau) : **ne pas le modifier** |
| `src/carte/iles/<île>.js` | sur la carte : `RESUMES` et `PICTOS` des étapes du primaire |
| `src/carte/iles/<île>.suite.js` | sur la carte : `RESUMES` des autres étapes de l'île |
| `outils/moule/verifier.mjs` | le vérificateur |

Une fiche doit mener à la **règle** de sa carte (`regle`, dans `cartes.js`) et lui rester
fidèle : mêmes nombres, mêmes mots. Le titre de l'étape est celui de la carte.

## 3. La fiche

```js
zero1: {
  accroche: ["…", "…", "Sur quel bouton faut-il appuyer ?"],   // 2 à 4 phrases, la dernière finit par « ? »
  figure: { … } ou null,                                       // le dessin de la scène
  pari: {
    reponses: [{ id: "a", texte: "…" }, { id: "b", texte: "…" }, { id: "c", texte: "…" }],  // exactement 3
    bonne: "b",
    relectures: { a: "…", b: "…", c: "…" },                    // une par réponse
  },
  gestes: [{ bouton: "Descendre d'un étage", figure: { … } ou null, texte: "…" }],  // 1 à 3 (4 au plus, par exception), au moins un avec figure
  aRefaire: "…",                                               // facultatif
  defis: [ {…}, {…}, {…} ],                                    // 3, le dernier est le piège (4 au plus, par exception : geants6, 23/12/2026)
  mots: [{ mot: "Nombre négatif", texte: "…" }],               // 2 ou 3
}
```

Longueurs à ne pas dépasser (en caractères) :

| Texte | Maximum |
|---|---|
| une phrase de l'accroche | 170 |
| une réponse (pari ou défi), un élément à ranger ou à cocher | 70 |
| une relecture, un « réussi », un « raté », un indice | 260 |
| le nom d'un bouton de geste | 42 |
| le texte d'un geste | 300 |
| « à refaire » | 320 |
| une consigne de défi | 240 |
| un mot de la trouvaille | 42 |
| la phrase d'un mot | 220 |
| le texte « alt » d'une figure | 200 |

Interdits partout : le tiret long, le tiret moyen, les flèches, deux espaces de suite.
Le signe moins s'écrit « − » (le vrai signe, pas le trait d'union). Les guillemets sont « ».
Place la bonne réponse du pari tantôt en a, tantôt en b, tantôt en c.

### Les quatre sortes de défi

```js
// Choisir : 2 à 4 réponses, une seule bonne, une relecture par réponse.
{ type: "choix", consigne: "…", figure: {…}, reponses: [{ id: "a", texte: "…" }, …], bonne: "a", relectures: { a: "…", b: "…" } }

// Écrire un nombre. « indices » répond aux erreurs prévisibles (la clé est le nombre faux, en texte).
// « signe: true » si la réponse peut être négative. « tolerance » pour une mesure approchée.
{ type: "nombre", consigne: "…", figure: {…}, attendu: 18, unite: "élèves", reussi: "…", rate: "…", indices: { "6": "…" } }

// Ranger 3 à 5 éléments. « ordre » est le bon ordre ; il doit différer de l'ordre affiché.
{ type: "ranger", consigne: "…", elements: [{ id: "a", texte: "…" }, …], ordre: ["c", "a", "b"], reussi: "…", rate: "…" }

// Cocher les bons éléments parmi 3 à 6. Au moins un bon, et pas tous.
{ type: "cocher", consigne: "…", elements: [{ id: "a", texte: "…" }, …], bonnes: ["a", "c"], reussi: "…", rate: "…" }

// Jouer dans un atelier (6 décembre 2026 au soir) : la figure est un atelier avec un objectif ;
// réussi quand l'objectif est atteint ; « rate » est le coup de pouce. Voir ATELIER.md.
{ type: "atelier", consigne: "…", figure: { type: "atelier", …, objectif: { corps: "palet", cible: "but" } }, reussi: "…", rate: "…" }
```

`figure` est facultatif dans un défi. `rate` donne un coup de pouce sans donner la réponse.
Varie les sortes de défi dans une même étape quand la notion s'y prête.

### Les sept sortes de figure

Toutes portent un `alt` : la description du dessin pour qui ne le voit pas.

```js
// 1. Un dessin libre. « vue » : largeur de 200 à 360, hauteur de 60 à 280.
{ type: "dessin", vue: [300, 190], alt: "…", svg: `<rect class="q" x="80" y="16" width="130" height="90"/> …` }

// 2. Une droite graduée (24 intervalles au plus). « verticale: true » la met debout.
//    « etiquettes: 3 » n'écrit qu'un nombre sur trois. Un saut est une flèche courbe.
{ type: "droite", de: -3, a: 2, pas: 1, marques: [{ x: -2, texte: "la voiture", classe: "rouge" }], sauts: [{ de: 0, a: -1, texte: "−1" }], alt: "…" }

// 3. Un quadrillage (16 colonnes et 12 lignes au plus). L'origine « de » est en bas à gauche.
{ type: "grille", de: [0, 0], colonnes: 8, lignes: 6, graduations: true, quadrillage: true,
  zones: [{ x: 1, y: 1, largeur: 3, hauteur: 2, classe: "q", texte: "6" }],
  polygones: [{ points: [[0, 0], [4, 0], [0, 3]], classe: "q" }],
  segments: [{ de: [0, 0], a: [4, 3], classe: "t-rouge", fleche: true }],
  points: [{ x: 2, y: 3, texte: "A", classe: "rouge" }], alt: "…" }

// 4. Un tableau (1 à 8 lignes, 2 à 7 colonnes, 22 caractères par case). « surligner » : [ligne, colonne].
{ type: "tableau", entetes: ["Personnes", "Œufs"], lignes: [["4", "2"], ["12", "?"]], surligner: [[1, 1]], alt: "…" }

// 5. Des barres (2 à 8).
{ type: "barres", barres: [{ nom: "Chat", valeur: 12, classe: "p" }, { nom: "Chien", valeur: 8 }], unite: "élèves", alt: "…" }

// 6. Un film (6 décembre 2026, pour le collège) : de 2 à 80 dessins libres qui se suivent, même
//    « vue » pour tous. Un bouton lit le film sur « duree » millisecondes (3 000 par défaut), un
//    curseur le fait avancer image par image. « legendes » : un texte court (40 caractères) par
//    image, écrit à côté du curseur. « boucle: true » le fait recommencer. Il ne démarre jamais
//    seul : la première image est une figure comme les autres. Écris les images avec une petite
//    fonction (voir imageDeChute() dans chute.js), jamais à la main.
{ type: "film", vue: [300, 250], duree: 4000, images: ["<circle …/>", "<circle …/>", …], legendes: ["t = 0,00 s", …], alt: "…" }
```

```js
// 7. Un atelier (6 décembre 2026 au soir) : une scène qu'on manipule du doigt, dans un moteur
//    physique. Voir ATELIER.md, à la racine du dépôt.
{ type: "atelier", vue: [320, 220], sol: { frottement: 0.002 }, corps: [{ id: "palet", forme: "disque", x: 160, y: 110, r: 16, classe: "p", nom: "le palet" }], alt: "…" }
```

Le film sert à montrer un **mouvement** (une chute, une onde, une orbite) ou une **grandeur
qui varie** (un niveau qui monte, une aiguille qui tourne). Le curseur compte autant que la
lecture : fait défiler image par image, c'est la chronophotographie que l'île de la chute
enseigne. Pour le registre, un film est de l'habillage, comme un dessin libre : on n'en garde
que la description.

**Le dessin libre.** Balises permises : `g`, `path`, `rect`, `circle`, `ellipse`, `line`,
`polyline`, `polygon`, `text`, `tspan`. Attributs permis : `class`, `d`, `x`, `y`, `x1`,
`y1`, `x2`, `y2`, `cx`, `cy`, `r`, `rx`, `ry`, `width`, `height`, `points`, `transform`,
`text-anchor`, `opacity`, `font-size`, `stroke-width`, `dx`, `dy`. Pas de `style`, pas de
`fill`, pas de `stroke` : la couleur vient de la classe.

| Classe d'une forme | Effet |
|---|---|
| `t` | un trait à l'encre, sans remplissage |
| `d` | un trait pointillé doux |
| `p` | plein, de la couleur de l'île |
| `q` | plein, de la couleur de l'île en clair |
| `e` | plein, à l'encre |
| `c` | blanc, cerné d'encre |
| `rouge` `bleu` `vert` `jaune` `gris` `eau` | plein de cette couleur |
| `t t-rouge`, `t t-bleu`, `t t-vert`, `t t-accent` | un trait de couleur |
| `epais`, `fin` | à ajouter à un trait : plus épais, plus fin |

| Classe d'un texte | Effet |
|---|---|
| (aucune) | 13 points, à l'encre |
| `gras` | gras |
| `petit` | 10,5 points |
| `doux` | gris |
| `rouge` `bleu` `vert` `blanc` | de cette couleur |

Conseils de dessin : des formes simples et grosses, lisibles sur un téléphone de 384 points
de large ; trois à quinze formes ; un texte dans le dessin reste à 8 points au moins des bords
de la vue ; aucun texte ne chevauche un autre ; ce qui compte est en `rouge` ou en `p`. Une
petite fonction en tête de fichier évite de répéter un dessin (voir `ascenseur()` dans
`zero.js`). Le dessin d'un geste montre ce qui a CHANGÉ par rapport à la scène.

## 4. Le ton et les règles de fond

- Le lecteur est en **CM2** : il a dix ans. On le tutoie. Phrases courtes, mots simples, pas
  de mot savant avant la trouvaille. Ni « bravo champion », ni reproche.
- **Exactitude avant tout.** Chaque nombre est recalculé. Chaque fait de science est sûr et
  dit simplement, sans être faux. Dans le doute, on dit moins.
- **Aucune histoire inventée** : ni date, ni personnage historique, ni anecdote, ni record
  qui ne figure déjà dans la carte.
- **Aucune expérience dangereuse** : pas de prise de courant ni de secteur (des piles
  seulement), pas de flamme, pas de produit ménager à mélanger, pas de regard vers le Soleil.
  L'eau chaude et les ciseaux, c'est « avec un adulte ».
- Les deux mauvaises réponses d'un pari sont de vraies idées d'enfant, pas des absurdités.
- Les unités ont leur espace : 5 cm, 20 °C, 3 kg. Les nombres à virgule s'écrivent 0,5.

## 5. Sur la carte : le résumé et le pictogramme

Pour les îles posées sur la carte le 4 décembre 2026, chaque étape a une ligne.

```js
// src/carte/iles/balance.js : les étapes du primaire
export const RESUMES = {
  balance1: "Sur un plateau, un sac fermé et deux billes. Sur l'autre, cinq billes. La balance ne penche pas. Combien de billes dans le sac ? Trouve-le sans l'ouvrir.",
};
export const PICTOS = {
  balance1: '<path class="t" d="M12 4v16M4 8h16"/><circle class="p" cx="5" cy="14" r="3"/>',
};

// src/carte/iles/balance.suite.js : les autres étapes (collège, lycée), encore en construction
export const RESUMES = { balance3: "…", balance4: "…" };
```

- **Le résumé** fait entre 90 et 250 caractères. Il pose la situation et **une question**. Il
  ne donne ni la réponse ni le nom de la notion. Il s'accorde avec la fiche (même scène).
- **Le pictogramme** tient dans un carré de 24 sur 24. Il montre **l'objet** de l'étape (la
  balance, le dé, l'aimant), jamais la notion, jamais un chiffre ni une lettre. Neuf formes
  au plus. Balises : `g`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`.
  Chaque forme porte UNE classe : `t` trait à l'encre, `p` plein de la couleur de l'île, `e`
  plein à l'encre, `c` blanc cerné. Les formes restent entre 1,5 et 22,5. Deux étapes d'une
  même île n'ont pas le même dessin.

## 6. Vérifier

Depuis le dossier `jeu-physique` :

```bash
# Les règles d'écriture (une seconde). À relancer après chaque fiche.
node outils/moule/verifier.mjs balance robot

# Jouer les étapes dans Chrome et photographier chaque écran (dossier essais/vues).
cd essais && python3 jouer_moule.py --dev balance     # sur le serveur de développement
cd essais && python3 jouer_moule.py balance           # sur le jeu assemblé (après npm run build)
```

Les photos s'appellent `essais/vues/moule-<étape>-1-scene.png`, puis `-2-defi1` à `-2-defi3`,
`-3-trouvaille`, `-4-carte`, `-5-porte`. **Il faut les regarder** : le vérificateur ne voit
pas un texte qui déborde ni un dessin illisible.

`npm test` relit aussi toutes les fiches (`contenus.test.js`).

## 7. Ce qui n'est pas fait

- Les contenus ont été écrits le 4 décembre 2026 en une journée. Ils sont relus pour
  l'exactitude, mais **pas encore validés par Jérôme** : le registre des cartes validées dit
  lesquelles l'ont été.
- Deux étapes ont une version simple au moule en attendant mieux : « Le bidon qui se froisse »
  (air 2), dont l'épisode riche reste à écrire, et la première du robot mBot2, qui attend le
  vrai robot.

## 8. Les fiches du collège (6 décembre 2026, prototype à valider par Jérôme)

Les 153 étapes du collège ont leur carte. Pour qu'elles se jouent, il leur faut une fiche.
**Proposition : le même moule, sans nouvel écran.** Un collégien suit le même déroulé que
l'enfant du primaire (scène, pari, gestes, trois défis, trouvaille, carte, porte) : ce qui
change, c'est ce qu'on y met. Le premier prototype est sur l'île « Les dés », étapes 5 et 6
(`contenus/des.js`, après les quatre fiches du primaire ; photos dans `essais/vues/`). Le
second, demandé par Jérôme le 6 décembre, est une étape de physique avec un calcul : « Un,
trois, cinq, sept » (chute 4, `contenus/chute.js`), qui essaie aussi la **figure animée**
(le « film », § 3, figure 6) : la bille tombe le long d'une règle de 5 m pendant une seconde,
et le curseur la fait avancer image par image.

### Ce qui change dans l'écriture

- **Le lecteur a de 11 à 15 ans.** On le tutoie toujours. Les phrases peuvent être un peu
  plus longues et le vocabulaire un peu plus riche, mais **les maximums du § 3 ne bougent
  pas** : l'écran est le même téléphone.
- **Le nom savant peut venir plus tôt**, dans un geste (« indépendant », « probabilité »),
  si la découverte l'a précédé dans la scène. La trouvaille le reprend et le fixe.
- **Un défi au moins est un calcul** (type `nombre`), avec les erreurs prévisibles en
  `indices` : l'addition au lieu de la multiplication, le nombre de lancers au lieu du
  nombre de chemins.
- **Les fractions s'écrivent avec leurs caractères** : ½, ¼, ⅓, ⅛, ⅜. Une réponse en fraction
  se demande en `choix` (« ½, ¼ ou ⅓ ? ») ou sous la forme « une chance sur combien ? »
  (réponse 8) : le clavier décimal du téléphone n'a pas de barre de fraction.
- **Un geste peut être une simulation**, dite comme telle (« un ordinateur a simulé mille
  séries »). On ne fait pas croire à une expérience qu'on n'a pas faite.
- **La ref de la carte** (OCEAN.md § 5) peut revenir **une fois** dans la fiche, dans la
  trouvaille ou dans « à refaire », jamais dans la scène ni dans un défi.
- Le reste du § 4 tient tel quel : exactitude, aucune histoire inventée, aucune expérience
  dangereuse, de vraies idées fausses dans le pari (ici, « face est en retard » et « pile
  est lancé », les deux erreurs que tout le monde fait).

### Ce qui change dans la mécanique

- `moule.js` tient la liste `FICHES_DU_COLLEGE` : une étape du collège se joue **dès qu'elle
  y est inscrite et que sa fiche est écrite**. `contenus.test.js` vérifie les deux sens.
- La fiche va dans `contenus/<île>.js`, à la suite des fiches du primaire. Son résumé et son
  pictogramme passent de `carte/iles/<île>.suite.js` à `carte/iles/<île>.js`. Si elle a un
  « à refaire », une ligne s'ajoute dans `src/experiences/materiel.js`.
- **La porte** mène à la prochaine étape qui se joue, du primaire ou du collège ; quand
  c'est une étape du collège, elle l'écrit (« Étape 5 · L'arbre des possibles · collège »),
  pour que l'enfant du primaire sache qu'il passe une marche. Il peut y aller ou revenir
  à l'accueil.
- Les comptes à mettre à jour à chaque lot : `moule.test.js`, `chantiers.test.js`,
  `carte.test.js`, `ocean.test.js`, `defis-du-moule.test.js`, `experiences.test.js`.
- Le vérificateur et `jouer_moule.py` n'ont rien à apprendre : ils lisent `ETAPES_DU_MOULE`.

### Le soir du 6 décembre : le cran 3 devient la règle, et l'atelier arrive

En voyant ces prototypes, Jérôme a demandé où étaient passées les animations 2D et 3D des
premières îles, et a tranché : **la physique et la chimie du collège se jouent dans des
ateliers** (`ATELIER.md`). Le troisième prototype, « Les flèches » (pousser 2), est le
premier : un palet qu'on lance du doigt sur la glace. Dans la nuit, Jérôme a choisi le
scénario B et les cinq autres étapes du collège de l'île ont suivi (3, 5, 6, 8, 10) : neuf
fiches du collège au 7 décembre au matin. Un atelier est une figure de plus
(§ 3, figure 7) et une sorte de défi de plus (le défi « atelier »).

### Ce que Jérôme a décidé (6 décembre 2026, l'après-midi)

1. **Un deuxième prototype** sur une étape de physique avec un calcul : oui. Et **une
   capacité d'animation des graphiques et schémas** : c'est le film (§ 3, figure 6), essayé
   sur « Un, trois, cinq, sept ». À valider sur les photos.
2. **La porte du collège s'ouvre juste après la dernière étape du primaire** de l'île : on
   garde ce qui est fait.
3. **L'ordre** : un archipel par conversation, les Nombres d'abord (23 fiches).

## 9. Les fiches du lycée (8 décembre 2026, à faire essayer à Côme)

Jérôme a décidé le 8 décembre que **toutes les étapes du lycée sont des ateliers** : la
seconde se joue en manipulant, comme la physique du collège. La première île est « La boîte
noire », ses neuf étapes (`contenus/boite.js`), dans le premier monde du lycée, le monde des
fonctions (`ATELIER.md`, § 3 octies). Les deux premières ont servi de prototype le matin, les
sept autres ont suivi le soir, sur le feu vert de Jérôme :

- **boite1, « La machine à nombres »** : une boîte fermée rend 7 pour 3 et 11 pour 5 ; que
  faut-il y glisser pour qu'elle rende 21 ? On essaie, on ouvre la boîte, puis une boîte
  qui rend deux fois 9 (l'antécédent n'est pas unique). Mots : fonction, image, antécédent.
- **boite2, « Le portrait de la machine »** : chaque essai est un point ; posés tous, ils
  dessinent la courbe. On lit une image et des antécédents sur une machine sans recette
  (le piège : aucun point d'ordonnée −1 sur la courbe du carré).
- **boite3, « Là où les courbes se croisent »** (mode `croisement`) : deux forfaits, le
  croisement à 40 minutes ; les deux solutions de x² = x + 2 ; le piège : 1,4 n'est pas une
  solution de x² = 2 (1,4² = 1,96), les deux loupes le montrent.
- **boite4, « Ça monte, ça descend »** (`variations`) : la balle cesse de monter à 1,5 s, son
  maximum est 13,25 m, le tableau de flèches ; le piège : la randonnée arrive plus haut
  qu'elle n'est partie, sans être croissante.
- **boite5, « La parabole et l'hyperbole »** (`portrait`, machines 2 et 4) : un rectangle
  d'aire 1, de longueur 4 pour une largeur de 0,25 ; 10 m pour 0,1 m ; le piège : aucun
  nombre n'a pour image 0 par 1/x.
- **boite6, « Le cube et la racine »** (`course`) : √x devant avant 1, x³ après, les trois
  à égalité en 1 ; le côté d'un cube de 27 cm³ ; le piège : √(−4) n'existe pas.
- **boite7, « La courbe dans le miroir »** (`miroir`) : le pli pour une paire, le demi-tour
  pour une impaire ; f paire et f(3) = 7 donnent f(−3) = 7 ; le piège : x³ − 4x a
  g(2) = g(−2) = 0 et n'est pas paire pour autant.
- **boite8, « Le tableau des signes »** (`signes`) : remplir les cinq cases de
  (x − 2)(x + 3) ; quatre entiers le rendent négatif ; le piège : le quotient, où −3 est
  interdit, ]−3 ; 2] et non [−3 ; 2].
- **boite9, « La courbe qui raconte »** (`modele`) : choisir le modèle qui colle aux quatre
  relevés de freinage (le carré, d = v² ÷ 100), la vitesse pour s'arrêter en 50 m (70 km/h
  sur la glissière, environ 71 au calcul) ; le piège : à 250 km/h, hors des mesures, le modèle ne
  promet plus rien.

Le même soir, sur la demande de Jérôme (« passe aux autres îles de seconde en maths »), les
sept étapes de seconde dont la carte était écrite (lot 3) ont suivi, dans deux mondes neufs
(`ATELIER.md`, § 3 nonies) :

- **zero8, « Entre deux crochets »** (`reels`, mode `intervalle`) : le thermostat de 18 à
  22 °C ; [−2 ; 3[ et sa loupe sur le bord exclu ; ]−∞ ; 1] ; le piège : [−2 ; 3[ n'a pas de
  plus grand nombre.
- **zero9, « La distance, sans le signe »** (`distance`) : |x − 5| ≤ 2, les deux bords 3 et 7 ;
  |−3 − 4| = 7 ; le piège : |x + 5| ≤ 2 parle des nombres autour de −5.
- **racine9, « Un tiers n'a pas de virgule »** (`decimal`, puis `familles`) : 1 ÷ 7 posée,
  un reste revient forcément ; les six q de 1 à 12 qui donnent un décimal (faits de 2 et de
  5) ; le dixième chiffre de 1/7 ; le piège : −12/4 = −3 se range dans ℤ.
- **recette9, « Le chemin du retour »** (`evolution`, `suite`) : après + 25 %, − 20 % ramène
  au départ ; le taux d'évolution de 50 à 65 € ; le piège : trois hausses de 10 % font
  + 33,1 %.
- **balance8, « Deux solutions, une ou zéro »** (`balance`, mode `carre`) : x² = 9 a deux
  solutions, x² = 0 une, x² = −4 aucune ; la chute de 44 m dure 3 s (la solution négative
  ne sert à rien) ; le piège : x² = −4.
- **robot11, « Dedans ou dehors »** (`logique`, `ensembles`) : la classe de vingt, cinq dans
  les deux sacs ; ni l'un ni l'autre dans une autre classe ; le piège : le « ou » des maths
  compte aussi les deux.
- **robot12, « Pour tous, ou pour un seul »** (`quantificateurs`) : 6 démolit « tous les
  pairs sont divisibles par 4 », 8 prouve « il en existe un » ; 56 pour un multiple de 7 ;
  le piège : n² + n + 41, premier jusqu'à 39, vaut 41 × 41 pour n = 40.

Le 9 décembre, sur la demande de Jérôme (« écris les fiches »), les huit étapes de seconde des
cartes du lot 5 ont suivi, dans trois mondes neufs (`ATELIER.md`, § 3 decies) :

- **tresor7, « Les rails »** (`repere`, mode `rails`) : v(6 ; 9) vaut trois fois u(2 ; 3), le
  déterminant 2 × 9 − 6 × 3 s'annule, les rails ne se croisent jamais ; avec u(3 ; 1), v(6 ; 2) ;
  y = 9 pour u(4 ; 6) ; le piège : trois points alignés, A(1 ; 2), B(3 ; 5), C(7 ; 11).
- **tresor11, « La flèche étirée »** (`etirer`) : 1,5 u = (4,5 ; 3) ; k = −2 retourne la
  flèche, (−6 ; −4) ; la norme √52 ≈ 7,2 ; le piège : −2u est longue de 2√13, pas de −2√13.
- **tresor12, « La droite en trois nombres »** (`droite`) : (6 ; 4) donne 3, pas 0, et (6 ; 5)
  est sur la droite ; 4x − 6y + 6 = 0 est la même droite ; x = 9 donne y = 7 ; le piège : la
  verticale x − 3 = 0 n'a pas d'équation y = mx + p.
- **compas12, « L'ombre au pied du mur »** (`projete`) : le point du sol le plus proche de A est
  H, où le fil fait un angle droit, AH = 4 ; sur la pente, H n'est plus sous A ; le câble de
  13 m ; le piège : sur la pente, l'ombre de A est à 6,25 et AH = 5.
- **des11, « Ou bien, et aussi »** (`hasard`, mode `evenements`) : P(A ∪ B) = 4/6, le 6 compté
  une seule fois ; le contraire et « ni A ni B » ; le pari du chevalier de Méré, 1 − (5/6)⁴ ≈
  0,52 ; le piège : six lancers ne donnent pas un six à coup sûr, 1 − (5/6)⁶ ≈ 0,67.
- **sondage9, « Cent pièces, cent résultats »** (`echantillons`) : quarante échantillons, la
  fourchette 0,5 ± 1/√n, à 0,01 près pour 10 000 lancers ; la taille pour 0,02 (au moins 2 500,
  le défi refuse 2 000) ; 0,03 pour 1 000 personnes ; le piège : 58 faces sur 100 ne prouvent
  pas qu'une pièce est truquée.
- **python7, « La liste »** (`python`, modes `liste` et `boucle`) : classe[2] est 'Chloé', les
  indices partent de 0 ; classe[5] répond IndexError, jusqu'à un append ; le dernier indice
  est len(classe) − 1 ; le piège : classe[len(classe)] n'existe pas.
- **python12, « Le dé dans la machine »** (`de`) : randint(1, 6) mille fois, 179, 169 puis 164
  six aux trois exécutions, autour de 1 000 ÷ 6 ≈ 167 ; l'écart sous un point à 5 000
  lancers ; 6 000 dés donnent environ 1 000 six ; le piège : aucun six sur 10 lancers arrive
  une fois sur six environ, (5/6)¹⁰ ≈ 0,16.

Les lancers de ces deux mondes du hasard sont tirés d'une graine (`suiteAuHasard`) : les
nombres que citent les fiches sont ceux que l'enfant verra, et `mondes.test.js` les vérifie.
Ce sont aussi les premières étapes de seconde sur les Formes qui se jouent plus loin que
les premières du sentier : tresor7 suit tresor2, sans les étapes 3 à 6 du collège.

Chaque étape a un défi d'atelier au moins, un calcul ou un choix, et son troisième défi est
le piège. Chaque « À refaire chez toi » se fait avec du matériel de maison (`materiel.js`).
Sur une île qui mêle les niveaux, la porte mène à la prochaine étape qui se joue : après
robot5 (primaire), c'est robot11 (seconde), les étapes 6 à 10 n'ayant pas encore de fiche.

Dans la mécanique, une seule chose change : `moule.js` tient une troisième liste,
`FICHES_DU_LYCEE`, sur le modèle de `FICHES_DU_COLLEGE`. Une carte du lycée ne rend pas
l'étape jouable ; il faut que l'étape soit inscrite dans cette liste et que sa fiche soit
écrite. `contenus.test.js` exige qu'une fiche du lycée ait au moins une figure atelier et
un défi atelier. La porte écrit « · lycée » comme elle écrit « · collège ».
