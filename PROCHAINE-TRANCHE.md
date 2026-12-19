# PROCHAINE TRANCHE — P5 (fin) et l'île « Les charges »

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par
claude.ai le 19 décembre 2026, recopié par Jérôme à la racine du clone, puis « lis
PROCHAINE-TRANCHE.md et fais-le ». Ses bilans vont dans `journal/`.*

## Où on en est

`main` à `eb9c9ac` : P3 (algèbre et probabilités) est fusionnée (PR #92), Mon album et la
première page du parent aussi (PR #90, #91). **P5 n'est pas encore construite.** Cette tranche
la fait — mais pas telle que la liste de `PREMIERE.md` la posait.

## Deux changements de cadrage, avant de bâtir

1. **`pousser4` sort de la première.** C'est la **deuxième loi de Newton**. La décision 1 de
   `PREMIERE.md` (17/12) la **laisse en terminale**. On ne la construit donc pas ici.
2. **`aimant10` ne se construit pas sur l'île de l'aimant.** Le « champ électrique » n'est pas
   du magnétisme : il part sur une **île neuve, « Les charges »**, dans le même archipel
   (L'Étincelle). C'est le cœur de cette tranche.

Il reste donc de P5, pour la première : **`chaud9`** et **`circuit11`** (les sept autres
étapes de P5 ont été bâties pour la seconde). Plus l'île des charges et son **champ
électrique**. Trois cartes neuves en tout.

---

## Partie A — les deux étapes de P5 sur des îles existantes

### `chaud9` — « Le fouet qui chauffe l'eau » (le travail devient chaleur), monde « chaud »

```
{ t: "Le fouet qui chauffe l'eau", c: "Comprendre que travail et chaleur transfèrent la même énergie", v: "<forme libre au lycée sur Le chaud et le froid>",
  moule: "brique",
  resume: "Remuer, frotter, comprimer : un travail mécanique réchauffe un corps autant qu'une flamme. Chaleur et travail sont deux façons de transférer la même énergie.",
  adresse: "Une perceuse qui force fait fumer le bois, un frein de vélo chauffe dans la descente : le mouvement s'use en chaleur.",
  formule: "\\Delta U = W + Q",
  r: "Le travail et la chaleur sont deux transferts d'énergie. Un travail mécanique — frotter, remuer, comprimer — peut élever la température d'un corps, exactement comme un apport de chaleur. L'énergie interne varie de ce que le système reçoit : ΔU = W + Q. Rien ne se crée : le mouvement perdu se retrouve en chaleur.",
  p: "Bats de l'eau au fouet pendant une heure : elle tiédit, sans la moindre flamme. D'où lui vient cette chaleur ?",
  pastille: "[à vérifier] Vers 1845, James Joule mesure de combien un poids qui descend, en faisant tourner des palettes dans l'eau, la réchauffe : travail et chaleur se comptent dès lors dans la même monnaie." }
```
Atelier : le **monde « chaud »** existe. Un mode où l'on fournit du travail (remuer, comprimer)
et où la température monte, le compteur reliant le travail fourni à l'élévation. L'origine des
valeurs est dite dans la fiche.

### `circuit11` — « Le capteur » (le pont diviseur et les capteurs), monde « circuit »

```
{ t: "Le capteur", c: "Lire une grandeur physique comme une tension, par un pont diviseur", v: "<forme libre au lycée sur Le circuit>",
  moule: "brique",
  resume: "Deux résistances en série se partagent la tension. Si l'une varie avec la lumière ou la chaleur, la tension lue devient une mesure : c'est le pont diviseur, le cœur des capteurs.",
  adresse: "Le capteur de luminosité d'un téléphone, la sonde d'un four : une résistance qui change, lue comme une tension.",
  formule: "U_2 = U\\,\\dfrac{R_2}{R_1 + R_2}",
  r: "Dans un pont diviseur, deux dipôles en série se partagent la tension au prorata de leur résistance : U₂ = U × R₂ / (R₁ + R₂). Si R₂ dépend d'une grandeur — une photorésistance pour la lumière, une thermistance pour la température — la tension mesurée en dépend aussi : le capteur traduit cette grandeur en tension.",
  p: "Une résistance qui sent la nuit tomber, et la lampe du jardin s'allume seule. Qui lui a soufflé qu'il faisait sombre ?",
  pastille: "[à vérifier] La photorésistance au sulfure de cadmium, répandue au XXᵉ siècle, change de résistance avec la lumière : les premiers posemètres d'appareils photo s'en servaient pour mesurer l'éclairement." }
```
Atelier : le **monde « circuit »** existe (l'établi). Un mode « pont diviseur » : deux
résistances, dont une variable (lumière / chaleur), la tension au point milieu lue et traduite.

**Les formes d'humour** (`v`) : prends-en une qui n'est **pas déjà utilisée au lycée** sur
l'île concernée, comme en P3. Les deux cartes sont au **moule de la brique**, « Lycée ·
première », dessins au **cran 3** (deux couleurs, la mesure en pointillé violet).

---

## Partie B — l'île « Les charges » (la réorganisation de L'Étincelle)

### Le constat

Sur l'île **« L'aimant »** (*Magnétisme et induction*), trois étapes sont en réalité de
l'**électrostatique**, pas du magnétisme. Dans la carte des notions elles sont pourtant bien
dans le domaine **`electricite`** ; c'est le catalogue qui les a posées là, faute d'île dédiée.
L'archipel **L'Étincelle** n'a que deux îles : **Le circuit** (le courant) et **L'aimant**
(le magnétisme). On lui en ajoute une **troisième : « Les charges »** (l'électrostatique).

### La contrainte qui commande le geste

`aimant1` à `aimant8` sont **construites** (fiches dans `episodes/moule/contenus/aimant.js`) :
leurs clés sont **stables, peut-être déjà jouées** — **on ne les renomme pas**. En revanche
`aimant9` à `aimant12` ne sont **pas construites** (seuls leurs énoncés existent dans
`carte/iles/aimant.suite.js`). On ne touche donc qu'à la **queue non construite**.

### Le geste, pas à pas

1. **Dans `outils/ocean/sources/iles-physique.js`, île `aimant` (`etapes`)** : **retire** les
   deux entrées
   `["Les lignes invisibles", "le champ électrique", "L"]` (position 10) et
   `["La particule dans le couloir", "une charge dans un champ uniforme", "L"]` (position 11).
   L'aimant garde alors 10 étapes ; **« L'étincelle à distance » (les ondes électromagnétiques)
   remonte de la position 12 à la position 10** — à sa vraie place, juste après le
   transformateur. (Vérifie : l'île redevient du magnétisme pur, de l'électricité statique
   d'ouverture jusqu'aux ondes.)
2. **Dans `carte/iles/aimant.suite.js`** : les énoncés `aimant10` (la règle frottée) et
   `aimant11` (la particule dans le couloir) **partent** vers l'île des charges (voir plus
   bas). L'énoncé des ondes électromagnétiques, aujourd'hui sous la clé `aimant12`, **devient
   `aimant10`**. Il ne reste sur l'aimant que `aimant9` (transfo) et `aimant10` (ondes EM) en
   queue non construite. (`aimant11`, `aimant12` disparaissent.)
3. **Ajoute l'île `charges`** dans `iles-physique.js`, archipel `etincelle` :
   ```
   charges: { nom: "Les charges", arch: "etincelle", sym: "±", sous: "Électrostatique : charges et champ",
     idee: "Frotte un objet et il attire sans toucher : il porte des charges. Autour de chaque charge, l'espace n'est plus neutre — un champ y attend, prêt à pousser ou tirer la charge suivante. C'est l'autre moitié de l'électricité, celle d'avant le courant.",
     jeu: "Une table d'électrostatique : un bâton à frotter, des confettis, des charges + et − à poser, deux plaques à brancher. On saupoudre une poudre légère et les lignes du champ apparaissent.",
     fais: ["atelier", "Un atelier d'électrostatique : on pose des charges et on regarde les lignes du champ."],
     etapes: [
       ["Les lignes invisibles", "le champ électrique", "L"],            // charges1 — construite ici
       ["La force entre deux charges", "la loi de Coulomb", "<cycle de la notion>"],  // charges2 — à créer plus tard
       ["La particule dans le couloir", "une charge dans un champ uniforme", "<cycle de la notion>"]  // charges3 — terminale, pas construite ici
     ], hp: [["electric/elefie.html", "le champ électrique"], ["electric/charry.html", "la loi de Coulomb"]] }
   ```
   `charges1` reprend l'énoncé « la règle frottée » (ex-`aimant10`) ; `charges3` reprend « la
   particule dans le couloir » (ex-`aimant11`). **Place** l'île dans la boîte de L'Étincelle,
   quitte à agrandir un peu la boîte de l'archipel ; vérifie la carte **à la capture**.
4. **Refabrique** le catalogue (`outils/ocean/fabriquer.mjs`) — ne touche pas `catalogue.js` à
   la main.
5. **La carte des notions ne bouge pas** pour `champ-electrique` et `charge-champ-uniforme`
   (déjà domaine `electricite`). Ajoute la notion **`loi-de-coulomb`** si elle manque (c'était
   l'`aCreer` `aimant13` du parcours ; elle devient une étape de l'île des charges).
6. **Mets à jour le parcours `src/parcours/premiere-physique-chimie.js`** :
   - partout où `aimant10` désignait le champ électrique → **`charges1`** (dans `etapes:` et
     dans le **pont** « Deux champs, une même loi en 1/d²… », ligne ~137) ;
   - l'`aCreer` `aimant13` (notion `loi-de-coulomb`) → la clé **`charges2`** de l'île des
     charges ;
   - `controlerLesParcours()` doit rester à **0 défaut**.
7. **Filet de sécurité** : `git grep -nE "aimant1[0-2]"` sur `src` et `outils`, et corrige
   **chaque** reste (il ne doit plus y avoir de référence à l'ancien `aimant10`/`11`/`12` qui
   pointe vers l'électrostatique). Les commentaires de `episodes/moule/contenus/aimant.js` ne
   parlent que de `aimant1`–`aimant8` : rien à y changer.

### La carte du champ électrique (`charges1`, construite ici)

```
{ t: "Les lignes invisibles", c: "Décrire le champ électrique autour d'une charge, et entre deux plaques", v: "question",
  moule: "brique",
  resume: "Une charge modifie l'espace autour d'elle : en chaque point, une autre charge y sentirait une force. Ce champ se dessine par des lignes, sorties du +, rentrant dans le −.",
  adresse: "Un filtre à fumée, une photocopieuse, un vieil écran cathodique : partout des charges guidées par un champ électrique qu'on ne voit pas.",
  formule: "\\vec{E} = \\dfrac{\\vec{F}}{q}",
  r: "Autour d'une charge règne un champ électrique : une charge q qu'on y place subit une force F = qE. Le champ E ne dépend pas de q, mais du lieu ; on le représente par des lignes, sorties des charges positives, entrant dans les négatives. Entre deux plaques parallèles chargées, il est uniforme : des lignes parallèles, également serrées.",
  p: "Frotte une règle, approche-la de confettis : ils sautent sans qu'elle les touche. Qu'y a-t-il entre eux, dans le vide ?",
  pastille: "[à vérifier] En 1785, Charles-Augustin de Coulomb mesure la force entre deux charges avec une balance de torsion : elle décroît comme le carré de la distance, à l'image de la gravitation de Newton." }
```
Atelier : un **monde neuf « champ »** (l'île des charges est de famille `atelier`). Il peut
réutiliser le moteur de dessin du monde de l'aimant (la limaille → les lignes). Deux modes :
- **les lignes** : on pose une charge +, une −, ou les deux (dipôle) ; la poudre dessine les
  lignes ; un petit traceur de charge d'essai montre la force `F = qE` au point touché ;
- **les plaques** : deux plaques chargées, le champ uniforme entre elles, les lignes parallèles.
Le symbole de l'élément en romain si besoin ; l'origine des valeurs dite dans la fiche.

---

## L'essai et la vérification

- `npm run build` **d'abord**, puis les bancs Playwright (ils servent `dist/` tel quel).
- Un banc qui **ouvre l'île des charges** et joue `charges1` (le champ électrique) de bout en
  bout ; `brique.py` connaît les trois cartes neuves (chaud9, circuit11, charges1).
- **Vérifie la carte de l'océan à la capture** : L'Étincelle montre bien **trois** îles (le
  circuit, l'aimant, les charges) ; l'aimant ne parle plus de champ électrique ; les ondes
  électromagnétiques sont à leur place.
- `npm test` à la racine **au vert** (les trois suites), parcours de physique-chimie à **0
  défaut**.

## Les règles (rappel)

- Rien en ligne sans l'accord de Jérôme. Commentaires en français. Dater avec `git log`.
- **Clés jamais renommées pour ce qui est construit** : `aimant1`–`aimant8` **ne bougent
  pas**. On ne touche qu'à la queue non construite (`aimant9`–`aimant12`) et aux références
  internes (parcours, pont), mises à jour une par une.
- **Fichiers fabriqués** (`catalogue.js`, `cartes.js`, `figures.js`) : jamais à la main — on
  corrige la **source** (`outils/ocean/sources/…`) et on **refabrique**.
- Pastilles d'histoire marquées **[à vérifier]** : recoupe une source avant qu'elles entrent
  dans une carte. Symboles d'éléments en romain. Pas de score, de verrou, de chrono. Polices
  hors ligne.
- Une branche, un journal dans `journal/`, une PR.

## Le journal

Dans `journal/2026-12-20-charges-et-p5.md` (ou daté du jour) : les deux cartes de P5, l'île
des charges et son champ électrique, **le détail de la réorganisation** (ce qui a bougé sur
l'aimant, la renumérotation des ondes EM, les références mises à jour), l'état de `npm test` et
du contrôle des parcours. Mets `ARCHITECTURE.md` et `PREMIERE.md` à jour (l'île des charges, et
`pousser4` laissé en terminale). Et **tes questions** s'il en reste — notamment : faut-il
descendre `loi-de-coulomb` (charges2) et la construire bientôt, ou la laisser en préparation ?
