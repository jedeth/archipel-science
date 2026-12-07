# Zone « Chimiodex » — le jeu de cartes de chimie, sur écran et en carton

Ce document complète `CADRAGE.md`, `LIGNE-CHIMIE-EAU.md` et `CONNAISSANCES-ET-MEMOIRE.md` (section 5.5, la boîte à cartes). Rédigé le 25 novembre 2026.
État : **proposition, à valider par Jérôme**. Aucun code.

> **Note du 07/12/2026** : le Chimiodex est codé et en ligne (étapes 1 à 4, île du labo, 49 cartes) ; les questions du § 9 restent ouvertes. État d'ensemble : `ETAT-DE-LA-PLATEFORME.md`.


---

## 1. D'où vient cette zone

Jérôme a créé sur claude.ai, en novembre 2026, le **Chimiodex** : une famille de jeux de cartes façon Pokémon (chimie, physique et maths de lycée, jeux Junior CE2-CM1), avec son générateur de planches à imprimer. L'archive et le générateur sont dans `/opt/algebre/docs/Chimiodex` et `/opt/algebre/docs/generateur-chimiodex` sur le serveur ; ils ne sont pas dans ce dépôt.

Décisions de Jérôme du 25 novembre :

- on commence avec **quatre éléments : C, H, O, N** ;
- le joueur **commence avec les éléments simples**, **gagne les molécules en réussissant le bilan stœchiométrique**, et **accède aux réactions** de proche en proche ;
- les cartes doivent pouvoir **se jouer** et **se voir** en numérique ;
- le joueur répond en **écrivant la formule** ; en bonus, la molécule trouvée se montre **en 3D** et l'on peut tourner autour.

Ce document fait trois choses : il relève ce que l'archive contient déjà pour C, H, O, N (section 2), il propose les règles du jeu, communes à la table et à l'écran (sections 3 à 5), et il dit ce qu'il faudrait construire (sections 6 à 8).

## 2. Ce que l'archive contient déjà pour C, H, O, N

Tout ce qui suit est lu sur les cartes de l'archive (dossier `8-Canevas-artifact`, série `RV2` et `Mol`). Rien n'est inventé ici ; ce qui est proposé en plus est signalé.

### 2.1 Les quatre lignées d'éléments (16 cartes)

Chaque élément a quatre cartes : **Base**, **Niveau 1** (Lewis), **Niveau 2** (géométrie), **Légendaire**. Chaque carte porte le nombre de **gants** de l'élément, c'est-à-dire de liaisons qu'il peut donner : H 1, O 2, N 3, C 4. Ce sont les « trous » des boules de la paillasse de la ligne de l'eau (`lib/paillasse.js`), sous un autre nom.

| Élément | Nom de code | Ce que révèle le Niveau 1 | Pourquoi ça compte pour le jeu |
|---|---|---|---|
| Hydrogène | Hydropiou → Protonnerre → Pontacroche → Arc-en-cielix | la règle du duet : 2 électrons, une seule liaison | H ne tient jamais plus d'un associé |
| Oxygène | lignée Oxygène | « coup double » : la liaison double | sans elle, pas de O₂ ni de CO₂ |
| Carbone | lignée Carbone | « double pacte » | CO₂ demande deux doubles liaisons |
| Azote | lignée Azote | « triple verrou » | N₂ demande la liaison triple |

### 2.2 Les neuf molécules de départ

