# Audit des maths de lycée contre les programmes officiels

> **Suite donnée le 11/12/2026** (décisions de Jérôme, tranche « carte des notions ») : les 31 talons sont dans
> la carte, `jeu-physique/src/notions/talons.js` (`TALONS_MATHS`, partie lycée), avec leurs sortes dans `sortes.js` ;
> les trois déplacements du § 3 sont faits (`somme-suite-geometrique` en 1re, `integration-numerique` et
> `regression` en Tle) ; les autres lignes du § 3 restent comme l'audit le propose (« garder », « laisser »). Le pont
> proposé de `tangente` vers `methode-newton` n'est pas fait : il attend la phase 3 (les liens). Le fichier
> `talons-maths-lycee.js` de la livraison n'est pas copié dans le dépôt : ses lignes sont dans `talons.js`.

Fait le 10/12/2026 par Claude (claude.ai), sur le dépôt à `bbff608`. Programmes lus à la source :
- seconde générale et technologique : BO spécial n° 1 du 22 janvier 2019 (`education.gouv.fr/media/11234`) ;
- spécialité de première : même BO (`media/11378`) ;
- spécialité de terminale : BO spécial n° 8 du 25 juillet 2019 (`media/11546`) ;
- maths expertes et maths complémentaires de terminale : même BO (`media/11588`, `media/11585`).

Les programmes de 2019 sont ceux en vigueur ; Côme (seconde) est dedans.

## 1. Le verdict

**La carte couvre bien le lycée.** Les 115 notions de maths de niveau 2de, 1re, Tle et TleX couvrent l'essentiel des cinq programmes, souvent avec des notions du collège qui servent de socle (identités remarquables, puissances, racine carrée, cosinus). Les grandes idées sont toutes là : vecteurs, fonctions de référence, dérivation, exponentielle, logarithme, intégrale, probabilités conditionnelles, loi binomiale, complexes, arithmétique modulaire, matrices.

**Il manque 31 briques**, presque toutes de taille moyenne : des lois intermédiaires que les programmes nomment et que la carte saute, parce qu'elles vivent entre deux notions existantes. Elles sont dans `talons-maths-lycee.js`, au format exact de `maths.js`, avec leur sorte et la ligne du programme qui les justifie. Vérifié : aucune clé en doublon, tous les « avant » existent, aucun prérequis d'un niveau plus avancé que la notion.

**Sept notions sont à un niveau qui ne correspond pas au programme.** C'est à Jérôme de trancher, parce que le niveau est l'endroit où l'on coupe (voir § 3).

## 2. Ce qui manque, par classe

| Classe | Briques manquantes | Pourquoi ça compte |
|---|---|---|
| 2de | `isoler-une-variable`, `operations-sur-inegalites`, `arrondir-chiffres-significatifs`, `determinant-deux-vecteurs`, `disjonction-des-cas`, `moyenne-ponderee` | `isoler-une-variable` est la brique que toutes les lois de physique réclament (U = RI, F = kx, T = 2π√(m/k)) : c'est le pont maths-physique le plus utilisé de la plateforme, et il n'existait pas. `arrondir-chiffres-significatifs` est le pont vers la mesure. |
| 1re | `signe-du-trinome`, `derivees-de-reference`, `derivee-produit-quotient`, `proprietes-exponentielle`, `al-kashi`, `vecteur-normal`, `variable-aleatoire`, `probabilites-totales` | Les dérivées de référence et la dérivée d'un produit sont des démonstrations attendues au programme ; la carte passait du nombre dérivé aux règles de terminale. La formule des probabilités totales manquait sous Bayes. |
| Tle | `coefficients-binomiaux`, `equation-de-plan`, `theoreme-des-gendarmes`, `suite-monotone-bornee`, `limite-fonction-asymptote`, `croissances-comparees`, `integration-par-parties`, `valeur-moyenne`, `somme-variables-aleatoires`, `bienayme-tchebychev` | Bienaymé-Tchebychev est la brique qui démontre la loi des grands nombres : la carte avait la loi sans sa preuve. |
| Tle complémentaires | `suite-arithmetico-geometrique`, `loi-geometrique-exponentielle`, `courbe-de-lorenz-gini` | La loi exponentielle est le pont vers la demi-vie de la chimie : le même « sans mémoire » que la désintégration. |
| TleX | `formules-d-addition`, `factoriser-un-polynome`, `equation-diophantienne`, `matrice-transformation` | Les formules d'addition étaient absentes de toute la carte, alors que la physique des ondes (interférences) les suppose. |

