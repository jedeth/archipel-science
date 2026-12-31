# TRANCHE : toutes les cartes de notion, de la seconde à la terminale

*Écrit par claude.ai le 31/12/2026 à 13 h 20, essayé sur une copie de `main` à `5b57df8`. « Lis TRANCHE-CARTES-DE-NOTION-COMPLETE.md et fais-le ». Deux PR, l'une après l'autre, un journal chacune. Rien en ligne sans l'accord de Jérôme.*

**Ce brief remplace les sept précédents** (`TRANCHE-CARTES-VALIDEES-SECONDE`, `-PREMIERE-1` à `-4`, `-TERMINALE-MATHS`, `-TERMINALE-PHYSIQUE`). Aucun n'a été lancé : ne les lance pas.

## 1. Ce que Jérôme a décidé

Il a relu les cartes une par une les 30 et 31/12. **Les 322 sont validées** : dès la mise en ligne, les enfants les verront toutes. Aucune n'est en relecture. Ne change jamais toi-même le champ `validee` d'une carte.

## 2. Les fichiers

Dans `tranches-en-attente/cartes-de-notion/` :

- 23 lots, chacun en deux fichiers : `cartes-de-notion-<lot>.json` (même forme que la source de seconde) et `dessins-de-notion-<lot>.json` (clé → contenu du SVG, sans la balise `<svg>`, cadre 320 × 200, mêmes classes et mêmes dégradés que `figures.js`) ;
- `notions-neuves.patch` : trois notions créées, deux noms corrigés ;
- `dessins-qui-se-jouent/` : pour la seconde PR seulement.

| Lot | Cartes | Validées | Pastilles écrites | vérifiées |
|---|---|---|---|---|
| `seconde-2026` (remplace la source du même nom) | 26 | 26 | 7 | 4 |
| `premiere-maths-1` | 19 | 19 | 6 | 6 |
| `premiere-maths-2` | 12 | 12 | 5 | 5 |
| `premiere-physique-1` | 16 | 16 | 6 | 6 |
| `premiere-physique-2` | 16 | 16 | 6 | 6 |
| `premiere-chimie-1` | 15 | 15 | 3 | 3 |
| `premiere-metiers-1` | 14 | 14 | 5 | 5 |
| `premiere-metiers-2` | 12 | 12 | 5 | 5 |
| `premiere-metiers-3` | 8 | 8 | 6 | 6 |
| `premiere-metiers-4` | 15 | 15 | 8 | 8 |
| `terminale-maths-1` | 14 | 14 | 7 | 7 |
| `terminale-maths-2` | 19 | 19 | 5 | 5 |
| `terminale-maths-3` | 14 | 14 | 7 | 7 |
| `maths-expertes-1` | 6 | 6 | 5 | 5 |
| `terminale-physique-1` | 14 | 14 | 7 | 7 |
| `terminale-physique-2` | 17 | 17 | 9 | 9 |
| `terminale-physique-3` | 17 | 17 | 9 | 9 |
| `terminale-physique-4` | 11 | 11 | 10 | 10 |
| `terminale-physique-5` | 9 | 9 | 9 | 9 |
| `terminale-physique-6` | 12 | 12 | 12 | 12 |
| `terminale-chimie-1` | 12 | 12 | 11 | 11 |
| `terminale-chimie-2` | 12 | 12 | 12 | 12 |
| `terminale-chimie-3` | 12 | 12 | 12 | 12 |
| **Total** | **322** | **322** | **172** | **169** |

321 cartes ont un dessin. `comparaison-additive-multiplicative` n'en a pas, et c'est voulu. Avec ces 322 cartes, toutes les notions de maths, de physique et de chimie du lycée qui n'ont pas d'étape ont leur carte.

## 3. Première PR : les cartes et leurs dessins

1. **Les notions.** Applique `notions-neuves.patch`. Il crée `evaporateur`, `compresseur-et-condenseur` et `detendeur` (`talons.js`, `sortes.js`, `filieres.js`), et corrige deux noms inexacts : `derivabilite-en-un-point` et `limite-fonction-asymptote`. **Aucune clé ne change.** S'il ne s'applique plus, refais-le à la main. Les comptes montent de trois : 694 talons, dont 332 en physique.
2. **Les sources.** Range les 46 fichiers JSON dans `jeu-physique/outils/ocean/sources/`, déclare les 23 lots dans `SOURCES_DES_CARTES_DE_NOTION`, dans l'ordre du tableau. Relance `node outils/ocean/fabriquer.mjs`.
3. **Les dessins à part.** La carte nomme son dessin, la vue le fournit (`V3-ARCHITECTURE.md` § 4.1). La fabrique écrit les dessins dans leur propre fichier, chargé à la demande comme `figures.js`, jamais avec les textes : ils pèsent près de 1 Mo, 180 Ko une fois compressés. Note au journal le poids du jeu et de la copie hors ligne, avant et après.
4. **La carte montre son dessin.** Au recto quand `illustration` n'est pas `null`, sinon la formule ou le signe, comme aujourd'hui. La formule reste lisible sur la carte. Une carte grise (lue, pas jouée) montre le dessin sans couleur.
5. **Pas de bouton mort.** 40 dessins contiennent des boutons (`<g data-choix="…">`). Tant qu'ils ne répondent pas, cache-les (`[data-choix] { display: none }`). Garde tous les attributs `data-…` : la seconde PR s'en sert.
6. **Les identifiants.** `detendeur` et `temperature-de-couleur` portent leur propre dégradé (`detente-g`, `tc-g`), et `synthese-soustractive` des `clipPath` (`sous-c`, `sous-m`, `sous-j`). L'essai d'`ocean.test.js` sur les dégradés doit l'accepter. Si une carte peut s'afficher deux fois sur une page, rends-les uniques.
7. **« À lire » ne montre rien au-delà de la seconde.** `aLire` passe par les parcours en service, et il n'y en a pas pour la première ni la terminale. Sans changement, 296 cartes validées n'apparaissent dans « À lire » pour aucun enfant. À faire :
   - pour la première et la terminale, prendre les cartes par le cycle de leur notion (`1re`, `Tle`, `TleX`) quand la classe n'a pas de parcours ;
   - pour tous, sous les cartes de la classe, une partie repliée **« Plus loin que ma classe »**, rangée par classe puis par île. La curiosité n'est pas limitée par le niveau ; la classe reste ce qu'on voit d'abord.