Chaque carte Molécule porte une **recette** (les atomes qu'il faut), une **condition** (la carte de lignée qui doit être révélée) et des **points**, définis sur la carte comme le nombre de **doublets liants**.

| Molécule | Recette | Condition | Points |
|---|---|---|---|
| H₂ | H × 2 | aucune | 1 |
| O₂ | O × 2 | Oxygène niveau 1 | 2 |
| N₂ | N × 2 | Azote niveau 1 | 3 |
| H₂O | H × 2, O × 1 | aucune | 2 |
| NH₃ | N × 1, H × 3 | aucune | 3 |
| CH₄ | C × 1, H × 4 | aucune | 4 |
| CO₂ | C × 1, O × 2 | Carbone niveau 1 | 4 |
| CH₃OH | C × 1, H × 4, O × 1 | aucune | 5 |
| C₂H₆ | C × 2, H × 6 | aucune | 7 |

Trois molécules ont en plus une **lignée d'évolution** à trois niveaux (série `MolL`) : l'eau (coudée 104,5°, polaire, vibrations infrarouges), le méthane et le dioxyde de carbone. Ces cartes donnent la **géométrie** : c'est ce qu'il faut pour la 3D.

### 2.3 Les neuf réactions

Chaque carte Réaction porte l'équation, une **condition**, une **durée** en tours, et un **bilan en cartes Énergie** (gain ou coût).

| Réaction | Équation | Condition | Énergie | Durée |
|---|---|---|---|---|
| Combustion de l'hydrogène | 2 H₂ + O₂ → 2 H₂O | Chaleur | +2 | instantanée |
| Combustion du méthane | CH₄ + 2 O₂ → CO₂ + 2 H₂O | Chaleur | +3 | instantanée |
| Combustion du méthanol | 2 CH₃OH + 3 O₂ → 2 CO₂ + 4 H₂O | Chaleur | +5 | instantanée |
| Combustion de l'éthane | 2 C₂H₆ + 7 O₂ → 4 CO₂ + 6 H₂O | Chaleur | +10 | instantanée |
| Électrolyse de l'eau | 2 H₂O → 2 H₂ + O₂ | Électricité × 2 | −2 | 2 tours |
| Synthèse de l'ammoniac (Haber) | N₂ + 3 H₂ → 2 NH₃ | catalyseur Fer | −1 | 2 tours |
| Réaction de Sabatier | CO₂ + 4 H₂ → CH₄ + 2 H₂O | catalyseur Nickel | +1 | 2 tours |
| Méthanol vert | CO₂ + 3 H₂ → CH₃OH + H₂O | catalyseur Cuivre | −1 | 3 tours |
| Photosynthèse (« la légendaire ») | 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂ | Lumière × 3 | −6 | 4 tours |

Le verso de chaque réaction porte la **règle de Lavoisier** : « compte les atomes des deux côtés : ils doivent correspondre exactement. Sinon, la réaction est refusée. » C'est la règle que Jérôme veut au centre du jeu.

### 2.4 Les cartes Système : trois énergies, trois catalyseurs

| Carte | Se gagne | Sert à | Règle écrite sur la carte |
|---|---|---|---|
| Chaleur, « l'étincelle » | en brûlant | allumer une combustion ; accélérer une réaction d'un tour | obligatoire pour toute combustion |
| Électricité, « le démonteur » | par la pioche | l'électrolyse (2 cartes) | la Chaleur ne remplace pas l'Électricité : chauffer de l'eau ne la décompose pas |
| Lumière, « la gratuite » | par la pioche | la photosynthèse (3 cartes) | aussi la substitution CH₄ → CH₃Cl, hors périmètre C, H, O, N |
| Fer, « le brise-verrou » | — | Haber | toujours rendu après usage |
| Nickel, « le recycleur spatial » | — | Sabatier | toujours rendu |
| Cuivre, « le transformiste » | — | méthanol vert | toujours rendu |

La façon de gagner les catalyseurs n'est pas écrite sur les cartes : c'est une décision à prendre (section 9).

### 2.5 Une observation nouvelle : les points se conservent

Les points d'une molécule sont ses doublets liants. Dans **chacune des neuf réactions**, la somme des points des réactifs est égale à celle des produits : 8 = 8 pour la combustion du méthane, 6 = 6 pour Haber, 36 = 36 pour la photosynthèse. Ce n'est pas un hasard : chaque atome engage tous ses gants dans une molécule, donc le nombre de doublets vaut la moitié de la somme des gants, et les atomes se conservent.

Le jeu peut s'en servir : **un bilan juste conserve les points**. C'est une seconde vérification, plus rapide que de compter chaque élément, et elle dit la même chose que Lavoisier dans un autre langage. Le verso des cartes le dit déjà à sa manière : « les points en jeu, eux, ne changent pas : les atomes se conservent. »

## 3. Les règles du jeu, communes à la table et à l'écran

Principe : **une seule règle**, jouable avec les cartes en carton et reprise telle quelle par l'écran. Ce que l'écran ajoute (la 3D, la saisie, la vérification automatique) ne change pas la règle.

### 3.1 Ce que le joueur a devant lui

- Son **laboratoire** : des cartes Élément, puis les Molécules gagnées, les Énergies et les Catalyseurs.
- Le **Chimiodex** : la collection, c'est-à-dire la liste de toutes les cartes du jeu, celles qu'il a gagnées à l'endroit, les autres face cachée. Le nom dit la règle : comme un Pokédex, on cherche à le remplir.

### 3.2 Le départ

Le joueur reçoit les quatre cartes **Base** (H, O, C, N) et une carte **Chaleur** (l'étincelle de départ : sans elle, aucune combustion ne pourrait jamais commencer, puisque la Chaleur se gagne en brûlant). Il ne possède aucune molécule.

### 3.3 Gagner une molécule : l'assemblage

Le jeu pose des cartes Élément : deux O ; puis deux H et un O ; puis un C et quatre H. Le joueur **écrit la formule** de la molécule que ces atomes forment en engageant tous leurs gants.

- Juste : la carte Molécule est **gagnée**, elle entre dans le laboratoire et dans le Chimiodex. Sur écran, elle se révèle et son modèle apparaît en 3D.
- Faux : rien n'est perdu (règle absolue du projet). Sur écran, la paillasse s'ouvre et le joueur accroche les boules jusqu'à ce qu'il ne reste plus de trou ; en carton, le verso de la carte Molécule le lui montre. (Fait le 27 novembre, par un bouton sous l'explication : voir « Où l'on en est », section 8.)
- **« Aucune molécule »** est une réponse possible, et juste quand des gants restent libres : un H et un O ne font pas une molécule stable, un C et deux H non plus. Le jeu le dit avec les gants qui restent en l'air.

Les **conditions** des recettes sont la mécanique de progression des lignées : O₂ ne peut être assemblé qu'après la carte Oxygène niveau 1, qui révèle la liaison double. Le joueur gagne une carte de lignée en répondant à une question de son verso (section 3.6).

### 3.4 Gagner une réaction : le bilan

Le jeu pose des cartes Molécule du laboratoire et la condition : CH₄, deux O₂ et une Chaleur. Le joueur **écrit les produits avec leurs coefficients**.

- Le jeu applique la règle de Lavoisier : il compte les atomes de chaque élément des deux côtés. Les points se conservent aussi (2.5).
- Juste : la carte Réaction est gagnée, les produits entrent dans le laboratoire, le bilan en Énergie s'applique : une combustion rapporte des Chaleurs, une électrolyse en coûte.
- Faux : le jeu ne donne pas la réponse. Il montre le compte d'atomes, élément par élément, comme le bilan de C1 et C3, et laisse corriger.

Les réactions se présentent dans l'ordre où le laboratoire le permet : il faut posséder les réactifs et la condition. C'est le **déblocage de proche en proche** que demande Jérôme.

### 3.5 Les deux sens d'une réaction

Le jeu peut aussi poser les **produits** et demander les réactifs : « de l'eau, et deux Électricités : qu'est-ce qu'on obtient ? » C'est l'électrolyse, celle de l'épisode C1. Même règle, même vérification.

### 3.6 Les questions de verso

Les cartes de lignée (Niveau 1, Niveau 2, Légendaire) et les catalyseurs se gagnent par une **question tirée du verso** d'une carte déjà possédée : « pourquoi l'eau est-elle coudée ? », « qu'est-ce qui ouvre le triple verrou de l'azote ? ». C'est le mode révision, et c'est lui qui fournit les ressources du jeu : savoir, c'est débloquer. Sur écran, c'est aussi la **boîte à cartes** de `CONNAISSANCES-ET-MEMOIRE.md` 5.5, avec ses quatre cases d'espacement.

### 3.7 La fin

Le Chimiodex C, H, O, N compte 16 cartes d'éléments, 9 molécules, 9 molécules en évolution, 9 réactions, 6 cartes Système. Il n'y a pas de perdant : le jeu se termine quand la **photosynthèse**, la légendaire, est réussie, ou quand le joueur décide de s'arrêter. Rien n'est jamais reverrouillé.

## 4. Un parcours type

| Étape | Ce que le jeu pose | Ce que le joueur gagne |
|---|---|---|
| 1 | H, H | H₂ (1 point) |
| 2 | H, H, O | H₂O |
| 3 | N, H, H, H | NH₃ |
| 4 | C, H, H, H, H | CH₄ |
| 5 | question de verso sur l'Oxygène | Oxygène niveau 1 : la liaison double |
| 6 | O, O | O₂ |
| 7 | 2 H₂, O₂, Chaleur | combustion de l'hydrogène : 2 H₂O, +2 Chaleurs |
| 8 | question de verso sur le Carbone | Carbone niveau 1 |
| 9 | C, O, O | CO₂ |
| 10 | CH₄, 2 O₂, Chaleur | combustion du méthane : CO₂ + 2 H₂O, +3 Chaleurs |
| 11 | 2 H₂O, Électricité × 2 | électrolyse : 2 H₂ + O₂ |
| 12 | question de verso | catalyseur Nickel |
| 13 | CO₂, 4 H₂, Nickel | Sabatier : CH₄ + 2 H₂O, la réaction de la station spatiale |
| … | | Haber, méthanol, éthane |
| fin | 6 CO₂, 6 H₂O, Lumière × 3 | la photosynthèse |

Ce parcours croise la ligne de l'eau : l'électrolyse est C1, la combustion de l'hydrogène est C2 et C3, la formule de l'eau est C4. Les cartes peuvent porter l'épisode d'où elles viennent, comme le prévoit la boîte à cartes.

## 5. Ce que l'écran ajoute

### 5.1 La saisie de la formule

Pas d'éditeur riche : une saisie qui **se met en forme toute seule**. Le joueur tape `CH4 + 2 O2 -> CO2 + 2 H2O` et voit, à mesure, CH₄ + 2 O₂ → CO₂ + 2 H₂O. Deux règles : un chiffre qui suit un symbole est un indice ; un chiffre qui précède une formule est un coefficient. Sur téléphone, des **tuiles** (C, H, O, N, chiffres, +, →) remplacent le clavier. L'analyse du texte et le compte des atomes se font en logique pure, testée sans navigateur, comme tout le reste du jeu.

Pas de QCM : le joueur écrit, conformément au cadrage.

### 5.2 La 3D

> **Mise à jour du 27 novembre.** La 3D des cartes est faite, mais en SVG et sans three.js : voir « Où l'on en est », section 8. Le texte ci-dessous est le plan d'origine.

La paillasse de la ligne de l'eau dessine déjà les boules de H, O, C, N et leurs liaisons simples et doubles en three.js. Il lui manque deux choses :

- des **coordonnées** par molécule, pour que la forme soit juste : eau coudée à 104,5°, méthane tétraédrique, ammoniac pyramidal, CO₂ linéaire, éthane avec sa liaison C–C libre en rotation, méthanol. Ce sont les angles des cartes `MolL` ;
- la **liaison triple** de N₂, absente de la paillasse aujourd'hui.

Une quinzaine de molécules suffit pour tout le Chimiodex C, H, O, N, glucose compris. Pas de bibliothèque de chimie à ajouter : rien ne vient d'un serveur, rien n'est téléchargé, conformément à la règle « zéro dépendance ».

### 5.3 La carte sur écran

Un composant Carte, recto et verso, à partir des gabarits du générateur (`modeles/lycee-recto.html`, `lycee-verso.html`) : même mise en page, mêmes polices, mêmes couleurs que les cartes imprimées. On touche la carte, elle se retourne. KaTeX est déjà dans le jeu pour les formules.

## 6. Les données : une seule source

`CONNAISSANCES-ET-MEMOIRE.md` 5.5 demande **un seul fichier d'où sortent les cartes de l'écran et les planches à imprimer**. Le format est celui du générateur, en YAML, avec un bloc `chimie` en plus que le générateur ignore et que le jeu lit :

```yaml
- id: h2o
  nom: "EAU"
  sous_titre: "LA BRAQUEUSE ET SES DEUX BOXEURS"
  stats: [[MASSE MOLAIRE, "18,02 g/mol"], [À 20 °C, Liquide], [ÉBULLITION, "100 °C"]]
  capacites: [...]
  verso: {...}
  chimie:
    formule: H2O
    atomes: {H: 2, O: 1}
    points: 2
    condition: null
    geometrie:                      # positions des atomes, en ångströms
      - {element: O, x: 0, y: 0, z: 0}
      - {element: H, x: 0.757, y: 0.586, z: 0}
      - {element: H, x: -0.757, y: 0.586, z: 0}
    liaisons: [[0, 1, 1], [0, 2, 1]]
    episode: c4
```

Pour une réaction : `reactifs`, `produits`, `condition`, `energie`, `duree`. Pour un élément : `symbole`, `numero`, `gants`, `niveau`, `revele` (ce que la carte débloque : « liaison double »).

Les 804 cartes HTML de l'archive sont mises en page à la main, pas en données : leur passage en YAML est un travail d'extraction, en grande partie automatisable parce que leur structure est régulière. Pour C, H, O, N, cela représente 49 cartes.

## 7. Où vit la zone

Dans ce dépôt, comme une zone de la carte : elle réutilise la paillasse, le bilan des atomes, KaTeX, le carnet du parcours. Sur la carte, elle se place à côté de la ligne de l'eau, avec une jonction depuis C4 (« pourquoi H₂O et pas HO ? » est la première question de l'assembleur).

Le générateur Python reste où il est, sur le serveur, pour imprimer les planches à partir du même YAML. Il a été vérifié le 25 novembre : exemples lycée et junior, et réimpression de cartes de l'archive avec les polices locales.

## 8. Ordre de construction proposé

1. **Les données** C, H, O, N en YAML (49 cartes), avec le bloc `chimie`, et la vérification que le générateur les imprime.
2. **La saisie de formule** et son analyseur (logique pure, tests).
3. **Le composant Carte** et le Chimiodex (la collection).
4. **L'assembleur** : atomes → molécule, avec la 3D.
5. **Le réacteur** : molécules → réaction, avec le bilan.
6. **Les questions de verso** et la boîte à cartes.

Chaque étape est jouable seule. Aucune n'est commencée sans feu vert.

### Où l'on en est (27 novembre 2026)

- **Étape 1, faite** (25 novembre) : `chimiodex/donnees/`, 49 cartes, avec `extraire.py` et `verifier.py`.
- **Étape 2, faite** (26 novembre) : l'analyseur `jeu-physique/src/lib/formule-chimique.js`, les règles `src/lib/chimiodex.js`, les tuiles `src/composants/SaisieFormule.svelte`. Pour être jouable seule, l'étape a son écran, **l'atelier des formules** (`src/episodes/labo/`, adresse `#labo`) : dix-neuf défis dans l'ordre du sentier de l'île, sans cartes à collectionner ni 3D. Depuis le 26 novembre au soir, on y entre par l'île du laboratoire (voir plus bas).
- **Étape 3, faite** (26 novembre) : la carte et la collection.
  - **La carte**, `src/composants/CarteChimiodex.svelte` : recto et verso d'après les gabarits du générateur, mêmes polices (Bangers et Atkinson Hyperlegible, rangées dans `src/polices/`, rien n'est demandé à Internet), mêmes couleurs, les 49 dessins de `chimiodex/illustrations/`. On la touche, elle se retourne ; un bouton fait la même chose pour le clavier. `src/lib/chimiodex-cartes.js` prépare ce que chaque face affiche, `src/lib/chimiodex-illustrations.js` va chercher le dessin.
  - **La collection**, `src/lib/chimiodex-collection.js` : cinq cartes au départ (règle 3.2), une de plus à chaque molécule assemblée ou réaction équilibrée, gardée dans la mémoire du navigateur.
  - **L'album**, `src/episodes/labo/Album.svelte` : les 49 cartes rangées par familles, les cartes gagnées à l'endroit, les autres face cachée avec un « ? ». On l'ouvre par le bouton « Chimiodex 6 / 49 » de l'atelier, à la fin, ou par le même bouton posé sur la carte du jeu.
  - **Dans l'atelier**, un défi réussi montre maintenant la vraie carte gagnée, à la place du panneau de l'étape 2.
  - Deux adresses pour le développement : `#labo-album` ouvre l'album du joueur, `#labo-cartes` montre les 49 cartes à l'endroit sans rien donner au joueur.
