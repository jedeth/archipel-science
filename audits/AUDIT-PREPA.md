# Audit du niveau prépa contre les programmes des CPGE

> **Suite donnée le 11/12/2026** (décisions de Jérôme, tranche « carte des notions ») : les 74 talons sont dans la
> carte, `jeu-physique/src/notions/talons.js` (parties prépa des trois tableaux), avec leurs sortes dans
> `sortes.js` ; `monte-carlo-incertitudes` est rangé dans le nouveau domaine « mesure ». Les seize déplacements du
> § 4 sont faits ; les refusés le restent. Le fichier `talons-prepa.js` de la livraison n'est pas copié dans le
> dépôt : ses lignes sont dans `talons.js`, et non collées dans les fichiers des disciplines comme le dit le § 6.

Fait le 10/12/2026 par Claude (claude.ai), sur le dépôt à `bbff608`. Programmes lus à la source (réforme de 2021) :
- mathématiques de MPSI-MP2I, 1re année : BO spécial n° 1 du 11 février 2021, annexe 1 (`cache.media.education.gouv.fr/…/spe779_annexe_1373648.pdf`) ;
- mathématiques de MP, 2e année (`…/ensecsup702_annexes_1417085.pdf`) ;
- physique et chimie de PCSI, 1re année : même BO, annexes 2 et 3 ;
- physique et chimie de PC, 2e année : BO n° 31 du 26 août 2021.

Les textes de physique et de chimie ont été lus dans les copies conservées par le jury de l'agrégation de physique (`agreg.phys.ens.fr/documents/Programmes/`), identiques aux annexes officielles.

## 1. Le choix des filières

Les maths sont lues en MPSI puis MP, la filière la plus complète en maths ; la physique et la chimie en PCSI puis PC, la filière la plus complète en chimie. C'est le meilleur filet pour le niveau U1-U2 de la carte. Les autres filières (PSI, PT, MP2I, BCPST) sont, pour l'essentiel, des sous-ensembles ou des variantes de ces deux-là. L'informatique a été laissée de côté, à la demande de Jérôme.

**Les niveaux** : la carte appelle déjà U1, U2, U3 ce que le brief appelait S1, S2, S3. On garde ses noms : U1 = 1re année de prépa ou L1-L2, U2 = 2e année ou L3, U3 = master et au-delà.

## 2. Le verdict

**La carte est déjà riche au-dessus du bac** : 205 notions de niveau U, et elle va souvent plus loin que la prépa (Galois, homéomorphismes, fonctions holomorphes, Lebesgue, relativité générale, transistors). Le cœur de la prépa y est : algèbre linéaire, réduction, topologie, séries, calcul différentiel, Maxwell, Schrödinger, orbitales, mécanismes.

**Il manque 74 briques** (25 de maths, 32 de physique, 17 de chimie), dans `talons-prepa.js`. Vérifié, avec les talons des deux audits de lycée :
- aucune clé en doublon, ni avec la carte, ni entre les talons ;
- tous les « avant » existent, aucun d'un niveau plus avancé que la notion ;
- tous les domaines sont permis ;
- **aucun cycle** dans le graphe complet : carte et talons réunis font **947 notions et 1 371 liens**.

Douze talons de prépa s'appuient sur des talons du lycée (par exemple `vitesse-de-liberation` sur `energie-potentielle-stabilite`, `monte-carlo-incertitudes` sur `incertitude-composee`) : les talons du lycée doivent entrer dans la carte avant ou en même temps.

## 3. Les trouvailles qui comptent

| Talon | Pourquoi |
|---|---|
| `vitesse-de-liberation` | **une brique de la grande question du trou noir**, absente : c'est le raisonnement de Michell (1783) et de Laplace (1796). Elle est en U1 au programme ; à 15 ans, on coupe plus bas et on l'admet |
| `energie-potentielle-stabilite` | « tout minimum d'énergie est un ressort » : la brique qui relie la ligne du ressort à toutes les liaisons, tous les équilibres, l'oscillateur quantique. La carte avait le ressort et la liaison-ressort, pas la raison générale |
| `formule-de-stirling` | le pont maths-physique vers l'entropie S = k ln W : compter les façons, c'est calculer n! |
| `marche-au-hasard` | le mouvement brownien d'Einstein (1905) et Perrin (1908), qui a prouvé l'existence des atomes : un savant entêté possible, Ostwald, qui n'y croyait pas |
| `modele-de-bohr`, `pouvoir-rotatoire`, `theorie-cinetique` | trois briques où l'histoire est le programme : l'atome planétaire et ses limites ; Biot, puis Pasteur triant ses cristaux à la pince ; Bernoulli et Maxwell |
| `esters-amides-peptides`, `pression-osmotique` | les deux premiers ponts vers la discipline du vivant, qui n'existe pas encore : la liaison peptidique, la cellule et sa membrane |
| `indicatrice-d-euler`, `theoreme-chinois` | la clé de RSA, que la carte avait sans sa démonstration |
| `monte-carlo-incertitudes` | la prépa prolonge le fil de la mesure (incertitudes composées par simulation, écart normalisé, régression) dans les trois programmes : **confirme qu'un domaine « mesure » est justifié** |

