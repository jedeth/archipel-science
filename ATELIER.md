# L'atelier : une figure qu'on manipule

> 6 décembre 2026, au soir ; monde de côté et monde d'un astre le 7, monde de la pression le 8, monde de la chaleur le 9, mondes du circuit, de l'aimant, de l'optique, de la matière, des nombres et des puissances le 10. Ce document sert à qui écrit ou relit une étape jouée dans un
> atelier. Il complète `MOULE.md`, qui décrit la fiche d'une étape.

## 1. D'où ça vient

Le 6 décembre 2026, en voyant les deux premiers prototypes des fiches du collège, Jérôme a
demandé pourquoi les animations 2D et 3D des premières îles n'étaient pas dans le moule. Il a
tranché : **la physique et la chimie du collège se jouent dans des ateliers**, comme le
ressort, la cuve à ondes ou l'établi des premières îles, pas dans des dessins fixes. Il a
demandé un toucher « sensuel » : un palet qu'on lance du doigt, qui glisse, qui rebondit, et
un téléphone qui vibre au choc.

Plutôt que de coder chaque atelier à la main (2 000 lignes, un ou deux jours chacun), on a
fait pour les ateliers ce que le moule avait fait pour les fiches : **une couche générique**,
`src/ateliers/`, qui lit des données. Un atelier est une figure de la fiche, comme un dessin
ou un film ; il se place dans la scène, dans un geste, ou dans un défi.

Le premier essai est « Les flèches » (pousser 2) : la patinoire. Dans la nuit du 6 au 7
décembre, Jérôme a choisi le scénario B (tout au cran 3) et les cinq autres étapes du collège
de l'île ont suivi, sur la même patinoire, plus les poulies (§ 3 bis). Le 7 décembre, l'île
« La chute » a apporté le **monde vu de côté** (§ 3 ter) : la pesanteur, la planche de
Galilée, le bateau qui avance ; puis « Le ciel » le **monde d'un astre** (§ 3 quater) : la
Terre ronde qui attire en 1/d², le canon de Newton. Le 6 décembre, « Le poids de l'air » a
apporté le **monde de la pression** (§ 3 quinquies) : plus de moteur du tout, un curseur
qu'on traîne et un manomètre qui mesure. Le 6 décembre, « Le chaud et le froid » a fait pareil
avec un thermomètre : le **monde de la chaleur** (§ 3 sexies), la barre chauffée, les bacs sous
le soleil, la boîte de molécules. Le 6 décembre, L'étincelle et Le rayon ont apporté trois
mondes d'un coup (§ 3 septies) : le **circuit**, l'**aimant** et l'**optique** ; la matière a
suivi le même jour, avec la **paillasse** du monde de la matière, puis les Nombres, les
mathématiques du collège à l'atelier : le monde des **nombres** (fractions, relatifs,
proportionnalité) et celui des **puissances** (briques premières, puissances de dix, racines). Pour ne pas
alourdir encore `Atelier.svelte`, chacun vit dans son fichier de `src/ateliers/mondes/`, branché
par une seule porte.

## 2. Ce que l'enfant fait

- Il **attrape** un corps du doigt (ou à la souris), le traîne, le **lâche** : le corps
  garde la vitesse du geste. Pendant qu'il tient, une flèche bleue montre la vitesse.