- **L'île du laboratoire, faite** (26 novembre, hors numérotation) : l'atelier et l'album sont sur la carte du jeu.
  - **L'île**, dans `src/carte/` : mauve, dix-huit étapes, une par carte à gagner (neuf molécules, neuf réactions), avec la fusée, l'usine et la serre. Quatre réactions sont de courts embranchements, parce qu'elles ne débloquent rien : le décollage, le démontage, le carburant de course, le gros coup. Les titres et les résumés ne donnent ni le nom de la molécule ni sa formule.
  - **Le lien avec l'atelier**, `src/carte/laboratoire.js` : toucher une étape ouvre l'atelier au défi de sa carte. L'étape devient dorée quand le joueur **possède la carte**. Il n'y a donc qu'un seul compte, la collection : la carte du jeu ne tient pas de second carnet pour cette île.
  - **Le piège** H + O n'a pas d'étape, puisqu'il ne donne pas de carte. On le rencontre en enchaînant « Défi suivant » après la troisième étape. À partir de la quatrième, l'étape n est donc le défi n + 1.
  - **Trois lanternes** vers les autres îles : le décollage avec l'épisode C2, le démontage avec C1, le double pacte avec la liaison-ressort de l'épisode 7.
  - **Le bouton « Chimiodex 6 / 49 »** est sur la carte, près du nom de l'île, et dans la liste sous la ligne du laboratoire. Il ouvre l'album.
  - **« Effacer le parcours »**, dans la liste, rend aussi le Chimiodex à ses cinq cartes de départ. La confirmation le dit.
  - L'atelier n'est plus sous « À l'essai ». Ses pastilles sont pleines pour les cartes possédées, et rejouer une ancienne étape ne fait plus reculer l'avancée retenue.
  - Sur un écran large, la carte s'est élargie pour loger l'île à droite : l'image est plus basse qu'avant, la mer continue dessous.