## 4. Les niveaux à trancher

**Seize déplacements vérifiés** (aucun prérequis ne passe au-dessus, aucune notion qui en dépend ne passe en dessous) :

| Notion | Carte | Programme | Proposition |
|---|---|---|---|
| `permutations` (groupe symétrique) | U2 | MPSI | U1 |
| `espace-euclidien` | U2 | MPSI (préhilbertiens, Gram-Schmidt, projection) | U1 |
| `series` | U2 | MPSI (procédés sommatoires) | U1 |
| `convergence-absolue` | U2 | MPSI | U1 |
| `theoreme-spectral-svd` | U3 | MP pour le théorème spectral | U2 (la décomposition en valeurs singulières reste au-delà, à séparer un jour) |
| `diagramme-de-phases` | U2 | PCSI | U1 |
| `facteur-de-boltzmann` | U3 | PCSI (atmosphère isotherme) | U1 |
| `entropie-statistique` | U3 | PCSI (formule de Boltzmann) | U1 |
| `loi-de-faraday` | U2 | PCSI | U1 |
| `laser` | U3 | PC (introduction au laser) | U2 |
| `corps-noir` | U3 | PC (rayonnement thermique, Wien, Stefan) | U2 |
| `eliminations-additions` | U2 | PCSI (E2) | U1 |
| `carbonyle-organomagnesiens` | U2 | PCSI (Grignard) | U1 |
| `strategie-de-synthese` | U3 | PCSI (protection, rétrosynthèse) | U1 |
| `orbitales-frontieres` | U3 | PC | U2 |
| `courbes-courant-potentiel` | U3 | PC | U2 |

**Cinq déplacements refusés**, parce que la carte construit ces notions sur des briques plus avancées :

| Notion | Ce qui l'empêche |
|---|---|
| `fonction-d-onde` (programme PCSI) | bâtie sur `lois-a-densite` (U2) : la densité de probabilité |
| `heisenberg` (programme PCSI) | bâtie sur `transformee-fourier` (U3) : l'inégalité est une propriété de Fourier |
| `puits-infini` (programme PCSI) | bâti sur `equation-de-schrodinger` (U2) |
| `catalyse-enzymes` (Michaelis-Menten en PCSI) | bâtie sur `mecanisme-reactionnel` (U2) |
| `mesomerie-huckel` (mésomérie en PCSI) | bâtie sur `orbitales-moleculaires` (U2) : la méthode de Hückel est de PC ou au-delà |

C'est une vraie différence de point de vue : **la prépa enseigne la quantique de première année sans Fourier ni densités**, à la façon d'une introduction. La carte l'enseigne proprement, avec ses outils. Les deux sont défendables ; si Jérôme veut une porte quantique en U1, il faut une brique d'introduction séparée (« la quantique sans les maths »), pas un déplacement.

Dans tous les cas, **la clé ne change pas**.

## 5. Ce que l'audit n'a pas fait

- Les filières PSI, PT, MP2I et BCPST ne sont pas lues ; la BCPST, en particulier, ferait le pont vers le vivant.
- Les annexes des programmes (matériel, outils mathématiques, outils numériques) ne sont pas lues en détail : elles sont surtout des briques « instrument » et « opération », à reprendre avec le domaine « mesure ».
- Le grain du supérieur est celui proposé par le brief : un chapitre par notion. La prépa a beaucoup de « petits » théorèmes (Rolle, Cesàro, Abel radial, Schwarz) qui ne sont pas devenus des briques séparées ; c'est voulu.
- Comme pour le lycée, les textes ont été lus à travers un outil qui résume.

## 6. Ce que Claude Code fait ensuite

1. Faire entrer d'abord les talons du lycée (`talons-maths-lycee.js`, `talons-physique-chimie-lycee.js`), puis ceux-ci, dans `maths.js`, `physique.js`, `chimie.js`, chacun dans la section de son domaine ; ajouter les sortes dans `sortes.js` ; lancer `npm test`.
2. Les seize déplacements du § 4 : attendre la décision de Jérôme.
3. Les 74 notions restent des talons, invisibles aux enfants, jusqu'à validation.
