# Audit de la physique-chimie du lycée contre les programmes officiels

> **Suite donnée le 11/12/2026** (décisions de Jérôme, tranche « carte des notions ») : les 52 talons sont dans
> la carte, `jeu-physique/src/notions/talons.js` (`TALONS_PHYSIQUE` et `TALONS_CHIMIE`, parties lycée), avec leurs
> sortes dans `sortes.js`. **Le § 4 est tranché : un domaine « mesure »** est créé en physique, et les talons de la
> mesure y sont rangés (pas dans « signal »). Huit des neuf déplacements du § 3 sont faits ; **`niveaux-d-energie`
> reste en terminale**, parce que le photon, qu'il suppose, y est (le déplacer créait une notion de 1re qui suppose
> une notion de terminale). Les déplacements refusés le restent pour le lycée ; `strategie-de-synthese`, que le
> § 3 garde hors du lycée, est descendue de U3 en U1 par l'audit de la prépa. Le fichier
> `talons-physique-chimie-lycee.js` de la livraison n'est pas copié dans le dépôt : ses lignes sont dans `talons.js`,
> et non « collées dans physique.js et chimie.js » comme le disent le corps du rapport et son § 6.

Fait le 10/12/2026 par Claude (claude.ai), sur le dépôt à `bbff608`. Programmes lus à la source :
- physique-chimie de seconde : BO spécial n° 1 du 22 janvier 2019 (`education.gouv.fr/media/11237`) ;
- spécialité de première : même BO (`media/11384`) ;
- spécialité de terminale : BO spécial n° 8 du 25 juillet 2019 (`media/11552`) ;
- enseignement scientifique de première, version de février 2023 (`media/133232`), et de terminale, 2019 (`media/11477`).

## 1. Le verdict

**La carte couvre bien le cœur du programme** : les 126 notions de physique et de chimie de lycée tiennent la mécanique, les ondes, l'optique, l'électricité, la thermodynamique, l'acido-basicité, l'oxydoréduction, la cinétique et le noyau. Les spectres, Doppler, Kepler, Bernoulli, les piles, les titrages sont tous là.

**Il manque 52 briques** (30 de physique, 22 de chimie), dans `talons-physique-chimie-lycee.js`, au format exact de `physique.js` et `chimie.js`. Vérifié : aucun doublon, tous les « avant » existent, tous les domaines sont permis par `vocabulaire.js`, aucun prérequis d'un niveau plus avancé que la notion.

**Le trou le plus grand est aussi le plus important pour toi : la mesure et ses incertitudes.** Elles sont dans les trois programmes, de la seconde à la terminale, avec un fil continu (variabilité, incertitude-type, incertitude composée, comparaison à une valeur de référence). La carte n'en avait **rien**. Or c'est exactement l'exigence posée sur les briques « instrument » : leurs conditions expérimentales. Les cinq talons du domaine « signal » en sont le socle.

## 2. Les trouvailles qui comptent

| Talon | Pourquoi |
|---|---|
| `variabilite-mesure`, `incertitude-type`, `incertitude-composee`, `comparer-a-la-reference`, `capteur-etalonnage` | le fil de la mesure, absent de la carte ; sans lui, une brique « lue » n'a pas de précision |
| `energie-de-liaison-chimique` | la carte n'avait que `energie-de-liaison`… du **noyau**. L'énergie d'une liaison chimique, qui explique pourquoi une combustion chauffe, manquait |
| `liaison-hydrogene` | brique de la grande question de l'ADN ; elle manquait alors qu'elle est en 1re |
| `loi-de-wien`, `loi-de-stefan-boltzmann` | la carte n'avait le rayonnement thermique qu'au supérieur (`corps-noir`, U3), alors que l'enseignement scientifique de 1re l'enseigne à tous |
| `heliocentrisme`, `triangulation-meridien`, `age-de-la-terre` | l'enseignement scientifique demande ces controverses historiques ; `age-de-la-terre` apporte un savant entêté tout trouvé : Kelvin, qui calculait 20 à 40 millions d'années par le refroidissement, avant que la radioactivité ne lui donne tort |
| `longueur-d-onde` | il n'y avait aucune notion « longueur d'onde » : seulement celle de de Broglie |
| `loi-de-coulomb`, `champ-de-gravitation` | la 1re fait le parallèle gravitation-électrostatique ; la carte avait l'un sans l'autre |
| `loi-de-newton-refroidissement` | le pont physique de l'équation y′ = ay + b, que les maths avaient déjà (« la tasse qui refroidit ») |