- **Étape 4, première moitié faite** (27 novembre) : **la molécule en 3D dans le cadre de la carte.**
  - **Ce que voit le joueur.** Sur l'écran, le cadre de l'illustration d'une carte de molécule montre la molécule en boules et bâtons. Elle tourne doucement. Un doigt qui glisse dessus, la souris ou les flèches du clavier la font tourner à la main, et elle cesse alors de tourner seule. Une étiquette « Tourne-moi ! », dans le coin du cadre, s'en va au premier geste.
  - **Les formes sont justes** : eau coudée, méthane en tétraèdre, ammoniac en pyramide, CO₂ en ligne, liaison double de O₂, liaison triple de N₂. Elles viennent des coordonnées déjà écrites dans `chimiodex/donnees/molecules.yaml` (`chimie.geometrie`, `chimie.liaisons`). Rien n'a été ajouté aux données.
  - **Un bouton sous la carte**, « Voir le dessin de la carte », repasse au dessin de la carte imprimée, et « Voir la molécule en 3D » en revient. Il est sous la carte et non dans le cadre : dans le cadre, il aurait caché les légendes écrites dans les coins de certains dessins.
  - **Les neuf cartes Molécule s'ouvrent sur la 3D. Les neuf cartes de lignée s'ouvrent sur leur dessin**, parce que ce dessin porte ce que le niveau révèle (l'angle, les charges, les vibrations). Leur bouton montre la 3D de la molécule de base.
  - **La carte imprimée ne change pas.** Le générateur n'est pas touché.
  - **Sans three.js**, contrairement à ce que prévoyait la section 5.2. Une molécule de huit atomes au plus se dessine très bien en SVG : on tourne les points, on les projette, on dessine du plus loin au plus près. C'est net à toutes les tailles, cela marche sans carte graphique, et le morceau de 188 Ko de three.js n'est pas chargé pour ouvrir une carte. Les calculs sont dans `src/lib/molecule-3d.js` (logique pure, testée), le dessin et le doigt dans `src/composants/Molecule3D.svelte`.
  - **Qui a demandé « moins d'animations »** à son appareil voit la molécule immobile ; elle tourne toujours à la main.
- **Étape 4, seconde moitié faite** (27 novembre) : **la paillasse des gants.**
  - **Quand elle s'ouvre.** Après une réponse fausse à un défi d'assemblage, un bouton « Essayer sur la paillasse » apparaît sous l'explication. La paillasse prend alors la place de la table et des tuiles. La formule écrite n'est pas effacée : rien n'est perdu.
  - **Ce qu'on y fait.** Les atomes du défi sont posés, chacun avec ses gants libres dessinés en points dorés au bout d'un bras. On touche un atome, puis un autre : ils se serrent la main, les boules glissent l'une vers l'autre. Les deux mêmes une deuxième fois : liaison double. Une troisième : liaison triple. Toucher une liaison lâche une main. « Tout décrocher » repart de zéro.
  - **Ce qu'elle dit.** Elle compte les gants libres. Quand il n'en reste aucun et que tous les atomes se tiennent, le cadre passe au doré : « c'est une molécule ». Quand il reste des gants et plus personne à qui les donner, ils sont cerclés de rouge : « il reste un gant en l'air ». C'est ainsi que le piège H + O se voit. Quand les atomes forment deux groupes séparés, elle le dit aussi.
  - **Ce qu'elle ne fait pas : répondre à la place du joueur.** Elle ne donne ni le nom ni la formule, et ne valide pas le défi. Le joueur revient à sa formule et l'écrit avec les tuiles. Sous sa formule, l'explication redit ce que la paillasse a montré : « ils forment bien une molécule », ou « il restait un gant en l'air […] réponds "aucune" ».
  - **Elle se souvient** de ce qui est accroché tant qu'on reste sur le même défi. Un nouveau défi repart d'une paillasse neuve.
  - **Les formes** : l'eau est coudée, le CO₂ en ligne, le carbone en croix (le dessin plat des cartes ; le tétraèdre reste la 3D de la carte gagnée).
  - **En SVG, sans three.js**, comme la molécule des cartes. La logique est dans `src/lib/paillasse-gants.js` (pure, testée : chaque molécule du sentier peut y être construite, le piège ne le peut pas), le dessin et les gestes dans `src/episodes/labo/PaillasseDesGants.svelte`, les phrases dans `src/episodes/labo/phrases.js`. La paillasse 3D de la ligne de l'eau (`paillasse.js`, `Paillasse3D.svelte`) n'est pas touchée.
- **Étapes 5 et 6, pas commencées** : elles attendent un feu vert.

Ce que la paillasse des gants **ne fait pas**, ou fait autrement que prévu :

- **elle ne s'ouvre pas toute seule**, contrairement à la phrase de la section 3.3 : il faut toucher un bouton. L'explication de l'erreur (le tableau des atomes, le compte des gants) reste ainsi lisible, et le joueur qui a seulement oublié un chiffre corrige sans détour ;
- **on ne fait pas glisser les boules** : on les touche l'une après l'autre. Sur un téléphone, un doigt qui glisse fait défiler la page ;
- **la molécule construite ne revient pas sur la table** de l'atelier : seule l'explication change ;
- **elle n'existe que pour les défis d'assemblage** : une réaction fausse garde la règle de Lavoisier et le coup de pouce ;
- **pas de carton** : le verso des cartes Molécule, qui doit montrer la même chose sur la table de jeu, reste à écrire.

Ce que la 3D de l'étape 4 **ne fait pas** :

- **le glucose** n'a pas de modèle : il n'a pas de carte, donc pas de coordonnées (point 4 de la section 9) ;
- **les tailles ne se comparent pas d'une carte à l'autre** : chaque molécule est agrandie pour remplir son cadre. Le dihydrogène paraît donc aussi gros que l'éthane. Dans une même molécule, les proportions sont justes ;
- **la liaison C–C de l'éthane ne tourne pas** sur elle-même, alors que la carte parle de « libre rotation » : le modèle est rigide ;
- **les vibrations** de l'eau (sa carte de lignée de niveau 3) ne sont pas animées : elles restent sur le dessin ;
- la carte Méthane de base montre maintenant le tétraèdre, alors que sa carte de lignée de niveau 1 annonce que « la croix du dessin plat était une illusion ». Le dessin plat reste à un bouton de là : c'est en passant de l'un à l'autre que la révélation se voit ;
- un doigt posé **sur la molécule** ne fait pas défiler la page : il fait tourner la molécule. Partout ailleurs sur la carte, la page défile comme avant.

Ce que l'étape 3 **ne fait pas** :

- l'atelier ne fait gagner que 18 cartes (9 molécules, 9 réactions). Avec les 5 du départ, l'album monte à 23 sur 49. Les 26 autres (12 évolutions de lignée, 9 évolutions de molécule, 3 catalyseurs, Électricité, Lumière) restent face cachée : elles se gagneront par les questions de verso (étape 6) et selon les points 1 et 2 de la section 9 ;
- les cartes Molécule n'ont qu'une face, comme dans l'archive : leur verso reste à écrire ;
- l'île ne montre pas les 26 cartes qui ne se gagnent pas dans l'atelier : elles n'ont pas d'étape. Une étape qui demande une carte de lignée (Oxygène niveau 1 pour « Le coup double », par exemple) s'ouvre sans elle, comme dans l'atelier.

**Sur un téléphone, la carte n'est pas une réduction exacte de la carte imprimée.** Une carte de 300 pixels de large aux tailles du gabarit donnerait un texte de 10 pixels de haut. Le composant choisit donc, face par face, la plus grande taille de texte qui tient dans le cadre : jusqu'à 30 % de plus que le gabarit sur une carte peu remplie, un peu moins que le gabarit sur une carte très remplie (la plus serrée est à 92 %). La mise en page, elle, ne change pas. Le script `jouer_chimiodex.py` ouvre les 49 cartes et vérifie qu'aucun texte ne dépasse.

Deux choix de l'atelier sont **provisoires** et ne tranchent pas la section 9 :

- **un seul piège** « aucune molécule » (H + O), placé au quatrième défi, pour éprouver la tuile « aucune ». Le point 3 reste ouvert : en garder, en ajouter, ou les retirer ;
- **le glucose** est donné par une phrase au-dessus des tuiles, faute de carte. Le point 4 reste ouvert.

L'atelier ne demande ni catalyseur, ni Électricité, ni Lumière, ni carte de lignée : il les **nomme** comme condition, sans les exiger (points 1 et 2 ouverts).

## 9. Décisions à prendre avec Jérôme

1. **Les catalyseurs** : gagnés par une question de verso (proposition de 3.6), ou présents dès le départ dans le laboratoire ?
2. **Électricité et Lumière** : « par la pioche » sur les cartes. Sur écran, il n'y a pas de pioche. Proposition : une Électricité est gagnée par combustion réussie (l'énergie de la flamme devient du courant), une Lumière par question de verso. À discuter.
3. **« Aucune molécule »** : faut-il poser ces questions pièges (H + O, C + 2 H) ? Elles enseignent les gants, mais elles peuvent décourager au début.
4. **Le glucose** : il n'a pas de carte Molécule dans l'archive, seulement la réaction. Il en faut une pour que la photosynthèse ait un produit à révéler.
5. **Les deux sens** (3.5) : dès le début, ou seulement une fois la réaction gagnée dans le sens direct ?
6. **Le carton** : la même règle se joue à deux, l'un posant les cartes, l'autre écrivant la formule sur une ardoise. Faut-il une page de règles imprimable, comme pour les jeux Junior ?
