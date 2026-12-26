# TRANCHE FIGURES 3D — l'usine Blender en autonomie

> **En attente : gardée pour la V3** (décision de Jérôme, 23/12/2026). Ne pas lancer avant la fin de la V2.

*Écrit par claude.ai le 23/12/2026, depuis `main` à `bfabceb`. Premier pas de la V3, partie illustration. À lancer dans un **dossier de travail à part** : elle ne touche pas au jeu et tourne pendant que d'autres tranches avancent. « Lis TRANCHE-FIGURES-3D.md et fais-le ». Rien en ligne sans l'accord de Jérôme.*

## 1. Le but

Jérôme laisse le PC travailler et ne reste pas devant. À la fin, il ouvre **une planche d'images sur son téléphone** et dit lesquelles il garde. Aucune figure n'entre dans le jeu avant ce tri : l'intégration sera une tranche à part.

- On ne travaille que dans `blender/`, plus le journal. **Rien dans `jeu-physique/`, `olympiade/`, `commun/`.**
- Aucune carte nouvelle : une figure illustre une carte qui existe.

## 2. Ce qui mérite la 3D, et ce qui reste en 2D

Une figure passe en 3D si elle répond oui à l'une de ces questions :

1. **La profondeur fait partie de l'idée** : un solide, un axe penché, un champ dans l'espace.
2. **C'est un objet ou une machine** qu'on doit reconnaître et comprendre : le fouet de Joule, un moteur, un alambic.
3. **La matière ou la lumière porte le sens** : l'eau, le verre, le métal chauffé.

**Restent en 2D**, sans discussion : les courbes et les fonctions, le calcul, la géométrie plane, les vecteurs, les schémas électriques, les tracés de rayons à construire (rayon6, rayon7, rayon9), les couches électroniques, l'informatique et les réseaux. Un schéma plat y est plus juste et plus lisible.

**Trois sortes de sorties :**

| Sorte | Ce que c'est | Combien |
|---|---|---|
| **Image** | une image fixe | toutes les figures en ont une |
| **Boucle** | une animation courte, quand le mouvement est l'idée | 11 |
| **À tourner** | en plus, un modèle `.glb`, quand il faut faire le tour de l'objet | 8 |

Les huit « à tourner » sont les seules où l'interaction en 3D apprend quelque chose de plus. Les molécules le font déjà (`Molecule3D`) : on n'y touche pas. On prépare les `.glb` ; l'écran qui les montrera viendra à l'intégration.

## 3. Le catalogue

Numéros à la suite du kit (15 figures existantes). **Avant d'écrire une figure, lire la carte** (`jeu-physique/src/ocean/cartes.js`) et l'étape : la figure montre ce que la carte dit.

### Vague 0 — Refaire les figures qui existent, au format du jeu

Cinq scripts du kit servent déjà des cartes de l’océan, soit six images : 15 (`ciel2`), 06 (`chute3`), 12 en ses deux modes (`plein7`, `plein8`), 14 (`geants3`), 10 (`tri1`, `chaud7`). Les rendre au format du § 4. Elles règlent la lumière et le cadrage pour toute la suite.

### Vague 1 — Les machines

| N° | Carte | Ce qu'on doit voir | Exact | Sorties |
|---|---|---|---|---|
| 16 | `chaud9` | Le fouet de Joule : une masse descend, des palettes tournent dans l'eau d'une cuve ouverte par une coupe, un thermomètre | la descente entraîne la rotation, sans glissement | image, boucle |
| 17 | `chute5` | Une bille sur un plan incliné, ses places à intervalles de temps égaux | les distances 1, 4, 9, 16 | image, boucle |
| 18 | `air3` | Les hémisphères de Magdebourg, joints, avec leurs anneaux et les cordes tendues ; pas de chevaux | deux demi-sphères égales | image |
| 19 | `air7` | Le baromètre de Torricelli : un tube retourné dans une cuve de mercure, le vide au-dessus | 76 cm de mercure, à l'échelle du tube | image |
| 20 | `aimant7` | Un moteur à courant continu, écorché : aimant, bobine, collecteur, balais | le courant s'inverse deux fois par tour | image, boucle |
| 21 | `aimant8` | Un aimant qui va et vient dans une bobine, une lampe qui s'allume | la lampe suit la vitesse de l'aimant, pas sa place | image, boucle |
| 22 | `aimant2` | Les lignes de champ d'un aimant droit, tout autour, avec la limaille sur une plaque | des lignes calculées, du nord au sud dehors | image |
| 23 | `pousser8` | Une poulie fixe, puis une poulie mobile en plus : deux montages côte à côte | la charge monte deux fois moins que la corde tirée | image, boucle |
| 24 | `tri7` | La distillation : ballon, tête, réfrigérant, thermomètre, bécher | l'eau froide entre par le bas du réfrigérant | image |
| 25 | `rayon4` | Un prisme, un rayon blanc, l'éventail des couleurs | le violet plus dévié que le rouge ; l'écart est agrandi, le dire | image |

### Vague 2 — Le ciel et la Terre