8. **Les animations.** Trois dessins contiennent des balises `<animate>`. Garde-les, sauf si l'appareil demande moins d'animations : ils restent lisibles à l'arrêt.

### Les essais à reprendre

Avec les données en place et rien d'autre, 4 926 essais passent et 11 échouent, tous attendus. Ils comptent 26 cartes, toutes de seconde, ou supposent qu'aucune n'est validée :

- `notions.test.js` : le compte des talons ;
- `brique.test.js` : « une notion sans carte à elle se montre en gris » prend pour exemple une notion qui a maintenant sa carte ; choisis-en une autre ;
- `carte-de-notion.test.js` : neuf essais. Compte **par lot**, pas sur le total : d'autres suivent. Remplace la règle `[validee, illustration]` égal à `[false, null]` par celle-ci : `validee` est un booléen ; `illustration` vaut `null` ou une clé qui a son dessin ; aucun dessin sans carte ; aucun script, aucune adresse, aucune image extérieure dans un dessin. Garde un cas « en relecture » avec une carte fictive.

Adapte aussi `essais/cartes_de_notion.py`, qui part de l'idée que tout est en relecture. `remise-a-zero.test.js` a échoué chez moi parce que les paquets de l'olympiade n'étaient pas installés : ce n'est pas un défaut.

### Vérifier

| Quoi | Attendu |
|---|---|
| `npm test` à la racine | vert |
| un enfant de seconde | voit ses 26 cartes, sans « en relecture », puis « Plus loin que ma classe » |
| un enfant de terminale | voit 169 cartes de sa classe (47 de maths, 6 de maths expertes, 80 de physique, 36 de chimie) |
| le parent | voit les 322, aucune marquée « en relecture » |
| une carte lue | grise dans l'album, dessin compris ; jamais en révision |
| les formules | aucune refusée par KaTeX |
| téléphone, 390 px | rien ne déborde ; regarde `faux-positifs-sensibilite`, `combustion-incomplete`, `montage-a-reflux`, `derivees-de-reference` |
| `combustion-incomplete` | les numéros d'urgence (18, 15, 112, 114) affichés en entier |
| hors ligne | les dessins s'affichent |

Captures pour la PR : trois cartes en couleurs, la même en gris, « À lire » en seconde et en terminale.

## 4. Seconde PR : les dessins qui se jouent

À commencer **quand Jérôme a fusionné la première**. Dans l'artefact de relecture, 54 dessins vivent : 42 se jouent avec des boutons ou au doigt, dont les trois molécules de `amines-amides` qui tournent, et 12 figures se tournent en 3D. Jérôme y tient.

Dans `dessins-qui-se-jouent/` :

- `jeux.json` : notion → `{ lot, jeu }` ou `{ lot, maille }` (les données 3D à faire tourner) ;
- `artefact-de-relecture.html` : la page complète. Chaque jeu y a sa fonction `brancher…(c)`, qui trouve ses éléments par les attributs `data-…` ; treize passent par la table `SCENES_ONDES` ; `brancherLaMaille` fait tourner les figures 3D ;
- `scenes-*.mjs` : les fonctions pures qui dessinent les scènes, communes à la carte fixe et à la carte jouée.

À faire :

1. Un module par famille, dans `jeu-physique/src/ocean/`, chargé seulement quand on ouvre une carte qui joue. Des fonctions pures pour les scènes, un seul composant pour les brancher. Ne recopie pas la page telle quelle.
2. Les boutons réapparaissent sur la carte ouverte en grand. En miniature et en impression, le dessin reste fixe, sans bouton.
3. Boutons utilisables au doigt et au clavier (44 px au moins), une phrase sous le dessin qui dit ce qui vient de changer, arrêt des minuteries quand on ferme la carte, moins d'animations si l'appareil le demande.
4. Jouer avec un dessin n'est pas jouer une étape : la carte reste grise, rien n'entre en révision.
5. Un essai par scène : elle rend un SVG valide pour toutes ses valeurs, et ses calculs sont ceux que la carte annonce.

Si c'est trop pour une PR, coupe par matière et dis-le au journal.

## 5. Ranger

Retire de `tranches-en-attente/` ce qui est entré, dans la même PR : les JSON et le patch avec la première, `dessins-qui-se-jouent/` et ce brief avec la seconde. Mets à jour `tranches-en-attente/LISEZ-MOI.md`.

## 6. Ce que la tranche ne fait pas

Aucun texte réécrit : une faute se note au journal. Aucune étape, aucune clé renommée. Rien n'est mis en ligne. Pour le lycée, il ne reste rien à venir de claude.ai : les 322 cartes sont là.