- Le corps **glisse** (le sol freine plus ou moins), **rebondit** sur les bords et sur les
  autres corps, et le téléphone **vibre** au choc (s'il sait le faire).
- Un bouton **« Pousser »** applique des poussées toutes prêtes, dessinées en flèches
  bleues sur le corps, puis montre leur **somme** en pointillés orange pendant deux secondes.
- Un **réglage** du sol (glace, parquet, moquette) change le frottement.
- **« Recommencer »** remet tout en place.
- Dans un **défi d'atelier**, l'enfant doit amener un corps dans une **cible** : l'atelier
  le dit tout seul quand c'est réussi, et un bouton « Un coup de pouce » donne l'aide.

Vu de dessus, sans pesanteur : c'est une table, une patinoire, une piste. Vu de côté
(§ 3 ter), la pesanteur tire vers le bas : un corps retenu en l'air attend le bouton
**« Lâcher »**, une bille posée sur une planche penchée roule, un compteur lit les écarts
de la trace en centimètres. Dans le monde de la pression (§ 3 quinquies), il traîne un
curseur (le tube, la sonde, le piston, le ballon, le marcheur) et lit le manomètre. Dans le
monde de la chaleur (§ 3 sexies), le curseur est une sonde le long d'une barre chauffée, le
soleil au-dessus de deux bacs, ou la molette d'un thermomètre qui agite une boîte de molécules.
Dans les mondes du 6 décembre (§ 3 septies), il traîne un ampèremètre tout le long d'une
boucle, le bouton d'un générateur, une durée, un nombre de citrons, une boussole sous un fil,
un aimant vers une bobine (vite !), un écran derrière une lentille, une bougie, un voyage
jusqu'au Soleil.

## 3. La figure « atelier »

```js
{
  type: "atelier",
  vue: [320, 220],                      // de 200 à 360 sur 120 à 280
  sol: { frottement: 0.002 },           // 0,002 la glace, 0,02 le parquet, 0,08 la moquette
  corps: [                              // de 1 à 8
    { id: "palet", forme: "disque", x: 160, y: 110, r: 16, masse: 1, classe: "p", nom: "le palet" },
    { id: "mur", forme: "boite", x: 165, y: 182, largeur: 12, hauteur: 76, fixe: true, classe: "gris" },
  ],
  cibles: [{ id: "but", x: 270, y: 55, r: 30, classe: "jaune", nom: "la cible" }],      // 3 au plus
  poussees: [{ corps: "palet", dx: 0, dy: -3, nom: "Nour" }],                        // 3 au plus, dx et dy de −12 à 12
  reglages: [{ cle: "frottement", nom: "Le sol" }],   // 2 au plus ; « valeurs » facultatif : [{ nom, valeur }, …]
  trace: true,                          // la trace du premier corps, tous les dixièmes de seconde
  objectif: { corps: "palet", cible: "but", mode: "passer" },   // « passer » ou « arreter »
  alt: "…",                             // la description, pour qui ne voit pas
}
```

Un corps peut porter `masse` (1 par défaut) : une poussée lui donne un élan divisé par sa
masse, et les chocs en tiennent compte (un ballon de masse 4 lance une balle de masse 1
plus vite que lui n'allait). `attrapable: false` : le corps bouge mais ne se prend pas au
doigt (la balle du défi de « La petite balle qui s'envole »). Deux poussées sur deux corps
différents (Nour sur toi, toi sur Nour) se dessinent chacune sur son corps ; la somme en
pointillés n'apparaît que sur un corps qui reçoit plusieurs poussées.

### 3 bis. Les poulies

```js
{
  type: "atelier", vue: [320, 280],
  corps: [
    { id: "seau", forme: "boite", x: 110, y: 236, largeur: 40, hauteur: 44, classe: "jaune", nom: "le seau" },
    { id: "main", forme: "disque", x: 158, y: 70, r: 13, classe: "rouge", nom: "ta main" },
  ],
  poulies: { main: "main", charge: "seau", mobile: true, course: 200, plafond: 20 },
  alt: "…",
}
```

Une poutre au plafond, une poulie fixe, la corde, et une poulie mobile sur la charge si
`mobile`. On tire la main vers le bas, de `course` pixels au plus : la charge monte d'autant
(poulie fixe seule) ou de moitié (poulie mobile). 100 pixels valent 1 m ; le compteur en haut
à droite dit la corde tirée et la montée. Aucune physique : la charge suit la main, les deux
corps sont hors du moteur (`chargeDesPoulies` dans `atelier.js`). L'atelier place la main
lui-même, au bout de la corde ; l'élément racine expose `data-corde` pour les essais.

Une petite fonction en tête du fichier de l'île évite de répéter la scène : voir
`patinoire()` dans `contenus/pousser.js`.

### 3 ter. Le monde vu de côté

```js
{
  type: "atelier", monde: "cote", vue: [320, 280],
  pesanteur: 9.8,                       // en m/s² ; 9,8 si rien. 100 pixels valent 1 m
  decor: "herbe",                       // le sol dessiné en bas : "gris", "herbe", "eau"
  corps: [
    { id: "bille", forme: "disque", x: 22, pose: "planche", r: 9, tenu: true, classe: "rouge", nom: "la bille" },
    { id: "planche", forme: "boite", x: 160, y: 236, largeur: 300, hauteur: 10, angle: 5.7, fixe: true, classe: "jaune" },
  ],
  trace: { chaque: 500 },               // une marque toutes les 500 ms (100 si « true »)
  compteur: "ecarts",                   // t et les écarts en cm ; "vitesses" : et l'écart ÷ le temps, en cm/s
  reglages: [{ cle: "angle", corps: "planche", nom: "La pente", valeurs: [{ nom: "douce", valeur: 5.7 }, { nom: "moyenne", valeur: 11.3 }, { nom: "raide", valeur: 18 }] }],
  alt: "…",
}
```

- **La pesanteur** : `monde: "cote"` la met en marche, `pesanteur` la règle (9,8 la Terre,
  1,6 la Lune ; un réglage `pesanteur` propose les deux si on ne lui donne pas ses valeurs).
  Le sol ferme la vue en bas (12 pixels dessinés) ; le plafond est une vue plus haut, pour
  qu'une balle lancée en l'air sorte et revienne. De côté, `sol.frottement` est l'air (0 si
  rien).
- **La planche** : une boîte fixe avec un `angle` en degrés (le bout droit descend si
  positif). Un disque `pose: "planche"` est posé dessus, à sa hauteur exacte (`y` ne s'écrit
  pas). La bille **glisse sans frotter** (le moteur fait des polygones à dix côtés, qui ne
  roulent pas sur une pente douce) : son mouvement est celui du plan incliné sans
  frottement, d = ½ a t² avec a = g sin(angle), et elle est seulement dessinée qui tourne.
- **« Lâcher »** : un corps `tenu: true` est retenu en l'air (anneau en pointillés) jusqu'au
  bouton, qui lâche tous les corps retenus en même temps. On peut aussi l'attraper du doigt.
- **La trace et le compteur** : la première marque est là où le premier corps se met en route,
  puis une toutes les `chaque` millisecondes. `compteur: "ecarts"` écrit en haut à droite le
  temps et les écarts entre marques (les six premiers), en centimètres ; `"vitesses"` ajoute
  l'écart divisé par le temps, en cm/s. Les marques sont numérotées. De côté, le moteur avance
  par pas de 1/240 s : la chute libre donne alors 5 · 15 · 25 · 35 · 44 · 54 cm tous les
  dixièmes de seconde (à 1/60 s, l'intégration décalait tout d'une demi-image : 6 au lieu de 5).
- **Le bateau** : une boîte fixe avec une `vitesse` (pixels par seconde) avance toute seule,
  sans physique, et s'arrête au bord de la vue. Un corps ou une cible qui la `suit` avance
  du même déplacement ; un corps tenu qui la suit **part avec sa vitesse** quand on le lâche
  (« Le boulet et le mât »). `trace.repere: "bateau"` garde les marques par rapport au
  bateau : la même chute se dessine en courbe vue du quai, en verticale vue du bateau.
- **Les réglages** de côté : `pesanteur` (agit tout de suite), `angle` et `vitesse` d'un
  corps (donnés avec `corps` et leurs `valeurs` ; tout est remis en place au changement).
- Pour les essais, la racine expose `data-chrono` : les écarts de la trace, en cm, séparés
  par des virgules. Les scénarios de « La chute » sont dans `contenus/chute.js` (`deCote()`,
  `planchDouce()`, `plancheReglable()`, `bateau()`).

### 3 quater. Le monde d'un astre

```js
{
  type: "atelier", monde: "astre", vue: [320, 280],
  astre: { x: 160, y: 150, r: 64, g: 99, nom: "la Terre" },   // g : la pesanteur à la surface, en px/s²
  corps: [{ id: "boulet", forme: "disque", x: 160, y: 70, r: 6, classe: "e", nom: "le boulet" }],
  tir: { corps: "boulet", dx: 1, dy: 0 },                       // le canon ; « vitesse » si pas de réglage
  reglages: [{ cle: "tir", nom: "Le tir", valeurs: [{ nom: "3 km/s", valeur: 27 }, { nom: "8 km/s", valeur: 72.1 }, …] }],
  trace: { chaque: 200 },
  compteur: "pesanteur",                                        // la distance au centre en R, et « g ÷ … »
  alt: "…",
}
```

- **L'astre** attire tout corps libre vers son centre, en 1/d² : à la distance d, la
  pesanteur vaut g × (r/d)² (`pesanteurDeLAstre`). Il n'y a pas de bords : un boulet lancé
  trop fort s'en va pour de bon. Ce qui touche l'astre s'y **arrête net** (un boulet retombé
  ne glisse pas autour de la Terre jusqu'à la cible). Le moteur avance par pas de 1/240 s :
  une orbite basse tient trois tours à 0,3 pixel près.
- **Le canon** : le corps du `tir` attend, retenu, dans un canon dessiné sur une montagne ;
  le bouton **« Tirer »** le lance dans la direction donnée, à la vitesse du réglage `tir`
  (ou de `tir.vitesse`). On peut aussi l'attraper du doigt et le lancer soi-même. Dans
  « Le ciel », l'échelle est celle de la vraie Terre : la vitesse d'orbite à 80 pixels du
  centre, 71,2 px/s, vaut 7,9 km/s (`vitesseDOrbite`), et les réglages disent « 3 km/s »,
  « 6 km/s », « 8 km/s », « 11 km/s » ; à 11,2 km/s, la vitesse de libération, le boulet
  s'en va.
- **La distance** : un réglage `distance` avec `corps` pose un corps libre à tant de rayons
  du centre, au-dessus de l'astre (tout est remis en place au changement) ; `compteur:
  "pesanteur"` écrit la distance en R et « g ÷ 4,0 », et dessine la force en flèche (40
  pixels à la surface, en 1/d² ensuite). « Lâcher » laisse alors tomber le corps.
- Les scénarios de « Le ciel » sont dans `contenus/ciel.js` (`autourDeLaTerre()`, `canon()`,
  `pommeEloignee()`) ; les marées y sont un film, la lumière des dessins.

### 3 quinquies. Le monde de la pression

```js
{
  type: "atelier", monde: "pression", vue: [320, 280],
  pression: { mode: "profondeur", profondeur: 40 },   // le mode, et ses nombres
  corps: [{ id: "sonde", forme: "disque", x: 160, y: 28, r: 10, classe: "jaune", nom: "la sonde" }],   // le curseur d'abord
  reglages: [{ cle: "liquide", nom: "Le liquide" }],  // mercure / eau si on ne donne pas les valeurs
  cibles: [{ id: "ici", x: 160, y: 147, r: 10 }],
  objectif: { corps: "piston", cible: "ici", mode: "passer", reglages: { bouchon: 1 } },   // et le réglage exigé
  alt: "…",
}
```

Pas de moteur physique du tout (6 décembre 2026, pour « Le poids de l'air ») : le **curseur**,
le premier corps, se traîne du doigt sur un axe entre deux bornes, les autres corps sont posés
d'après lui, et un **manomètre** écrit les mesures en haut à droite (un cadran à aiguille en
haut à gauche quand il y a une pression à lire). Six modes, un par étape de l'île
(`MODES_DE_PRESSION`, `DEFAUTS_DE_PRESSION`, `REGLAGES_DE_PRESSION` dans `atelier.js`) :

| mode | le curseur | réglages | ce qui se mesure |
|---|---|---|---|
| `surface` | le marcheur (une boîte), de gauche à droite sur la neige | `appui` (cm²), `masse` (kg) | poids, surface, p = F ÷ S en Pa ; au-delà de `seuil` (8 000 Pa dans l'île), la neige cède : il s'enfonce et n'avance plus |
| `barometre` | le tube de Torricelli (une boîte), soulevé dans sa cuve | `liquide` (kg/m³), `air` (hPa) | la colonne à p ÷ (ρ g), 76 cm de mercure ou 10,3 m d'eau, quoi que fasse le tube ; le vide au-dessus |
| `profondeur` | la sonde (un disque), descendue dans le liquide | `liquide` | p = p₀ + ρ g h en bars ; `profondeur` : celle du bas de la vue |
| `verin` | le petit piston (une boîte), poussé vers le bas ; le grand piston (la deuxième boîte) monte de `rapport` fois moins, et ce qui le `suit` avec lui | `rapport`, `charge` (N) | la force à pousser, charge ÷ rapport ; au-delà de `bras` (500 N), bloqué ; les deux déplacements |
| `seringue` | le piston (une boîte), enfoncé | `contenu` (1 l'air, 0 l'eau), `bouchon` (1 bouchée, 0 ouverte) | V et p avec p × V constant (`volume` mL, pas plus serré que `rapport`) ; bouchée, le piston revient quand on le lâche ; ouverte, 1 bar ; l'eau ne bouge pas |
| `altitude` | le ballon (un disque), monté le long de la montagne | — | la pression de l'atmosphère standard (505 hPa à 5 500 m, 314 à l'Everest), le ballon qui gonfle en racine cubique du volume |

Toutes les fonctions sont pures et essayées sans écran (`pressionDeLAir`,
`pressionSousLeLiquide`, `hauteurDeLaColonne`, `pressionDUnGaz`, `pressionSurLeSol`,
`mesuresDeLaPression`). Un objectif peut exiger des **réglages** (`objectif.reglages`) :
dans « La seringue bouchée », amener le piston au cercle ne suffit pas, il faut d'abord
boucher. Pour les essais, la racine expose `data-mesure` : les lignes du manomètre, séparées
par « | ». Les scénarios sont dans `contenus/air.js` (`manometre()`, `neige()`,
`barometre()`, `sonde()`, `verin()`, `seringue()`, `ballon()`).

### 3 sexies. Le monde de la chaleur

```js
{
  type: "atelier", monde: "chaleur", vue: [320, 280],
  chaleur: { mode: "grains", min: -300, max: 100, depart: 20, molecules: 29, kelvin: 1 },   // le mode, et ses nombres
  corps: [{ id: "molette", forme: "disque", x: 40, y: 74, r: 9, classe: "p", nom: "la molette" }],   // le curseur, un disque
  reglages: [{ cle: "pollen", nom: "Dans l'eau" }],   // rien / du pollen si on ne donne pas les valeurs
  cibles: [{ id: "fond", x: 40, y: 235, r: 10, nom: "0 K" }],
  objectif: { corps: "molette", cible: "fond", mode: "passer" },
  alt: "…",
}
```

Le même principe que la pression (6 décembre 2026, pour « Le chaud et le froid ») : pas de
moteur, le **curseur** (le premier corps, toujours un disque) se traîne sur un axe, et un
**thermomètre** écrit les mesures en haut à droite. Trois modes, pour quatre étapes
(`MODES_DE_CHALEUR`, `DEFAUTS_DE_CHALEUR`, `REGLAGES_DE_CHALEUR` dans `atelier.js`) :

| mode | le curseur | réglages | ce qui se mesure |
|---|---|---|---|
| `barre` | la sonde, le long d'une barre dont le bout gauche trempe dans la soupe à `chaud` °C (80), le reste à `froid` (20) ; le temps passe `vitesse` fois plus vite (10), jusqu'à `duree` (30 min) | `matiere` : la diffusivité en mm²/s (inox 4, cuivre 111, bois 0,15) | T(x, t) = froid + (chaud − froid) erfc(x ÷ 2√(a t)) : la conduction dans une barre semi-infinie (`temperatureDeLaBarre`) ; l'inox à 5 cm après 5 min, 38 °C ; le cuivre au bout, 46 °C ; le bois à 2 cm, 22 °C ; un cadran en haut à gauche, la barre colorée du rouge au bleu |
| `soleil` | le soleil, du matin au soir au-dessus de deux bacs : un kilo de sable (`sable` J/(kg·°C), 800) et `masse` kg de ce qu'on veut ; chaque bac reçoit `chaleur` kJ au bout du jour (24) | `bac` (eau 4 185, huile 2 000, fer 450), `masse` (avec ses valeurs) | ΔT = Q ÷ (m c) (`echauffement`) : le sable à 50 °C, l'eau à 25,7, le fer à 73,3, 100 kg d'eau à 20,1 ; un thermomètre par bac |
| `grains` | la molette d'un thermomètre gradué de `min` à `max` °C, posée à `depart` ; à droite, 36 molécules qui s'agitent d'autant plus que c'est chaud : rangées et vibrant sur place dans un solide, serrées en bas dans un liquide, partout dans un gaz | `molecules` : la masse d'une mole en grammes (18 l'eau : fond à 0, bout à 100 ; 29 l'air : −213, −194), `pollen` (1 : un gros grain bousculé) | la température, la vitesse moyenne √(3RT ÷ M) (`vitesseDesMolecules`, 502 m/s pour l'air à 20 °C), l'état (`etatDeLaMatiere`) ; `kelvin: 1` ajoute la ligne en K ; la molette **bute au zéro absolu** (`plancherDuCurseur`), −273,15 °C, marqué en rouge si l'échelle descend plus bas |

En pixels, la vitesse des molécules suit les kelvins (et non leur racine carrée, comme dans
le vrai gaz) pour qu'on la voie changer ; le compteur, lui, dit la vraie vitesse. Toutes les
fonctions sont pures et essayées sans écran (`erfc`, `temperatureDeLaBarre`, `echauffement`,
`kelvins`, `vitesseDesMolecules`, `etatDeLaMatiere`, `mesuresDeLaChaleur`, `departDuCurseur`,
`plancherDuCurseur`). Le réglage `masse` existe dans les deux mondes sans moteur : sur la
neige de la pression, dans le bac de la chaleur. Les scénarios sont dans `contenus/chaud.js`
(`thermometreAtelier()`, `barre()`, `soleil()`, `grains()`, `yDeLaMolette()`).

### 3 septies. Les mondes du circuit, de l'aimant, de l'optique, de la matière, des nombres, des puissances et de la balance

```js
{
  type: "atelier", monde: "circuit", vue: [320, 280],
  circuit: { mode: "ohm" },                                   // le mode, et ses nombres
  corps: [{ id: "b", forme: "disque", x: 40, y: 246, r: 11, classe: "p", nom: "le bouton" }],   // le curseur, posé où il part
  reglages: [{ cle: "frein", nom: "Le frein" }],             // 3, 6, 12 Ω si on ne donne pas les valeurs
  objectif: { corps: "b", mode: "arreter", reglages: { frein: 6 }, mesure: { cle: "intensite", min: 1.99, max: 2.01 } },
  alt: "…",
}
```

Le même principe que la pression et la chaleur (6 décembre 2026, pour « Le circuit », « L'aimant »
et « Le rayon ») : pas de moteur, un **curseur** (le premier corps, toujours un disque) et un
compteur en haut à droite. Mais chaque monde est **un fichier à lui** dans `src/ateliers/mondes/`
(`circuit.js`, `aimant.js`, `optique.js`), qui dit tout ce que l'atelier doit savoir : ses modes,
ses réglages, ses nombres et leurs bornes, ses mesures, son axe, ses crans, ce qui vit entre deux
images, et son dessin. `mondes/index.js` les range dans `MONDES_A_CURSEUR` et décrit l'interface ;
`atelier.js` les contrôle et `Atelier.svelte` les fait vivre par une seule porte. Un quatrième
monde, demain, s'écrit sans toucher à ces deux fichiers. Trois nouveautés pour tous ces mondes :

- **Le curseur part de là où la fiche le pose** : sa position est ramenée sur son axe.
- **Un axe peut être un chemin** (`{ chemin: [points] }`) : l'ampèremètre fait le tour de la boucle.
- **Un objectif peut porter sur une mesure** (`objectif.mesure: { cle, min, max }`, ou une liste de
  deux ou trois mesures toutes exigées) ; la cible devient facultative. « Fais passer 2 A »,
  « allume la LED avec deux citrons », « une image deux fois plus grande » : l'enfant cherche
  lui-même où lâcher le curseur. Avec `mode: "arreter"`, il faut lâcher au bon endroit.

| monde | mode | le curseur | réglages | ce qui se mesure |
|---|---|---|---|---|
| `circuit` | `boucle` | l'ampèremètre, tout le long de la boucle (pile, une ou deux lampes de 15 Ω en série) | `lampes`, `piles` (4,5 ou 9 V) | I = U ÷ (n R), la même partout : 0,30 A, 0,15 A avec deux lampes ; les tirets jaunes du courant |
| | `tension` | la pointe rouge du voltmètre (la noire sur la borne −) | `lampes`, `piles` | le potentiel : 4,5 V avant la lampe, 0 après, 2,25 V entre deux lampes ; le fil coloré, le profil des hauteurs dessous |
| | `ohm` | le bouton d'un générateur, de 0 à 12 V par demi-volts | `frein` (3, 6, 12 Ω) | I = U ÷ R, et le point sur la droite du graphique |
| | `facture` | la durée, de 1 min à 24 h (puissances de dix, 22 crans) | `appareil` (bouilloire 2 000 W, lampe LED 10 W, télévision 100 W, radiateur 1 500 W) | E = P × t en kWh, le coût à 0,25 € le kWh ; le disque du compteur tourne |
| | `joule` | l'intensité dans une ampoule à filament, de 0 à 3 A | `filament` (fil fin 2 Ω, moyen 0,5, gros 0,05) | P = R × I² dans le filament et dans les fils ; sa température (20 + 120 × P), sa couleur du gris au blanc |
| | `citron` | le nombre de citrons en série, de 1 à 6 | `metaux` (zinc 0,9 V, cuivre 0, magnésium 1,6 V, chacun avec le cuivre) | la tension, et la LED, allumée à 3 V |
| | `noeuds` | l'ampèremètre, traîné sur tous les fils d'un circuit qui se partage en deux (14 décembre 2026, circuit12) | `branche` : ce qui est branché sur le fil du bas (un moteur 2 A, une lampe 1 A, rien) | l'intensité du fil où il est ; chaque fil où on le lâche garde sa mesure : 3 A = 1 A + 2 A |
| | `mailles` | le voltmètre, aux bornes de chacune des trois lampes d'une boucle, ou de la pile (14 décembre 2026, circuit12) | `trio` : trois lampes pareilles (1,5 V chacune) ou différentes (0,75, 1,5 et 2,25 V) | la tension ; bout à bout, les trois font les 4,5 V de la pile |
| `aimant` | `fil` | la boussole, d'ouest en est sous un fil tendu du sud au nord, à 1 cm au-dessus | `courant` (coupé, vers le nord, vers le sud), `position` (sous le fil, sur le fil) | le champ du fil 20 × I × h ÷ r² en µT, l'angle de l'aiguille avec la Terre (20 µT) : 79° vers l'ouest sous le fil, 27° à 3 cm |
| | `moteur` | le courant, de 0 à 2 A | `collecteur` (avec, sans), `sens` (la pile) | la bobine tourne, ses pôles changent de côté à chaque demi-tour ; 60 tours par minute à 1 A ; sans collecteur, elle oscille et s'aligne |
| | `bobine` | l'aimant, traîné vers une bobine reliée à une lampe | `spires` (100, 500, 1 000) | U = N × dΦ/dt, d'après la **vitesse du doigt** : l'aiguille part d'un côté quand l'aimant entre, de l'autre quand il sort ; la lampe s'allume à 1,5 V (1 000 spires et un geste vif) |
| `optique` | `foyer` | l'écran de papier, derrière la lentille, par demi-centimètres | `lentille` (très bombée 20 δ, peu bombée 8 δ, une vitre) | la tache, qui se resserre au foyer (5 cm, 12,5 cm) où le papier noircit |
| | `image` | la bougie, sur l'axe d'une lentille de 4 cm | — | 1 ÷ OA′ − 1 ÷ OA = 1 ÷ f′ ; les deux rayons, l'image renversée ou, en deçà du foyer, la loupe et ses prolongements en pointillés |
| | `lumiere` | la distance du voyage, de mille à un milliard de km (puissances de dix), accrochée aux repères | `messager` (la lumière, une fusée à 11 km/s, un avion) | le temps du voyage (1,3 s la Lune, 8 min 20 s le Soleil) ; un éclair part de la Terre |
| | `annees` | (14 décembre 2026, « Le ciel » 12) la distance, de 10⁵ à 10²⁰ km (puissances de dix), accrochée aux repères (la Lune, le Soleil, Neptune, l'étoile voisine, Sirius, Andromède) et au trait doré d'une année-lumière | `messager` | la distance en écriture scientifique (9,46 × 10¹² km), la même en temps de lumière (8,3 minutes-lumière, 4,2 années-lumière), le temps du voyage : 365 jours pour la lumière, 27 300 ans pour la fusée ; `annees` pour un objectif |
| `matiere` | `distillation` | le bouton d'une plaque chauffante sous un ballon | `melange` (eau salée, vin à 12 %) | la température monte vers ce que demande la plaque mais **s'arrête au palier** de ce qui bout (78 °C l'alcool, 100 °C l'eau) ; ce qui coule dans le verre, son degré d'alcool, « sans sel » |
| | `saturation` | les grammes versés dans 100 mL d'eau (0 à 60) | `solute` (sel, sucre), `eau` (froide, bouillante) | dissous et déposé : 36 g de sel, 39 à chaud ; 200 g de sucre, 480 à chaud |
| | `concentration` | les grammes de sucre (0 à 100) | `volume` (0,5 L, 0,25 L, 1 L) | C = m ÷ V, et le goût (« sucré comme un soda » vers 100 g/L) |
| | `masse` | le bicarbonate versé dans le vinaigre, sur une balance | `ballon` (un ballon au goulot, rien) | le gaz formé (44 g pour 84 g de poudre) ; la balance ne bouge pas si le ballon le garde, baisse s'il s'en va : Lavoisier |
| | `air` | les jours, pour un tube retourné sur l'eau | `dedans` (laine de fer, rien) | la laine rouille et prend le dioxygène : l'eau monte d'un cinquième en quatre jours ; diazote, dioxygène, argon dessinés |
| | `plaque` | les jours d'une plaque photo sous un sel | `sel` (d'uranium, de cuisine), `lumiere` (dans le noir, au soleil) | le noircissement, pareil au soleil et dans le noir, nul avec le sel de cuisine ; l'ombre de la croix de cuivre (Becquerel, 1896) |
| | `etoile` | la température au cœur d'une étoile, de 10 millions à 3 milliards de degrés | `etoile` (le Soleil, une géante) | les paliers de la fusion (hélium, carbone et oxygène, néon, silicium, fer) en couches d'oignon ; le Soleil bute à 100 millions ; la géante explose |
| `nombres` | `somme` | la taille des parts, de 1 à 1/12 | `paire` (1/2 + 1/3, 1/4 + 2/3, 2/5 + 1/2) | les barres recoupées ; quand les parts tombent juste pour les deux, la somme se compte (`juste`) |
| | `produit` | une fraction de la bande, en douzièmes | `fraction` (une bande de 1/3, 1/2, 1/4 du carré) | la part du carré : 1/2 × 1/3 = 1/6 |
| | `division` | la taille des verres, de 1/8 L à 1 L | `bouteille` (2 L, 1 L, 3 L) | le nombre de verres : 2 ÷ 1/4 = 2 × 4 = 8 |
| | `soustraction` | b, de −6 à 6, sur la droite des relatifs | `depart` (5, −2, 0) | a − b = a + (−b), et le saut dessiné |
| | `oppose` | un nombre, de −10 à 10 | — | son reflet de l'autre côté du zéro, et leur somme nulle |
| | `signes` | b, le nombre de sauts, de −5 à 5 | `facteur` (−3, 3, −2) | b sauts de la taille du facteur, à reculons si b est négatif : la règle des signes |
| | `prix` | la masse, de 0 à 10 kg, par demi-kilos | `tarif` (2,40, 2,50, 4 € le kilo), `forfait` (aucun, 5 € d'entrée) | le prix, la droite qui passe (ou non) par zéro : quatrième proportionnelle, linéaire, affine |
| | `pourcentage` | le taux, de − 50 % à + 50 % | — | 500 g × (1 + p/100), le coefficient |
| | `soldes` | la baisse, de 0 à 50 % | `hausse` (+ 20, + 25, + 50 %) | 100 € monté puis baissé : on ne revient pas au départ, sauf + 25 % puis − 20 % |
| | `course` | la durée, de 5 s à 4 h (puissances, 9,58 s comprise) | `parcours` (100 m, 400 m, un marathon) | la vitesse moyenne, en m/s et en km/h, un cadran |
| `puissances` | `facteurs` | un nombre de 2 à 120 | — | l'arbre des briques premières, 60 = 2² × 3 × 5 |
| | `carreaux` | le côté du carreau, de 1 à 120 cm | `piece` (240 × 180, 150 × 90, 84 × 60) | les carreaux qui tombent juste (diviseurs communs), le plus grand : le PGCD |
| | `phares` | le temps, de 0 à 60 s | `rythmes` (6 et 8 s, 4 et 6 s, 9 et 12 s) | les deux lignes de clignotements ; ensemble au PPCM |
| | `impairs` | un nombre impair, de 1 à 19 | `second` (5, 9, 6) | les paires de points : deux impairs font un pair, un impair et un pair un impair |
| | `echelle` | l'exposant, de −10 à 3 (mètres) | — | 10ⁿ m en écriture décimale, et ce qui a cette taille (la fourmi, la bactérie, l'atome) |
| | `exposants` | b, de −4 à 6 | `puissance` (10³, 10², 10⁵) | 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ, les zéros écrits |
| | `valise` | l'exposant, de −10 à 10 | `grandeur` (le Soleil, une bactérie, les humains) | a × 10ⁿ, et l'écriture scientifique quand 1 ≤ a < 10 |
| | `louche` | la durée, d'une minute à cent ans | `battement` (le cœur, la respiration) | le compte, et son ordre de grandeur « un chiffre × 10ⁿ » |
| | `racine2` | q, de 1 à 50 | — | la meilleure fraction p/q près de √2, son carré qui n'atteint jamais 2 |
| | `simplifier` | un nombre de 2 à 100 | — | √n = a√b, les b carrés de a × a |
| | `pythagore` | b, de 1 à 12 | `cathete` (3, 5, 6) | √a² + √b² contre √(a² + b²), le triangle rectangle et son hypoténuse |
| | `escargot` | le nombre de triangles, de 1 à 16 | — | la spirale de Théodore, la dernière hypoténuse √(n + 1) |
| | `prefixes` | l'exposant, de −9 à 9 (mètres) | — | 10ⁿ m écrit avec un préfixe, de nano à giga (100 nm, 1 µm, 10 km), et ce qui a cette taille (14 décembre 2026, geants9) |
| `balance` | `equation` | ce que contient chaque sac, de 0 à 12 billes | `pesee` (les lignes du calcul de 3x + 2 = x + 10 : au départ, − 1 sac, − 2 billes, ÷ 2 ; d'autres pesées fixées par la fiche) | les deux plateaux ; la balance penche ou se redresse (`equilibre`), toujours au même nombre d'une ligne à l'autre |
| | `phrases` | le nombre pensé (de 0 à 20, de 10 à 50 pour l'âge) | `enigme` (double + 7, triple + 5, dans dix ans) | deux programmes de calcul, un par côté du signe = ; `egal` quand ils donnent le même nombre |
| | `penchee` | ce que contient chaque sac, de 0 à 8 (x de −6 à 6 pour −2x < 6) | `inegalite` (2x + 3 < 11, 3x + 1 < 14, −2x < 6) | chaque essai **marqué sur la glissière**, vert ou rouge (l'état les garde ; `trouvees` compte les verts) ; deux barres remplacent la balance avec un nombre négatif |
| | `systeme` | le sac bleu (le rouge prend le reste), ou le nombre de lapins | `enquete` (deux sacs, 10 têtes, 12 têtes) | deux balances : la première droite partout, la seconde une seule fois (`second`) ; ou les pattes comptées |
| | `droites` | x, par demis, sous le quadrillage | `croisement` (se croisent, parallèles, confondues ; les sacs, y = 2x et y = 6 − x fixés par la fiche) | un point sur chaque droite, leur écart ; `croise` au point commun, jamais pour des parallèles, partout pour la même droite |

Toutes les formules sont pures et essayées sans écran (`mondes/mondes.test.js`). Le moteur et la
bobine ont un **état** qui vit entre deux images (`etatDeDepart`, `avancer`) : l'angle et la vitesse
de la bobine ; ce qui a bouilli dans le ballon ; le gaz qui se forme puis s'échappe ; la vitesse de l'aimant lissée sur 50 ms, la tension tirée de la variation du flux entre deux images (un geste vif peut sauter par-dessus la zone où il change le plus), lissée sur 12 ms, et sa crête, qui retombe en
0,4 s pour qu'on ait le temps de la lire. Les scénarios sont dans `contenus/circuit.js`
(`etabli()`), `contenus/aimant.js` (`tableDAimants()`), `contenus/rayon.js` (`banc()`),
`contenus/tri.js` et `contenus/coeur.js` (`paillasse()`), et pour les Nombres `contenus/parts.js`,
`zero.js`, `recette.js` (`etalage()`, le nom `ardoise` y était déjà pris), `briques.js`,
`geants.js`, `racine.js` (`ardoise()`), et `contenus/balance.js` (`atelier()`) pour « La balance ». Un monde peut dire quels réglages
remettent tout à neuf (`refaire` : changer le mélange du ballon vide le verre, changer d'inéquation efface les essais marqués).

### 3 octies. Le monde des fonctions, le premier du lycée

Le 8 décembre 2026, Jérôme a décidé que **toutes les étapes du lycée seraient des ateliers**. Le
premier monde du lycée est `fonctions.js` (« le monde des fonctions »), pour l'île « La boîte
noire » : ses **neuf étapes** s'y jouent (boite1 et boite2 le matin, boite3 à boite9 le soir).
Huit modes, et six machines (`machine` : 1 à 6) au nom neutre, « la boîte A, B, C… », pour que
la boîte reste noire :

| machine | recette | glissière (mode `machine`) | glissière (mode `portrait`) | hauteur du repère |
|---|---|---|---|---|
| 1 | f(x) = 2x + 1 | −2 à 10, par demis | −2 à 4, par demis | −3 à 9 |
| 2 | f(x) = x² | −4 à 4 | −3 à 3, par demis | −1 à 9 |
| 3 | aucune : un tableau (`TABLEAU_SANS_RECETTE`, 4, 2, 0, 1, 2, 3, 2, 1, 2 pour x de 0 à 8), relié en courbe douce (`valeurDuPortrait`) | 0 à 8 | 0 à 8 | −1 à 5 |
| 4 | f(x) = 1/x (`interdit` : « on ne divise pas par 0 ») | −4 à 4, par quarts | −4 à 4, par quarts | −4 à 4 |
| 5 | f(x) = x³ | −3 à 3, par demis | −2 à 2, par quarts | −8 à 8 |
| 6 | f(x) = √x (`interdit` : « pas de racine d'un négatif ») | −4 à 16 | −1 à 9, par quarts | −1 à 3 |

| mode (étape) | le curseur | réglages | ce qui se mesure |
|---|---|---|---|
| `machine` (1) | le nombre qui entre, sur une glissière | `machine`, `boite` (0 fermée : on voit « f » ; 1 ouverte : on voit la recette, ou « pas de recette : un tableau ») ; `cherche`, fixé par la fiche | `x`, `image`, `essais` ; avec `cherche`, `trouves` : les antécédents trouvés. Le carnet garde les sept derniers essais, la colonne en vert quand la sortie vaut `cherche` |
| `portrait` (2, 5, 6) | x, sous un repère | `machine`, `courbe` (0 les points, 1 la courbe entière) ; `cherche` | `x`, `image`, `points` ; avec `cherche` (une droite bleue en tirets, y = …), `trouves`. Le point du curseur porte ses deux lectures en pointillés et son étiquette (x ; y) ; là où la machine n'a pas d'image, le compteur écrit son `interdit` et le crayon se lève |
| `croisement` (3) | x, sous deux courbes f (couleur de l'île) et g (cuivre) | `duo` (1 les forfaits 10 + 0,5x et 0,75x, en minutes et en euros ; 2 x² et x + 2 ; 3 x² et 2), `loupe` (0, ×10 sur [1,4 ; 1,5], ×100 sur [1,41 ; 1,42], pour le duo 3 : √2 ne tombe sur aucun cran) | `x`, `ecart` (f(x) − g(x)), `trouves` (les x lâchés où f = g), `points` |
| `variations` (4) | t ou x, sous une courbe qui monte et descend | `profil` (1 la balle, h(t) = 2 + 15t − 5t² ; 2 la randonnée, `RANDONNEE` lissée par `altitude`), `fleches` (0 ou 1 : le tableau de variations sous la courbe, colonnes alignées sur elle) | `x`, `image`, `sens` (1 ça monte, −1 ça descend, 0 au sommet ou au creux, `sensDeVariation`) |
| `course` (6) | x de 0 à 2, sous √x, x² et x³ | aucun | `x`, `ecart` (le plus haut moins le plus bas), `devant` (1 √x devant, avant 1 ; 3 x³ devant, après 1 ; 0 les trois à égalité) |
| `miroir` (7) | x, sous une courbe et son reflet (cuivre, en tirets) | `reflet` (1 x², 2 x³, 3 1/x, 4 x² + x, 5 x³ − 4x, chacune avec sa `parite`), `pli` (0 rien, 1 plier le long de l'axe vertical, 2 le demi-tour autour de l'origine) | `x`, `image`, `coincide` (1 quand le geste remet la courbe en place : le pli pour une paire, le demi-tour pour une impaire) |
| `signes` (8) | x de −6 à 6, sous le tableau de signes de (x − 2)(x + 3) | `ecriture` (1 le produit, 2 le quotient, et sa double barre en −3) | `x`, `valeur`, `signe`, `cases` : les cases montrées (trois intervalles et deux zéros, `CASES`). Une case se montre quand on y lâche le curseur ; avant, un « ? » |
| `modele` (9) | la vitesse v, de 0 à 150 km/h | `modele` (1 la droite d = 1,5v − 50, 2 la proportion d = 0,5v, 3 le carré d = v² ÷ 100), `releves` (2 à 4 des `RELEVES`, fixé par la fiche) | `x`, `distance` (« absurde » quand elle est négative), `colle` (les relevés que le modèle touche, en vert), `dedans` (1 quand v est dans la zone mesurée ; hors d'elle, le repère est grisé, « pas mesuré ») |

**Un essai ne compte qu'au lâcher** (`avancer` : l'état note `vus[x] = image` quand le doigt se
lève, après l'avoir posé une fois) : traîner la glissière de 0 à 10 ne remplit pas le carnet de
vingt essais. Changer de machine, de duo, de loupe ou d'écriture efface tout
(`refaire: ["machine", "duo", "loupe", "ecriture"]`). L'étiquette d'un point (`etiquette`) se met
du côté qui ne croise pas l'axe vertical, passe sous le point en haut du cadre, et se met à sa
hauteur quand elle mordrait sur les nombres de l'axe horizontal. Les fiches sont dans
`contenus/boite.js` (`atelier()`, qui pose le curseur au bon endroit de la glissière avec
`departDuCurseur`).

### 3 nonies. Les mondes des réels et de la logique, et le carré de la balance (la seconde)

Le soir du 8 décembre 2026, sept étapes de seconde d'autres îles ont suivi « La boîte noire ».
Deux mondes neufs, sans moteur ni courbe, et un mode de plus pour la balance :

| monde | mode (étape) | le curseur | réglages | ce qui se mesure |
|---|---|---|---|---|
| `reels` | `intervalle` (zero8) | un nombre (une température pour [18 ; 22]), sous la droite des nombres | `intervalle` (1 [18 ; 22], 2 [−2 ; 3[, 3 ]−∞ ; 1], 4 [0 ; +∞[), `zoom` (0, de près, de très près : la loupe sur le bord 3 de [−2 ; 3[) | `x`, `dedans` ; le compteur dit « le bord est compris » ou « exclu » |
| | `distance` (zero9) | x de −10 à 10, par demis | `centre` (5 ou −5), `bande` (cachée ou montrée : les nombres à 2 de moins du centre) ; `rayon`, 2, fixé par la fiche | `x`, `ecart` (\|x − c\|), `dedans`, `trouves` (les essais pile à la distance `rayon` : les deux bords) |
| | `decimal` (racine9) | q, de 1 à 12 | aucun | la division de 1 par q posée chiffre après chiffre (`divisionPosee`), ses restes, la rangée des restes possibles ; `decimal`, `periode`, `trouves` (les q lâchés dont la division s'arrête) |
| | `familles` (racine9) | le rang d'un des douze nombres de `A_RANGER` (7, −3, 0,5, 1/3, √2, −12/4…) | aucun | les cinq cadres emboîtés ℕ ⊂ ℤ ⊂ 𝔻 ⊂ ℚ ⊂ ℝ ; `famille` (la plus petite qui le contient), `ranges` |
| | `evolution` (recette9) | la remise, de 0 à 60 % | `montee` (+ 25 %, + 100 %, + 20 %) ; `prix`, 80 €, fixé par la fiche | trois barres (départ, après la hausse, après la remise) ; `final`, `ecart` (au prix de départ, au centime) |
| | `suite` (recette9) | n, de 0 à 12 hausses | `taux` (+ 10 %, + 20 %) | treize barres et la ligne du double ; `coefficient`, `double` (1 quand le prix a doublé) |
| `logique` | `ensembles` (robot11) | un élève de 1 à 20 (ou un nombre) | `univers` (la classe : douze au foot, neuf en musique, cinq dans les deux ; ou les nombres de 1 à 20, pairs et multiples de 3), `zone` (A ∩ B, A ∪ B, ni A ni B, A privé de B ; la zone 0, « aucune », est celle du départ) | les deux ronds de Venn ; chaque élève lâché prend sa place ; `dans`, `ranges`, `trouves` (les rangés dans la zone choisie) |
| | `quantificateurs` (robot12) | n | `enonce` (1 « tous les pairs sont divisibles par 4 », 2 « il existe un pair divisible par 4 », 3 « n² + n + 41 est premier » pour tout n) | une case par nombre, verte ou rouge ; `vrai`, `essayes`, `verdict` (−1 démolie par un contre-exemple, 1 prouvée par un exemple, 0 pas tranchée) |
| `balance` | `carre` (balance8) | x de −4 à 4, par demis | `carre` (x² = 9, 0, −4, 2) | un carré quadrillé de côté x sur un plateau, un carré d'aire a sur l'autre (une place vide en tirets rouges quand a < 0) ; `ecart`, `equilibre`, `trouvees` (les x lâchés qui redressent la balance) |

Comme dans le monde des fonctions, **un essai ne compte qu'au lâcher**. Changer d'intervalle,
de centre, de hausse, de taux, d'univers ou de phrase efface les essais (`refaire`). Les clés des
réglages sont propres à chaque monde (VALEURS_PAR_DEFAUT les met toutes ensemble). Un réglage
n'a que quatre valeurs au plus : c'est pourquoi la zone « aucune » n'est pas proposée. Les
fiches sont dans `contenus/zero.js` (`surLaDroite()`), `racine.js` (`division()`), `recette.js`
(`evolution()`), `robot.js` (`ensembles()`), qui posent le curseur avec le `departDuCurseur` du
monde, et `balance.js` (`atelier()`, avec `xDuCarre`).

### 3 decies. Les mondes du repère, du hasard et du python (la seconde, lot 5)

Le 9 décembre 2026, les huit étapes de seconde dont la carte venait d'être écrite (lot 5) ont
reçu leur fiche, dans trois mondes neufs. Nouveauté du monde du repère : le curseur n'est plus
sous le dessin, il est **dans** le quadrillage (la pointe d'une flèche, un point M) ; son axe
peut monter tout droit ou filer en biais, et `departDuCurseur` rend un point du quadrillage.
Les mondes du hasard et du python tirent leurs lancers par `suiteAuHasard` (`commun.js`, le
générateur « mulberry32 ») : la même graine redonne toujours les mêmes lancers, une photo ou un
essai les revoient à l'identique, et le réglage « série » ou « exécution » relance.

| monde | mode (étape) | le curseur | réglages | ce qui se mesure |
|---|---|---|---|---|
| `repere` | `rails` (tresor7) | la pointe de v = (6 ; y), y de 0 à 10 par demis, sur la verticale x = 12 | `rail` (u (2 ; 3), (3 ; 1), (4 ; 3)) | les deux rails en pointillés et leurs traverses ; `det` (xy′ − x′y), `paralleles` ; sinon, le compteur dit où les rails se croisent, même hors du quadrillage |
| | `etirer` (tresor11) | la pointe de ku, k de −2 à 3 par demis, sur la droite de u = (3 ; 2) | aucun | le petit escalier 3k, 2k ; les nombres des axes passent au bord du quadrillage (`auBord`), pour laisser la place à ceux de l'escalier ; `vx`, `vy`, `longueur` (\|k\| √13) ; k = 0, la flèche nulle |
| | `droite` (tresor12) | M(6 ; y), y de 0 à 8 par demis | `equation` (2x − 3y + 3, 4x − 6y + 6, x − 3 ; « = 0 ») | la droite et son vecteur directeur (−b ; a) ; le calcul posé de ax + by + c au point M ; `valeur`, `dessus` |
| | `projete` (compas12) | M sur le sol, t de 0 à 9 (plat) ou à 10 (pente) | `terrain` (plat, en pente ; change l'axe : `refaire`) | le poteau penché, le soleil, l'ombre ; `am`, `angle` (en M), `pied` (1 en H, l'angle droit dessiné). Sur la pente, H = (4 ; 3), AH = 5, et l'ombre V, juste sous A, est à 6,25 |
| | `somme` (tresor4, collège) | l'arrivée C = (3 + x de v ; 2 + y), y de −4 à 5 | `trajet` (le x de v : 1 ou 2 à l'est, 3 à l'ouest), `ordre` (u puis v, v puis u) | u = (3 ; 2) de A à B, v de B à C, la somme AC en rouge ; v d'abord, l'autre chemin reste en pointillés (le parallélogramme) ; `sx`, `sy`, `nul` (1 seulement pour v = (−3 ; −2) : « AB + BA = AA ») |
| | `milieu` (tresor5, collège) | le pilier M, AM de 0 à 10 | `pont` (de (2 ; 1) à (8 ; 9), ou de (1 ; 1) à (7 ; 9) : celui de la carte), `escalier` (le triangle 6 × 8 caché, montré) | la planche, AM de la couleur de l'île, les deux moitiés codées au milieu ; `am`, `mx`, `my`, `milieu` (1 à AM = 5 : (5 ; 5), ou (4 ; 5)) |
| | `pente` (tresor6, collège) | M(x ; y), y de 0 à 9 par demis | `toit` (y = ⅔x + 1, ⅔x + 3, 0,5x + 1), `colonne` (x = 9, 6, 3, 0) ; la donnée `formule` (0 ou 1) cache ou écrit l'équation | le toit, ses marches « + 3, + 2 », la teinte dessous ; `dessus`, `ecart` ; la hauteur se calcule monte × x ÷ avance + b, sans arrondi (⅔ × 9 + 1 = 7 tout juste) |
| | `cercle` (compas10, collège) | M sur le cercle de diamètre [AB], de 15° en 15° (le curseur suit le cercle : un `chemin`, et saute 180°, le piquet A), ou sur la droite y = 3, x de −7 à 7 | `promenade` (le cercle, une droite ; `refaire`) | le triangle AMB, la médiane OM, l'angle en M : le carré rouge s'il est droit, un arc sinon ; `angle`, `om`, `droit` (90° partout sur le cercle ; sur la droite, seulement en (±4 ; 3)) |
| `hasard` | `evenements` (des11) | une face, de 1 à 6 | `evenement` (A ∪ B, A ∩ B, contraire de A, ni A ni B) | les deux ronds A « pair » et B « plus de 4 », chaque face lâchée rangée dans sa zone ; `dans`, `ranges`, `trouves` ; les six rangées, P(événement) = k/6 |
| | `echantillons` (sondage9) | n, de 10 à 10 000 (dix crans, `TAILLES`) | `proportion` (pièce : face, dé : le six), `serie` (trois séries de lancers) | quarante échantillons, un point chacun à sa fréquence, empilés ; la fourchette p ± 1/√n colorée, les points hors fourchette en rouge ; quand les lancers sont nombreux, les piles se serrent pour tenir sous la fourchette ; `dedans`, `demi` (1/√n, écrit à trois décimales : à deux, 1/√2 000 ≈ 0,022 se lirait 0,02, et le défi « à 0,02 près » semblerait refuser une bonne réponse) |
| | `dispersion` (sondage6, collège) | la note cerclée, de 0 à 20 | `classe` (A, de 10 à 14 ; B, de 4 à 20 : onze notes fixes et la note cerclée, moyenne 12 quand elle est à 12) | les douze notes sur une ligne de 0 à 20, empilées, la note cerclée dans un anneau ; la bande moyenne ± écart-type, la moyenne en pointillés, Q1 et Q3, le crochet de l'étendue ; `moyenne`, `etendue`, `q1`, `q3` (la définition française : la plus petite valeur qui laisse au moins le quart, ou les trois quarts, des notes en dessous d'elle ou à égalité), `ecart` (l'écart-type, en divisant par n) |
| | `correlation` (sondage7, collège) | de 0 à 12 : les heures de soleil, ou le cran des glaces | `manette` (les glaces : le soleil reste à 4 h ; le soleil) | le soleil et deux barres, les glaces vendues (20 + 25 par cran) et les coups de soleil (2 par heure de soleil) ; `soleil`, `glaces`, `coups` : seule la manette du soleil fait bouger les coups de soleil |
| `python` | `liste` (python7) | l'indice i, de 0 à len(classe) | `liste` (la classe, ou après `append('Farid')` ; `refaire`) | les cases numérotées à partir de 0 et une case fantôme ; la console tape classe[i] et répond le prénom, ou IndexError ; `existe` |
| | `boucle` (python7) | les tours de `for prenom in classe:`, de 0 à len(classe) | `liste` | les cases visitées voilées, la console qui écrit les prénoms ; `ecrits`, `fini` |
| | `de` (python12) | n, de 10 à 10 000 (`LANCERS`) | `execution` (1re, 2e, 3e) | le programme avec `randint(1, 6)` et `compte[face - 1] += 1`, six barres et le pointillé n ÷ 6 ; `six`, `ecart` (la plus grande distance d'une fréquence à 1/6, en points) |
| | `condition` (python3, collège) | la vitesse, de 0 à 100 de 5 en 5 | `branches` (if, else ; if, elif, else) | le programme dans la console, True ou False au bout de chaque question (« pas posée » quand une question plus haut a déjà répondu True), la branche exécutée en jaune, les autres éteintes ; `sortie` (1 Freiner, 2 Garder, 3 Accélérer), `branche`, `questions` |
| | `tortue` (python4, collège) | n, les tours de `for i in range(n):`, de 0 à 8 | `virage` (left(90), left(120), left(72), left(60)) | le programme entier (`from turtle import *`), les valeurs prises par i, la fenêtre de la tortue ; les traits refaits en tirets ; `fermee` (1 quand la tortue est revenue au départ, le nez dans le même sens) |

Le 14 décembre 2026, deux modes du collège ont rejoint le monde du python, sans rien changer aux
trois premiers : `condition` (python3) et `tortue` (python4). Les autres étapes du collège de l'île
(python2, python5, python6) se jouent au moule avec des dessins de code (`contenus/python.js`) ;
le piège de python3 (les questions dans l'ordre inverse) reste sur une feuille, l'atelier en
donnerait la réponse. Leurs nombres sont ceux que python3 a affichés, et `python-college.test.js`
les vérifie (la tortue, elle, a été rejouée par une tortue d'essai : le module turtle demande une
fenêtre, que le serveur n'a pas).

Le 14 décembre 2026, les quatre étapes du collège des Formes qui manquaient au parcours de maths
de seconde (tresor4, tresor5, tresor6, compas10) ont pris quatre modes de plus dans le monde du
repère, sans rien changer aux quatre premiers : leurs essais sont à part, dans
`repere-college.test.js`, qui vérifie aussi qu'aucun texte du dessin ne sort de la vue. Le
quadrillage peut numéroter chaque carreau (`tous`, pour le toit qui part de la hauteur 1).
Les scènes de tresor4 et de compas10 sont des dessins : à l'atelier, le compteur écrirait la
réponse du pari avant qu'on la cherche.

Les nombres que disent les fiches sont vérifiés par `mondes.test.js` : 179, 169 et 164 six sur
1 000 lancers aux trois exécutions, aucun six sur 10 à la première, l'écart sous 1 point dès
5 000 lancers ; les échantillons de 10 lancers de la première série entre 0,2 et 0,9. Les
fiches sont dans `contenus/tresor.js` (`auRepere()`), `compas.js` (`auSol()`), `des.js`
(`auxFaces()`), `sondage.js` (`auHasard()`) et `python.js` (`enPython()`).
Le 14 décembre 2026, le monde du hasard a reçu deux modes du collège, `dispersion` et
`correlation` (sondage6 et sondage7). `hasard-college.test.js` vérifie leurs nombres : classe A,
Q1 = 11, Q3 = 13, écart-type ≈ 1,1 ; classe B, Q1 = 7, Q3 = 15, écart-type ≈ 5,0 ; l'étendue de
la classe A ne vaut 8 qu'avec la note cerclée à 6 ou à 18 ; sur la plage, de 4 h à 10 h de soleil,
150 glaces et 12 coups de soleil de plus, et aucun coup de soleil de plus avec la seule manette des glaces.

### 3 undecies. La physique-chimie de seconde (14 décembre 2026)

Les étapes de lycée du parcours de physique-chimie de seconde se jouent à l'atelier. Les modes
neufs s'ajoutent aux mondes existants sans changer une ligne des anciens ; un monde neuf a son
fichier, branché dans `mondes/index.js`. Chacun a ses essais dans un fichier à lui, qui vérifie
aussi qu'aucun texte du dessin ne sort de la vue.

| monde | mode (étape) | le curseur | réglages | ce qui se mesure |
|---|---|---|---|---|
| `circuit` | `caracteristique` (circuit13) | le bouton d'un générateur, de 0 à 6 V par demi-volts | `dipole` (résistance, lampe, thermistance), `bain` (la thermistance dans l'air à 20 °C, dans la main à 34 °C, dans l'eau à 60 °C) | chaque lâcher pose le point (U, I) sur le graphique, et il y reste ; les points des autres dipôles en gris ; `intensite`, `tension`, `points`. La résistance : 100 Ω ; la lampe : I = 0,1 × (U ÷ 6)^0,6 (60 Ω sous 6 V, 29 Ω sous 1 V) ; la thermistance : 150 Ω à 20 °C, 50 Ω à 60 °C, et entre les deux la loi des thermistances (B = 2 682 K, 99 Ω à 34 °C). Essais : `circuit-caracteristique.test.js` |
| `mouvement` (monde neuf) | `chrono` (chute11) | la balle, d'image en image d'une chronophotographie (une image toutes les 0,1 s, 100 pixels pour 1 m), sauf la première et la dernière | `lancer` (en cloche : 3 m/s vers l'avant, 2,94 m/s vers le haut ; horizontal, 3 m/s ; sans élan) | la flèche de la vitesse sur la corde Mₖ₋₁Mₖ₊₁ (16 pixels pour 1 m/s), la corde en pointillés ; dès M₂, la flèche d'avant recopiée en gris et Δv en rouge, 0,98 m/s vers le bas à chaque image ; `image`, `vitesse`, `angle`. Pour une accélération constante, Mₖ₋₁Mₖ₊₁ ÷ 0,2 s est la vitesse exacte en Mₖ. Essais : `mouvement.test.js` |
| `matiere` | `palier` (chaud13) | l'énergie fournie : de 0 à 10 000 J par 100 J (fondre), de 0 à 50 000 J par 500 J (vaporiser) | `changement` (fondre la glace à 0 °C, vaporiser l'eau à 100 °C), `grammes` (20 g, 40 g) | le bécher sur la plaque, les glaçons qui rapetissent ou l'eau qui baisse sous la vapeur, le thermomètre ; la température en fonction de l'énergie (le palier, puis la pente) ; le compteur écrit, pendant le palier, ce que coûte un gramme (334 J, 2 260 J) ; `energie`, `change`, `temperature`, `fini`. La glace fondue, l'eau se réchauffe à 4,185 J par gramme et par degré. Essais : `matiere-palier.test.js` |
| `matiere` | `fission` (coeur9) | les générations d'une réaction en chaîne, de 0 à 8 | `relance` (chaque fission en relance une, deux, ou une sur deux) | une fission dessinée (²³⁵U, Xe, Sr, deux neutrons) ; une barre par génération, à l'échelle de la plus haute atteinte ; 1 000 fissions au départ, 1 000 × relance à chaque génération (stable, 256 000 à la huitième, ou 4) ; `generation`, `fissions`, `total`. Essais : `matiere-noyaux.test.js` |
| `matiere` | `fusion` (coeur10) | la température au cœur d'une étoile, de 1 à 30 millions de degrés, par million | `serre` (une pression énorme, ou faible) | deux noyaux d'hydrogène chargés + font des allers-retours ; plus il fait chaud, plus ils s'approchent ; à 15 millions de degrés sous une pression énorme, ils se collent dans un éclair ; sous une pression faible, ils se ratent. Un seuil net, c'est un modèle : la carte dit « 15 millions de degrés et une pression énorme ». `temperature`, `fusion`. Essais : `matiere-noyaux.test.js` |
| `son` (monde neuf) | `periode` (tambour2) | un marqueur sur l'écran d'un oscilloscope, de 0 à 10 ms par 0,05 ms (un carreau pour 1 ms) | `note` (le diapason, 440 Hz ; une note grave, 220 Hz ; une note aiguë, 880 Hz) | le signal d'une note pure, la part de l'écran avant le marqueur teintée ; le compteur écrit seulement la place du marqueur : la période et la fréquence se trouvent ; `marqueur`, `periode`, `frequence`. Essais : `son.test.js` |
| `son` | `retard` (tambour3) | le second micro, de 0 à 400 m, mètre par mètre | `degres` (l'air à 20 °C, à 0 °C, à 35 °C) | un claquement près du premier micro, un front de son qui file en temps réel ; l'écran à deux traces, de 0 à 1,25 s, et Δt entre les deux pics ; le compteur écrit la distance et le retard au millième, pas la vitesse : v = 331,3 + 0,606 × θ (343 m/s à 20 °C) ; `distance`, `retard`, `vitesse`. Essais : `son.test.js` |
| `son` | `decibels` (tambour4) | le nombre de sources identiques : 1, 2, 4, 10, 20, 100, 1 000, 10⁴, 10⁵, 10⁶ | `source` (une conversation, 60 dB ; un chuchotement, 30 dB ; une tondeuse, 90 dB) | l'échelle de 0 à 130 dB et ses repères (chuchotement, conversation, tondeuse, concert, douleur), le risque teinté au-dessus de 85 dB ; les haut-parleurs (vingt dessinés au plus, puis le compte) ; L + 10 × log(n) ; `sources`, `niveau`. Essais : `son.test.js` |
| `son` | `spectre` (tambour5) | un repère sur le spectre, de 0 à 4 000 Hz par 10 Hz | `instrument` (la flûte, le piano, le diapason, le violon) ; la donnée peut changer la `fondamentale` (440 Hz par défaut) | 5 ms du signal en haut ; le spectre en bas, une barre par harmonique ; des dosages simplifiés, justes dans l'allure (le diapason, une barre ; la flûte, presque seule ; le piano, une famille qui décroît ; le violon, en 1/n) ; `frequence`, `amplitude`, `rang`. Essais : `son.test.js` |
| `son` | `audible` (tambour7) | la fréquence, de 1 Hz à 1 MHz, parmi 1, 2, 3 et 5 de chaque puissance de dix | `oreille` (toi à 15 ans, à 60 ans, le chien, l'éléphant) | une frise à l'échelle des zéros, les infrasons et les ultrasons teintés ; une bande par oreille, toutes « environ » (20 à 20 000 Hz, 20 à 12 000 Hz, 65 à 45 000 Hz, 16 à 10 000 Hz) et les cris de la chauve-souris (20 000 à 120 000 Hz) ; `frequence`, `entend`, `domaine`. Essais : `son.test.js` |
| `optique` | `refraction` (rayon9) | l'angle d'incidence, de 0 à 80° par degré | `indice` (du verre, 1,5 ; de l'eau, 1,33 ; du diamant, 2,42) | de l'air vers le milieu : le rayon, la normale en pointillés, un reflet pâle, les arcs de i₁ et i₂ ; le compteur écrit les deux angles, pas leurs sinus ; sin i₁ = n sin i₂ ; `incidence`, `refraction`. Modes écrits dans `optique-lycee.js` ; essais : `optique-lycee.test.js` |
| `optique` | `totale` (rayon10) | l'angle dans le milieu, de 0 à 80° par degré | `indice` (verre, eau, diamant) | du milieu vers l'air : le rayon qui sort (n sin i = sin r) et le reflet, pâle tant qu'une part sort, plein à la réflexion totale ; angle limite 41,8° (verre), 48,8° (eau), 24,4° (diamant) : par degré, 42°, 49°, 25° ; `incidence`, `totale` |
| `optique` | `oeil` (rayon14) | la distance focale du cristallin, de 15 à 18 mm par 0,1 mm | `regard` (au loin, 100 m ; à 1 m ; à 25 cm) | l'œil en coupe, la rétine à 17 mm ; trois rayons venus d'un petit arbre ; leur croisement placé à huit fois son écart réel à la rétine (le dessin le dit) ; nette à 0,05 mm près : 17,0, 16,7 et 15,9 mm ; `focale`, `image`, `nette` |
| `optique` | `raies` (rayon11) | un repère de 400 à 700 nm, par nanomètre, accroché à une raie à 3 nm près | `element` (la lampe à hydrogène, à sodium, à hélium) ; la donnée choisit l'`etoile` (le Soleil : hydrogène et sodium ; une étoile chaude : hydrogène et hélium) | en haut l'arc-en-ciel de l'étoile et ses raies noires, en bas les raies colorées de la lampe ; les raies des tables à 1 nm près (H 410, 434, 486, 656 ; Na 589, 590 ; He 447, 471, 492, 502, 588, 668) ; `onde`, `etoile`, `lampe`, `commune` |
| `atome` (monde neuf) | `couches` (tableau7) | le numéro atomique Z, de 1 à 18 | aucun | le noyau et les électrons sur leurs couches (2, 8, 8), ceux de la dernière en couleur ; le symbole ; les trois premières lignes du tableau, la case allumée ; le compteur écrit l'élément, les électrons par couche, la configuration (1s² 2s² 2p⁶ 3s¹) ; `z`, `couches`, `valence`. Essais : `atome.test.js` |
| `atome` | `ion` (tableau8) | le numéro atomique Z, de 1 à 18 | aucun | l'ion de la règle de l'octet ou du duet : 1 à 3 électrons de valence perdus (ronds vides, la couche quittée en pointillés), 5 à 7 gagnés (en couleur) ; pas d'ion pour les gaz nobles, le bore, le carbone, le silicium ; H⁺ ; le gaz noble visé cerclé de vert ; `z`, `charge`, `ion` |
| `atome` | `cristal` (tableau9) | le nombre d'ions négatifs, de 1 à 6, pour deux ions positifs | `cation` (Na⁺, Mg²⁺, Al³⁺), `anion` (Cl⁻, O²⁻) | les comptes des charges ; neutre, la formule réduite (NaCl, MgCl₂, Al₂O₃) ; chaque paire a une seule place neutre ; `anions`, `charge`, `neutre` |
| `atome` | `isotopes` (tableau10) | le nombre de neutrons, autour des isotopes connus (H 0 à 4, C 4 à 10, O 6 à 12, Cl 16 à 22) | `protons` (le carbone, l'hydrogène, l'oxygène, le chlore) | le noyau en tournesol, protons rouges, neutrons gris ; l'écriture ᴬ_Z X ; stable (et sa part dans la nature), radioactif (et sa demi-vie), ou qui se défait aussitôt, valeurs des tables arrondies ; `neutrons`, `masse`, `stable` |
| `mole` (monde neuf) | `paquets` (douzaine2) | la masse pesée, de 0 à 200 g, gramme par gramme | `espece` (l'eau, le CO₂, le fer, le sucre) | une balance de cuisine, un bocal (le gaz remplit tout, plus ou moins dense), un carré par mole ; la masse d'une entité ; le compteur écrit m, N (écriture scientifique) et n = N ÷ 6,02 × 10²³ ; `masse`, `moles`, `entites`. Essais : `mole.test.js` |
| `mole` | `molaire` (douzaine3) | la masse pesée, de 0 à 200 g | `espece` | la même pesée ; le compteur écrit M en somme des atomes (12 + 2 × 16 = 44 g/mol) et n = m ÷ M ; `masse`, `moles` |
| `mole` | `litre` (douzaine4) | le volume de solution, de 0,2 à 2 L par 0,1 L | `dissous` (5,85 g, 11,7 g, 58,5 g ou 9 g de sel) | un pot gradué, cent grains par mole semés sans rayures (suite R2) ; C = n ÷ V en mol/L, et C × M en g/L ; jamais plus de 360 g/L ; `volume`, `moles`, `concentration` |
| `mole` | `equation` (douzaine5) | douze combinaisons de coefficients : devant O₂ (1 à 4), puis devant le produit (1 à 3) | `reaction` (le méthane, le dihydrogène, le fer) | l'équation écrite avec « donne » (pas de flèche écrite ; une flèche dessinée), les molécules en boules, les atomes comptés avant et après ; une seule combinaison ajustée par réaction ; `oxygene`, `produit`, `ajustee` |
| `mole` | `limitant` (douzaine6) | le dioxygène, de 0 à 3 mol par demi-mole | `dihydrogene` (3, 2 ou 4 mol) | 2 H₂ + O₂ donne 2 H₂O ; des barres au départ et à la fin, l'eau formée, ce qui reste ; `limitant` vaut 1 (H₂), 2 (O₂) ou 0 (rien ne reste) ; `dioxygene`, `eau`, `limitant` |
| `mole` | `gamme` (douzaine9) | la place du verre inconnu : entre deux tubes de la gamme (0, 2, 4, 6, 8, 10 g/L) ou après le dernier | `inconnu` (le verre A, 5 g/L ; B, 3 ; C, 9 ; D, 14) | six tubes, du presque blanc au rouge sombre, et le verre inconnu cerclé ; le compteur dit où il est placé, l'œil juge ; une seule place juste par verre ; `place`, `encadre` |

Le même jour, quatre talons de physique-chimie de seconde reçoivent leur étape, au bout de leur île,
dans des modes neufs de quatre mondes existants (leurs essais : `mouvement-dix.test.js`,
`circuit-etalonnage.test.js`, `mole-dilution.test.js`, `atome-lewis.test.js`). Un curseur sur une
glissière en bas de la vue.

| monde | mode (étape) | le curseur | réglages | ce qui se mesure |
|---|---|---|---|---|
| `mouvement` | `dix` (chute12) | le nombre de mesures prises, de 1 à 20 | `releve` (au chronomètre, à la vidéo) | une balle lâchée de 2 m (vraie durée √(4 ÷ 9,8) = 0,64 s), vingt temps relevés ; l'histogramme par classes de 0,02 s, la moyenne, la bande d'un écart-type (n − 1) ; au chronomètre, la septième, 0,78 s, est ratée ; `mesures`, `valeur`, `moyenne`, `ecart` |
| `circuit` | `etalonnage` (circuit14) | la température de l'eau, de 0 à 100 °C par 5 °C ; chaque lâcher pose le point | `milieu` (aucun ; le frigo, 5 °C ; la douche, 40 °C ; le thé, 70 °C) | le bécher, le thermomètre, l'ohmmètre ; la thermistance de circuit13 (150 Ω à 20 °C, 84 Ω à 40 °C, 50 Ω à 60 °C) ; la résistance du milieu en pointillés à lire sur la courbe ; `temperature`, `resistance`, `points` |
| `mole` | `dilution` (tri13) | le volume prélevé à la pipette, de 5 à 50 mL par 5 mL | `fiole` (100, 50, 200 mL) ; la donnée peut changer la `mere` (10 g/L par défaut) | le flacon mère, la pipette, la fiole jaugée ; un point par millilitre prélevé, les mêmes dans la fiole ; F = V fiole ÷ V prélevé, C fille = C mère ÷ F ; `prelevement`, `facteur`, `fille` |
| `atome` | `lewis` (carbone12) | les liaisons formées une à une, d'aucune à toutes | `molecule` (l'eau, l'ammoniac, le méthane, le dioxyde de carbone) | les électrons de valence en points, les doublets en traits ; une liaison double en deux traits ; le cercle d'un atome s'allume à l'octet (au duet pour H) ; `liaisons`, `complete`, `combles` |

### 3 duodecies. Les talons de maths de seconde, le monde de l'ardoise (14 décembre 2026)

Six notions de seconde n'avaient pas d'étape (des talons) : chacune reçoit la sienne, au bout de
son île, et se joue dans un monde neuf, `ardoise` (`mondes/ardoise.js`, ses essais dans
`ardoise.test.js`). Un seul curseur, une glissière en bas de la vue ; le compteur en haut à droite.

| monde | mode (étape) | le curseur | réglages | ce qui se mesure |
|---|---|---|---|---|
| `ardoise` (monde neuf) | `vedette` (balance10) | l'étape du calcul, de 0 à 3 (quatre crans) | `formule` (U = R × I, d = v × t, P = U × I, m = ρ × V) | la formule réécrite d'une étape à l'autre, la lettre isolée en couleur à la fin, puis sa valeur ; `etape`, `isolee` |
| `ardoise` | `retourne` (balance11) | le facteur, de −3 à 3 par 0,5 | `inegalite` (2 < 5, −1 < 3, −4 < −2) | les deux nombres sur une droite graduée, avant et après le produit ; le sens se garde ou se retourne ; `facteur`, `sens` |
| `ardoise` | `chiffres` (geants10) | le nombre de chiffres significatifs, de 1 à 6 | `lecture` (π, la vitesse de la lumière, l'épaisseur d'un cheveu, 1 ÷ 3) | les cases des chiffres, les gardés en couleur ; l'arrondi et l'encadrement au même pas ; `chiffres`, `arrondi` |
| `ardoise` | `coefficients` (sondage10) | le coefficient des maths, de 1 à 5 | `bulletin` (Léa 16, 10, 7 ; Hugo 6, 14, 13 ; Inès 12 partout) | une règle de 0 à 20, un jeton par coefficient, le pivot au point d'équilibre ; la moyenne simple et la pondérée ; `coefficient`, `ponderee` |
| `ardoise` | `cas` (robot13) | l'entier n, de 0 à 20 | `propriete` (n(n + 1) est pair ; le dernier chiffre de n² ; le reste de n² dans la division par 4) | les cases des cas, celle de n allumée, et le calcul ; `entier`, `cas` (le rang de la case) |
| `ardoise` | `determinant` (tresor13) | l'abscisse de v (x ; 2), de −4 à 8 | `fleche` (u (3 ; 1), (2 ; 2), (−2 ; 1)) | un quadrillage, u et v d'un même point, le parallélogramme colorié ; ad − bc et l'aire ; `abscisse`, `det`, `aire` |

## 4. Le défi « atelier »

```js
{ type: "atelier", consigne: "Lance le palet dans la cible.", figure: { type: "atelier", …, objectif: {…} },
  reussi: "…", rate: "…" }   // « rate » est le coup de pouce
```

Le défi est réussi quand l'objectif est atteint. Le vérificateur exige un atelier avec un
objectif, et les deux phrases.

## 5. Où sont les fichiers

| Fichier | Rôle |
|---|---|
| `src/ateliers/atelier.js` | la logique sans écran : le contrôle d'un atelier, la somme des poussées, la vitesse d'un lancer |
| `src/ateliers/Atelier.svelte` | le canevas, le moteur physique, le doigt, les boutons |
| `src/episodes/moule/Figure.svelte` | donne la main à l'atelier quand la figure est de ce type |
| `src/episodes/moule/DefiDuMoule.svelte` | le défi d'atelier, et son coup de pouce |
| `src/episodes/moule/contenus/pousser.js` | les six fiches-ateliers de « Pousser, tirer » : `patinoire()`, `poulies()`, `balances()` |
| `src/episodes/moule/contenus/chute.js` | les deux fiches-ateliers vues de côté de « La chute » : `deCote()`, `planchDouce()`, `plancheReglable()`, `bateau()` |
| `src/episodes/moule/contenus/ciel.js` | les deux fiches-ateliers du monde d'un astre de « Le ciel » : `canon()`, `pommeEloignee()` |
| `src/episodes/moule/contenus/air.js` | les six fiches-ateliers du monde de la pression de « Le poids de l'air » : `neige()`, `barometre()`, `sonde()`, `verin()`, `seringue()`, `ballon()` |
| `src/episodes/moule/contenus/chaud.js` | les quatre fiches-ateliers du monde de la chaleur de « Le chaud et le froid » : `barre()`, `soleil()`, `grains()` |
| `src/ateliers/mondes/` | les mondes du 6 décembre, un fichier chacun : `circuit.js`, `aimant.js`, `optique.js`, `matiere.js`, `nombres.js`, `puissances.js`, et `balance.js` (6 décembre) ; `index.js` (la porte, `MONDES_A_CURSEUR`), `commun.js` (couleurs, nombres, chemins), `mondes.test.js` |
| `src/episodes/moule/contenus/circuit.js`, `aimant.js`, `rayon.js` | les douze fiches-ateliers de L'étincelle et du Rayon : `etabli()`, `tableDAimants()`, `banc()` |
| `src/episodes/moule/contenus/tri.js`, `coeur.js` | les sept fiches-ateliers de la Matière : `paillasse()` |
| `src/episodes/moule/contenus/parts.js`, `zero.js`, `recette.js`, `briques.js`, `geants.js`, `racine.js` | les vingt-trois fiches-ateliers des Nombres (`parts.js` est neuf : les cinq étapes du primaire de l'île ont leurs épisodes à elles) |
| `src/episodes/moule/contenus/balance.js` | les cinq fiches-ateliers du collège de « La balance » (balance3 à 7) : `atelier()` |
| `src/ateliers/mondes/fonctions.js`, `src/episodes/moule/contenus/boite.js` | le monde des fonctions et les neuf fiches du lycée de « La boîte noire » (boite1 à boite9, 8 décembre 2026) : `atelier()` |
| `src/ateliers/mondes/reels.js`, `logique.js` | les mondes des réels et de la logique (8 décembre 2026) : zero8, zero9, racine9, recette9, robot11 et robot12 ; balance8 joue dans `balance.js`, mode `carre` |
| `src/ateliers/mondes/repere.js`, `hasard.js`, `python.js` | les mondes du repère, du hasard et du python (9 décembre 2026) : tresor7, tresor11, tresor12, compas12, des11, sondage9, python7 et python12 ; sondage6 et sondage7 depuis le 14 décembre 2026 ; `suiteAuHasard` est dans `commun.js`. Le 14 décembre 2026 aussi, python3 et python4, du collège (modes `condition` et `tortue`, essais dans `python-college.test.js`) |
| `node_modules/matter-js` | le moteur physique (matter.js 0.20, MIT, 85 Ko) |

Pour les essais, l'élément racine de l'atelier porte `data-atelier`, écoute l'événement
`atelier-reussir` (le script `jouer_moule.py` s'en sert : il ne sait pas lancer un palet du
doigt) et affiche la position du premier corps dans `data-position`. Un vrai lancer est essayé
par `/home/molina/essai-college/atelier-pousser2.py` ; les cinq autres ateliers de l'île par
`ateliers-pousser.py` (le mur qui renvoie, l'arrêt sur la moquette, la corde, le choc) ; ceux
de « La chute » par `ateliers-chute.py` (le compteur, les pentes, le cerceau, le bateau, la
bouée) ; ceux de « Le ciel » par `ateliers-ciel.py` (les quatre tirs, la cible derrière la
Terre, la pomme éloignée et son compteur) ; ceux de « Le poids de l'air » par
`ateliers-air.py` (le marcheur qui s'enfonce ou passe, le tube soulevé, la sonde à 10 m, le
piston bloqué ou poussé, la seringue qui revient, le ballon à l'Everest, et les trois défis) ;
ceux de « Le chaud et le froid » par `ateliers-chaud.py` (la sonde à 5 cm après cinq minutes,
le cuivre et le bois, le soleil au soir avec le fer et les 100 kg d'eau, la molette à 120 °C,
−30 °C et −200 °C, la butée du fond, et les quatre défis) ; ceux du circuit, de l'aimant et de
l'optique par `ateliers-etincelle.py` (l'ampèremètre et la pointe rouge promenés tout autour de
la boucle, les douze défis réussis avec le bon réglage et ratés avec le mauvais, l'aimant poussé
lentement puis vite) ; ceux de la matière par `ateliers-matiere.py` (l'eau douce, l'alcool à
78 °C, le sel au fond, le soda, le ballon de Lavoisier, le cinquième de l'air, la croix de
Becquerel, la supernova, et les sept défis) ; ceux des Nombres par `ateliers-nombres.py` (les
vingt-trois défis, chacun raté au mauvais endroit puis réussi au bon) ; ceux de « La balance »
par `ateliers-balance.py` (les cinq défis ; pour la balance penchée, sauter d'un coup jusqu'à 4
sans passer sur 1, 2 et 3 rate, les essais n'étant pas marqués).

## 6. Ce que l'atelier ne fait pas encore

- De côté, pas de vraie bille qui roule (elle glisse, § 3 ter), pas de résistance de l'air
  réglée pour un parachutiste (`sol.frottement` freine, mais sans vitesse limite calibrée),
  pas de corps qui freine ou accélère (le bateau va à vitesse constante).
- Dans le monde de la pression, rien ne coule pour de vrai : le curseur ne va que sur son
  axe, les nombres sortent des formules (pas de fluide simulé), et le marcheur qui s'enfonce
  ne remonte pas (« Recommencer »). Pas de température dans la pression (la seringue et le
  ballon sont à température constante), pas de pression dans la chaleur : les deux mondes ne
  se parlent pas encore (la loi des gaz, au lycée, le demandera).
- Dans le monde de la chaleur, la barre est semi-infinie (le bout froid ne se réchauffe jamais
  par l'autre côté, et rien ne refroidit par l'air), les bacs ne perdent rien la nuit, et les
  molécules ne se cognent pas entre elles : elles traversent leurs voisines, seule leur
  vitesse dit la température.
- Dans le circuit, une seule boucle : pas d'embranchement (la loi des nœuds viendra avec un
  vrai établi à brancher soi-même), des lampes qui suivent la loi d'Ohm (une vraie lampe à
  filament freine plus quand elle chauffe), et la LED s'allume à 3 V tout rond (une vraie
  diode demande moins, mais un citron s'effondre dès qu'on lui demande du courant).
- Dans l'aimant, la boussole ne glisse que d'ouest en est ; le moteur est vu de dessus, sans
  balais ni bobinage dessinés ; la lampe de la bobine n'oppose aucune résistance au geste.
- Dans l'optique, une lentille mince parfaite (pas d'aberration, pas de couleurs) ; la loupe
  montre l'image vue par l'œil, pas l'œil lui-même.
- Dans la paillasse, la plaque règle une température qui suit son palier sans inertie de chauffe
  réaliste ; le vin est de l'eau et de l'alcool seulement ; la balance ignore la poussée de l'air
  sur le ballon gonflé (un gramme ou deux, en vrai) ; l'étoile monte d'un palier à l'autre sans
  durée de vie.
- Autour d'un astre, un seul astre : pas de Soleil et de Terre à la fois (les orbites de
  Kepler, au lycée, le demanderont), pas de deux corps qui s'attirent entre eux.
- Pas de ressort ni de corde libre entre deux corps, pas de levier : les poulies (§ 3 bis)
  sont un mécanisme à part, sans physique ; une vraie liaison viendra quand une île en aura
  besoin.
- Pas de 3D : pour une molécule ou une orbite, Blender fabrique le modèle (glTF, voir
  `/home/molina/blender/essai/`) et three.js le fait tourner sous le doigt. Blender 4.5
  tourne sur le serveur sans écran : 6 secondes pour exporter une bille et une règle.
- Les couleurs du canevas sont celles de `Figure.svelte`, recopiées : si la palette change,
  changer `COULEURS` dans `atelier.js`.