| N° | Carte | Ce qu'on doit voir | Exact | Sorties |
|---|---|---|---|---|
| 26 | `ciel3` | La Terre en quatre places autour du Soleil, l'axe toujours parallèle à lui-même | 23,4° ; juin, le nord vers le Soleil | image, à tourner |
| 27 | `ciel5` | Le canon de Newton : trois tirs, le dernier fait le tour | des trajectoires calculées ; 8 km/s pour l'orbite | image, boucle |
| 28 | `ciel7` | Les deux bosses d'eau, la Lune, la Terre qui tourne dessous | une bosse de chaque côté ; hauteur exagérée, le dire | image |
| 29 | `ciel13` | L'éclipse de Soleil et l'éclipse de Lune, avec les cônes d'ombre et de pénombre | l'ordre des astres et la forme des cônes ; distances arrangées | image |
| 30 | `tresor3` | Le globe, quelques parallèles et méridiens, un point repéré par ses deux angles | les angles depuis l'équateur et Greenwich | image, à tourner |
| 31 | `aimant4` | La Terre et ses lignes de champ, une boussole à la surface | l'axe magnétique incliné ; le pôle magnétique du nord géographique est un pôle sud | image |
| 32 | `chute7` | Un bateau qui avance, une balle lâchée du haut du mât : le chemin vu du quai | la balle tombe au pied du mât ; une parabole vue du quai | image, boucle |

Pour les continents : le paquet npm `world-atlas` (Natural Earth, domaine public), simplifié. Installé dans `blender/`, hors du jeu.

### Vague 3 — Les solides et la géométrie dans l'espace

| N° | Carte | Ce qu'on doit voir | Exact | Sorties |
|---|---|---|---|---|
| 33 | `maquette1` | Un dé qui se déplie en patron | faces opposées : somme 7 | image, boucle, à tourner |
| 34 | `maquette4` | Un cornet qui se déroule en part de disque ; une pyramide à côté | l'arc égale le tour de la base | image, boucle, à tourner |
| 35 | `maquette5` | Un pavé et un cylindre tranchés, la section en couleur | les trois coupes de la carte | image, à tourner |
| 36 | `maquette3` | Une boîte de verre, une mouche en (3 ; 1 ; 2), ses trois chemins | les graduations | image, à tourner |
| 37 | `maquette6` | Un même solide et ses trois ombres sur trois murs | trois vues justes d'un seul objet | image |
| 38 | `plein5` | Une boîte qui se remplit de cubes, étage par étage | longueur × largeur × hauteur | image, boucle |
| 39 | `plein9` | Un cube et son double, puis un petit bonhomme et son géant de même forme | ×2, ×4, ×8 | image |
| 40 | `alternatif4`, `roue6` | Une flèche qui tourne et dont la pointe dessine une hélice ; son ombre sur un mur est la sinusoïde | l'ombre est exactement le sinus | image, boucle, à tourner |

### Vague 4 — La matière et la lumière

| N° | Carte | Ce qu'on doit voir | Exact | Sorties |
|---|---|---|---|---|
| 41 | `tableau9` | Le cristal de sel, un ion et ses six voisins mis en avant | l'alternance, le rapport des rayons Na⁺ et Cl⁻ | image, à tourner |
| 42 | `douzaine8` | Le montage du titrage : burette, support, erlenmeyer sur agitateur, une goutte | la burette au-dessus du col, les graduations | image |
| 43 | `rouille3` | La pile au citron : lame de zinc, lame de cuivre, fil, voltmètre | les électrons vont du zinc au cuivre par le fil | image |
| 44 | `paquet10` | Un câble sous-marin écorché, couche par couche | la fibre au centre, l'armure dehors | image |
| 45 | `rayon10` | Une fibre courbée, la lumière qui y rebondit | chaque angle au-dessus de 42° | image |
| 46 | `rayon14` | L'œil en coupe : cornée, pupille, cristallin, rétine, l'image renversée | 17 mm du cristallin à la rétine | image |
| 47 | `geants1` | L'échiquier et ses tas de grains, dont les premiers doublent | le compte exact des dix premières cases | image |

**32 figures neuves, 6 images à refaire.** L'ordre des vagues est l'ordre de travail : si le temps manque, les plus utiles sont faites.

## 4. Le style, le même partout

- **Une figure, une idée.** Trois couleurs d'accent au plus, prises dans la palette de `commun/atelier.py`. L'objet important se détache en moins d'une seconde, même en petit.
- **Une maquette soignée**, pas une photo : formes simples, matières propres, lumière douce, ombre légère. Le vrai verre et la vraie eau, là où ils portent l'idée (`--moteur cycles`).
- **1280 × 800** (le format du dessin des cartes, 16 : 10), fond transparent, marge de 6 %. La figure doit rester lisible sur crème et sur sombre.
- **Aucun texte dans l'image** : les mots seront posés par le jeu, pour rester lisibles, traduisibles et lus à voix haute. La figure rend la **place des légendes** dans un petit fichier (`{ "legende": "la masse", "x": 0.21, "y": 0.64 }`), calculée depuis la caméra.
- **En tête de chaque script** : « ce qui est exact » et « ce qui est arrangé », comme aujourd'hui.
- **Pas** de personnage connu, de marque, ni de copie d'une gravure ou d'une photo.