## 3. Les niveaux à trancher

| Notion | Niveau dans la carte | Niveau du programme | Proposition |
|---|---|---|---|
| `somme-suite-geometrique` | Tle | 1re (somme 1 + q + … + qⁿ, démonstration attendue) | passer en 1re |
| `methode-newton` | U1 | 1re et Tle, comme exemple d'algorithme | garder U1 pour la théorie, et créer un pont depuis `tangente` (1re) |
| `integration-numerique` | U1 | Tle (rectangles, trapèzes, milieux, comme exemples d'algorithme) | passer en Tle |
| `lois-a-densite` | U2 | Tle complémentaires (uniforme, exponentielle ; la loi normale n'y est pas) | garder U2, et laisser `loi-geometrique-exponentielle` (Tle) couvrir le lycée |
| `regression` | U3 | Tle complémentaires (droite des moindres carrés, coefficient de corrélation) | passer en Tle |
| `infinite-nombres-premiers` | Tle | TleX (démonstration attendue en maths expertes) | laisser en Tle : c'est une porte de curiosité, pas une exigence |
| `matrice-adjacence` | Tle | TleX | laisser en Tle, pour la même raison, et parce que les graphes sont en Tle NSI |
| `determinant` | U1 | 2de pour le 2 × 2 | laisser U1 ; `determinant-deux-vecteurs` (2de) couvre le lycée |

Dans tous les cas, **la clé ne change pas** : seul le champ `cycle` bouge.

## 4. Ce que les programmes offrent à l'histoire des briques

Les programmes nomment eux-mêmes des repères historiques, que le champ `histoire` des talons pourra reprendre :
- seconde : la crise des irrationnels chez les Grecs ; Diophante, Euclide, Al-Khwarizmi, Fibonacci, Viète, Fermat, Descartes ; la notion de fonction de l'Antiquité à Dirichlet, Newton, Leibniz, Euler ;
- première : la méthode de Héron, l'approximation de π par Archimède ;
- terminale : le calcul de ln 2 par Brouncker, la planche de Galton ;
- complémentaires : Neper, Briggs et les tables de logarithmes ; la quadrature de la parabole par Archimède ; la quadrature de l'hyperbole.

Plusieurs sont déjà des étapes du jeu (Archimède, Galton). Les autres sont des candidats pour le mode film.

## 5. Ce que l'audit n'a pas fait

- Il n'a pas vérifié les **étapes** (ce qui se joue), seulement les **notions** (ce qui existe sur la carte). `COUVERTURE-SECONDE.md`, sur sa branche, fait ce travail pour la seconde.
- Il n'a pas lu l'enseignement scientifique de première et terminale, qui mêle maths et physique : à faire avec l'audit de physique.
- Les listes de contenus ont été lues à travers un outil de lecture qui résume : les grandes lignes sont sûres, le détail d'une capacité peut manquer. Une relecture directe du PDF de seconde par Jérôme vaut pour Côme.

## 6. Ce que Claude Code fait ensuite

1. Coller les 31 lignes de `talons-maths-lycee.js` dans `maths.js`, chacune dans la section de son domaine ; ajouter leurs sortes dans `sortes.js` (`SORTES_DES_TALONS`) ; lancer `npm test` ; le contrôle de la carte doit rester à zéro défaut.
2. Les déplacements de niveau du § 3 : attendre la décision de Jérôme.
3. Marquer les 31 notions comme talons, c'est-à-dire **sans étape jouable, invisibles aux enfants**, jusqu'à validation. Le gel des cartes tient.
4. Prochaine discipline : la physique-chimie du lycée (programmes de 2019 de seconde, première et terminale de spécialité, et l'enseignement scientifique).