## 3. Les niveaux à trancher

**Neuf déplacements vérifiés** (aucun prérequis ne passe au-dessus, aucune notion qui en dépend ne passe en dessous) :

| Notion | Carte | Programme | Proposition |
|---|---|---|---|
| `niveaux-d-energie` | Tle | 1re (diagrammes d'énergie, ΔE = hν) | passer en 1re |
| `savon-amphiphile` | Tle | 1re | passer en 1re |
| `rendement` (d'une synthèse) | Tle | 1re | passer en 1re |
| `distillation-fractionnee` | Tle | 1re | passer en 1re |
| `geometrie-des-molecules` | U1 | 1re (géométrie déduite du schéma de Lewis) | passer en 1re |
| `loi-de-vitesse` | U1 | Tle (loi de vitesse d'ordre 1) | passer en Tle |
| `mecanisme-reactionnel` | U2 | Tle (actes élémentaires, intermédiaire, flèches courbes) | passer en Tle |
| `conservation-du-debit` | U1 | Tle | passer en Tle |
| `bernoulli` | U1 | Tle (relation de Bernoulli, effet Venturi) | passer en Tle |

**Cinq déplacements que je ne propose pas**, parce que la carte construit ces notions sur des briques plus avancées, et que la chaîne vaut mieux que le niveau :

| Notion | Ce qui l'empêche | Ce que je propose à la place |
|---|---|---|
| `photon` (Tle, programme 1re) | bâti sur `effet-photoelectrique` (Tle), dans l'ordre historique d'Einstein | garder ; `niveaux-d-energie` passé en 1re porte ΔE = hν |
| `spectroscopie-infrarouge` (Tle, programme 1re) | bâti sur `liaison-ressort` (Tle) : l'infrarouge, c'est la liaison qui vibre comme un ressort | garder : c'est une des plus belles chaînes de la carte |
| `constante-d-equilibre` (U2, programme Tle) | bâti sur `enthalpie-libre` (U2) | garder ; `quotient-de-reaction` (Tle) et `taux-d-avancement-final` couvrent le lycée |
| `strategie-de-synthese` (U3, programme Tle) | bâti sur des réactions de U2 | garder ; `categories-de-reactions` couvre le lycée |
| `batteries` (U2, programme Tle) | bâti sur `potentiel-nernst` (U1) | garder ; `capacite-d-une-pile` (Tle) couvre le lycée |

Dans tous les cas, **la clé ne change pas**.

## 4. Une décision de vocabulaire

La mesure et les incertitudes sont rangées dans le domaine « signal » de la physique, pour ne pas toucher à `vocabulaire.js`. **Un domaine « mesure » serait plus juste** : la mesure n'est pas un signal, et c'est elle qui donnera leur précision à toutes les briques « instrument », en physique comme en chimie. À décider.

## 5. Ce que l'audit n'a pas fait

- **La partie SVT de l'enseignement scientifique** (cellule, évolution, biodiversité, audition) n'a pas été auditée : la carte n'a pas encore de discipline du vivant (`vocabulaire.js` la prévoit, « à venir »). Ces contenus attendent cette discipline.
- **Les capacités expérimentales** de première (liste séparée dans le programme) n'ont pas été lues en détail : elles décrivent des gestes de laboratoire, qui sont des briques « instrument » et « opération » à ajouter avec le domaine « mesure ».
- Comme pour les maths, les programmes ont été lus à travers un outil de lecture qui résume : les notions sont sûres, le détail d'une capacité peut manquer.

## 6. Ce que Claude Code fait ensuite

1. Coller les 30 lignes de `TALONS_PHYSIQUE_LYCEE` dans `physique.js` et les 22 de `TALONS_CHIMIE_LYCEE` dans `chimie.js`, chacune dans la section de son domaine ; ajouter leurs sortes dans `sortes.js` (`SORTES_DES_TALONS_PC`) ; lancer `npm test` : le contrôle de la carte doit rester à zéro défaut.
2. Les neuf déplacements du § 3 : attendre la décision de Jérôme.
3. Les 52 notions restent des talons, invisibles aux enfants, jusqu'à validation.
4. Prochaine discipline : l'informatique du lycée (SNT en seconde, NSI en première et terminale).