## 5. L'usine : une file qui tourne seule

**a. `blender/figures.json`** : la file. Pour chaque figure : numéro, script, carte, sorties, options, état (`a-faire`, `faite`, `a-revoir`).

**b. `blender/fabriquer.py`**, lancé par le Python 3.12 ordinaire :

- **un Blender par figure** : si l'une plante, les autres continuent ;
- **un délai maximal** par rendu (20 minutes pour une image, 90 pour une boucle), puis on arrête **ce** Blender et on passe ;
- **reprise** : une figure dont le script et les options n'ont pas changé (empreinte) n'est pas refaite. Après une coupure, relancer la commande suffit ;
- **un journal** `rendus/file.log` et un bilan : durée, taille, erreur ;
- ensuite, conversion en WebP (Pillow pour les images, ffmpeg pour les boucles), et contrôle des tailles : 120 Ko pour une image, 1 Mo pour une boucle, 1,5 Mo pour un `.glb`. Au-dessus, on baisse la qualité, puis les images par seconde, puis on marque `a-revoir`.

**c. La planche, `blender/planche/LISEZ-MOI.md`** : une page que GitHub affiche sur un téléphone. Pour chaque figure : le numéro, le titre de la carte, l'aperçu (WebP, 800 px, 60 Ko au plus), les sorties, ce qui est arrangé, et une ligne « mon avis » de Claude Code. **Les aperçus sont dans git ; les rendus en pleine taille, les boucles et les `.glb` n'y sont pas** : ils restent sur le PC et se refabriquent. Pour une boucle, la planche montre quatre instants côte à côte.

## 6. La méthode, figure par figure

1. Lire la carte et l'étape. Écrire le script au moule du kit (`construire`, `poser`), avec les lois dans `commun/physique.py` et leurs essais.
2. Les essais sans Blender (`faux_bpy`) : verts.
3. Un brouillon (`--essai`), puis **regarder l'image** et répondre à quatre questions : l'idée se voit-elle sans légende ? Est-ce exact ? Est-ce beau ? Est-ce lisible à 200 px de large ?
4. Corriger. **Trois essais au plus.** Au-delà, marquer `a-revoir`, noter ce qui coince, passer à la suivante.
5. Le rendu final, la conversion, la planche, un commit.

Pour une boucle : quatre instants d'abord, la boucle entière seulement quand ils sont bons. **La durée des boucles n'a jamais été mesurée sur ce PC** : mesurer sur la 17, et si une boucle dépasse 90 minutes, passer à 640 × 400 ou à 12 images par seconde, et le dire.

Pour un `.glb` : le relire avec Three.js 0.187 (une page de contrôle dans `blender/`, comme l'explorateur de l'île) et en prendre une capture. Un modèle illisible par Three.js est `a-revoir`.

## 7. Travailler sans Jérôme

- **L'amorçage, pendant qu'il est encore là.** Dans les premières minutes, lancer une fois **chaque sorte de commande** dont la suite aura besoin : Blender en batch, Python 3.12, pip et npm dans `blender/`, ffmpeg, `git commit`, `git push`, `gh pr create`. Il accorde les autorisations à ce moment-là. Puis faire la vague 0 et la figure 17 en entier, dire « l'amorçage est bon, tu peux partir », et continuer sans attendre de réponse.
- **Une question ne bloque jamais** : prendre le choix le plus simple, le noter au journal, continuer.
- **Ce qui arrête vraiment** : Blender ne démarre plus, le disque a moins de 10 Go libres, ou trois figures de suite plantent pour la même raison. Écrire le journal, pousser, s'arrêter.
- **Pousser à la fin de chaque vague**, avec le journal à jour. À la fin de la vague 1, ouvrir la PR (« Figures 3D : la planche à trier »). La veille GitHub prévient alors Jérôme sur son téléphone, et la planche s'ouvre depuis la branche.
- **Ne rien installer** hors de pip et npm. Ne pas toucher aux réglages de Windows.
- **La carte graphique est partagée** : un seul rendu à la fois.

## 8. La vérification

Les essais du kit verts, anciens et neufs ; chaque figure a son en-tête, ses essais de lois et sa ligne dans la planche ; la fin d'une boucle retombe sur son début ; `git diff --stat main` ne montre que `blender/` et `journal/` ; les aperçus pèsent moins de 3 Mo en tout ; `npm test` à la racine reste vert.

## 9. Le journal

`journal/2026-12-??-figures-3d.md`, mis à jour à chaque vague : les figures faites, à revoir et pourquoi ; les durées de rendu (image, boucle) ; les choix pris seul ; et une rubrique « Questions à Jérôme », courte.

## 10. Après

Jérôme trie sur la planche : je garde, je change (quoi), je jette. claude.ai écrit alors la tranche d'intégration : où la figure se montre (la carte garde son dessin plat, plus lisible en petit ; la figure 3D vient dans l'étape et dans la carte agrandie), les légendes, le lecteur des modèles à tourner, et le poids dans la copie hors ligne.
