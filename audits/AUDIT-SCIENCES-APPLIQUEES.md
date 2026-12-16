# Audit des sciences appliquées : électronique, automatisme, procédés, matériaux

*Archipel science — 15 décembre 2026, au soir. Second audit des filières techniques, après celui du matin (bac pro, STI2D, BTS électrotechnique, FED, bâtiment). Même règle : la carte reste unique, la filière n'est qu'une information. Ce document complète `AUDIT-FILIERES-TECHNIQUES.md` et ne le remplace pas.*

> Consigne du jour : « je t'ai aiguillé vers les formations techniques pensant que tu irais chercher vers les formations où l'électronique, les process chimiques, l'automatisme… seraient enseignés. Vas-y, et ne te retiens pas. » Je ne me suis pas retenu.

## 1. Verdict en trois lignes

- **Six référentiels lus** (BTS CIEL et Systèmes numériques, CIRA, Pilotage de procédés, Métiers de la chimie, Maintenance des systèmes) : ils contiennent **le tiers de physique-chimie que la carte ne voyait pas**. Pas des détails : des blocs entiers, dont la régulation, les opérations unitaires et la résistance des matériaux.
- **92 talons proposés**, en quatre familles (signal et électronique 24, automatisme et régulation 24, procédés et chimie industrielle 36, mécanique et maintenance 14), tous rattachés à des briques existantes, **1 083 notions et 1 731 liens, aucun cycle**.
- **Cinq filières ajoutées** à `filieres.js` et **126 notions de plus** qui savent où elles se retrouvent (328 au total). Ces fichiers sont à relire par Jérôme avant d'entrer dans le dépôt : j'ai pris des décisions de niveau (U1/U2) qu'il faut trancher.

## 2. Ce que j'ai lu, et ce que j'ai trouvé

| Référentiel | Ce qui est lu | La trouvaille |
|---|---|---|
| **BTS Systèmes numériques (2018)**, physique appliquée, option électronique | Programme complet : signaux, Bode, filtrage, numérisation, ondes, lignes, fibre, traitement numérique, modulations, antennes, colorimétrie, oscillateurs, asservissements | Le programme écrit noir sur blanc **l'analogie électrique-thermique-mécanique** (même équation du premier ordre pour un circuit RC, une tasse qui refroidit, un amortisseur). C'est l'interdisciplinarité d'Archipel, publiée au Journal officiel. |
| **BTS CIEL (2023)**, successeur du SN | Compétences seulement (le texte ne détaille pas la physique) ; j'ai pris la physique du SN comme référence | La chaîne complète du signal : capter, conditionner, numériser, filtrer, moduler, transmettre, corriger. Une seule histoire du collège (`binaire`, `portes-logiques`) au bac + 2. |
| **BTS CIRA (2015)**, contrôle industriel et régulation automatique | S4 (physique-chimie des procédés) et S5 (instrumentation, régulation, automatisme), lus en entier | **La régulation est absente de la carte** alors qu'elle incarne la dérivée et l'intégrale dans un boîtier (`actions-p-i-d`). Le régulateur à boules de Watt (1788) est la première machine qui se corrige elle-même. Le GRAFCET, norme mondiale, est né en France en 1977. |
| **BTS Pilotage de procédés** | Physique-chimie, S5.2 opérations unitaires, S5.4 chaîne énergie-information | **Les opérations unitaires** : une usine est une suite de gestes simples (séparer, chauffer, mélanger, réagir). L'idée de Little en 1915 a fondé le génie chimique ; la carte n'en avait que `distillation` et `decanter-filtrer`. |
| **BTS Métiers de la chimie (2015)** | S5 analyse, S6 synthèse, S7 formulation (partiel) | Toute la **formulation** manquait : tensioactifs, émulsions, colloïdes, rhéologie, mouillage. C'est la chimie de la mayonnaise, de la peinture, de la crème, du béton. Et la **stéréochimie industrielle** avec l'histoire de la thalidomide. |
| **BTS Maintenance des systèmes (2022)** | Titres des savoirs S5 à S10 ; S4 renvoie aux repères (non trouvés) | La **résistance des matériaux** (contrainte, Young, flambement, fatigue) n'existait pas sur la carte. Wöhler et les essieux de chemin de fer (1860), le Comet de 1954 : la fatigue est l'histoire d'une science née des accidents. |

Les notions déjà présentes et vérifiées (rien à créer) : `filtre-rc`, `decibels-bode`, `amplificateur`, `echantillonnage`, `quantification`, `retroaction-stabilite`, `pid`, `boucle-de-retroaction`, `portes-logiques`, `memoire-bascule`, `distillation`, `melanges-binaires`, `rapport-signal-bruit`, `analyse-spectrale`, `conductimetrie` (talon lycée), `reacteurs-continus` (talon prépa).

## 3. Les 92 talons, famille par famille

Fichier : `talons-sciences-appliquees.js`. Format des lignes : `[clé, nom, domaine, cycle, avant]`, chaque ligne suivie en commentaire de sa sorte et de ses filières. Répartition par niveau : 1re 5, Tle 2, U1 60, U2 25.

### 3.1 Signal et électronique (24)

Le fil : décrire un signal (`decibels-signal`, `fonction-de-transfert`, `systeme-premier-ordre`, `systeme-second-ordre`, `analogies-electrique-thermique-mecanique`, `gabarit-de-filtre`, `amplificateur-operationnel`, `bruit-et-densite-spectrale`), le numériser (`theoreme-de-shannon`, `convertisseurs-can-cna`, `filtre-numerique`), le transmettre (`modulation`, `modulations-numeriques`, `transmission-bande-de-base`, `codes-correcteurs`, `ligne-de-transmission`, `antenne`, `fibre-optique-modes`, `compatibilite-electromagnetique`), puis la lumière et l'image (`composants-optoelectroniques`, `image-numerique`, `colorimetrie`).

Trois ponts à ne pas rater :
- **`systeme-premier-ordre` est la brique la plus interdisciplinaire du lot** : elle s'appuie sur `equation-y-prime-ay-b` (maths Tle) et nourrit à la fois l'électronique, la thermique (`resistance-thermique`) et la mécanique. Le programme du BTS SN le dit lui-même.
- **`theoreme-de-shannon`** explique pourquoi les roues tournent à l'envers au cinéma : la fréquence d'images est un échantillonnage.
- **`modulations-numeriques`** : le diagramme de constellation est un plan complexe. Les maths de Tle servent à lire la 4G.

### 3.2 Automatisme et régulation (24)

La logique (`fonctions-logiques-industrielles`, `numeration-binaire-hexadecimale`, `grafcet`, `automate-programmable`, `reseaux-industriels`, `supervision-industrielle`), la régulation (`boucle-de-regulation`, `actions-p-i-d`, `stabilite-boucle-fermee`, `compromis-stabilite-precision-rapidite`, `identification-d-un-procede`, `regulations-complexes`), l'instrumentation (`capteurs-industriels`, `pont-de-wheatstone-jauge`, `thermocouple-sonde-platine`, `mesure-de-pression-niveau`, `debitmetres`, `vanne-de-reglage`, `analyseurs-industriels`), la sûreté (`surete-de-fonctionnement`, `analyse-des-risques-hazop-sil`).

Trois ponts :
- **`actions-p-i-d`** : le P, le I et le D sont la proportionnalité du collège, l'intégrale et la dérivée de Tle, mises dans un boîtier. C'est la seule brique de la carte où l'analyse devient un objet qu'on achète.
- **`surete-de-fonctionnement`** : la loi exponentielle de la panne est la même que celle de la désintégration radioactive (`demi-vie-hasard`). Un roulement et un noyau d'uranium meurent de la même loi.
- **`debitmetres`** : le débitmètre électromagnétique, c'est la loi de Faraday dans un tuyau. L'eau conductrice qui coule dans un champ magnétique fabrique une tension.

Note : `grafcet` et `fonctions-logiques-industrielles` sont placés en **1re** parce que le bac pro MELEC les manie en première. Ce sont les seuls talons de la famille sous le bac.

### 3.3 Procédés et chimie industrielle (36)

Les bilans et les transferts (`bilan-matiere`, `bilan-energie-procede`, `echangeur-de-chaleur`, `loi-de-poiseuille`, `loi-de-jurin`, `pompes-npsh-cavitation`, `diagramme-de-clapeyron`, `diagrammes-thermodynamiques`), les opérations unitaires (`operations-unitaires`, `rectification-azeotrope`, `extraction-industrielle`, `filtration-separation-solides`, `sechage-evaporation`, `cristallisation`, `broyage-melange`, `reacteurs-industriels`, `echange-d-ions-membranes`), la combustion, l'eau et l'environnement (`diagramme-d-ostwald`, `qualite-de-l-eau`, `station-d-epuration`, `cycle-de-l-azote`), le laboratoire et la formulation (`validation-de-methode`, `cartes-de-controle`, `spectroscopie-uv-visible`, `absorption-emission-atomiques`, `chromatographies-instrumentales`, `titrages-complexometriques`, `tensioactifs-emulsions`, `colloides-stabilite`, `rheologie`, `mouillage-young-dupre`, `transition-vitreuse-polymeres`, `polymerisation`, `stereochimie-industrielle`, `activations-de-reaction`, `nanomateriaux-cycle-de-vie`).

Trois ponts :
- **`bilan-matiere`** est Lavoisier appliqué à une usine entière : `conservation-de-la-masse` (C4) et `tableau-d-avancement` (2de) suffisent à l'ouvrir. C'est une porte d'entrée basse vers tout le génie des procédés.
- **`rectification-azeotrope`** répond à une question d'enfant : pourquoi l'alcool s'arrête-t-il à 96 % ? Parce qu'un azéotrope ne se sépare pas en distillant.
- **`diagramme-de-clapeyron`** : le travail d'un gaz est une aire. L'intégrale de Tle dessinée sur une machine à vapeur. Clapeyron (1834) a dessiné ce que Carnot n'avait pas dessiné.

Deux doublons à trancher : `reacteurs-industriels` (ici) et `reacteurs-continus` (talon prépa du 10/12) recouvrent la même idée ; `spectroscopie-uv-visible` s'appuie sur `beer-lambert` qui existe déjà mais le dépasse (étalonnage, blanc, validation). Je propose de **fusionner les deux réacteurs** en gardant la clé prépa et d'**ajouter la filière** dessus.

### 3.4 Mécanique des machines et maintenance (14)

La résistance des matériaux (`contrainte-deformation` en 1re, `module-d-young` en Tle, `traction-flexion-torsion`, `flambement`, `fatigue-des-materiaux`, `essais-mecaniques`) et les machines (`vibrations-des-machines`, `lubrification-tribologie`, `transmissions-mecaniques` en 1re, `hydraulique-pneumatique`, `thermographie-infrarouge`, `controles-non-destructifs`, `maintenance-preventive-predictive`).

Trois ponts :
- **`contrainte-deformation`** est « le pascal pour un solide » : la même unité que la pression des fluides, une porte à un cran au-dessus de `pression-force-surface`.
- **`flambement`** s'appuie sur `energie-potentielle-stabilite` (talon prépa) : la colonne qui plie est la bille en haut de la colline.
- **`thermographie-infrarouge`** relie `loi-de-wien` à l'armoire électrique qui chauffe. Le corps noir de la prépa, dans les mains du technicien de maintenance.

## 4. Ce que j'ai dû changer pour que ça tienne

La règle de validation refuse qu'un prérequis soit d'un niveau plus avancé que le talon. **17 cas** ont été repris, comme la veille, en choisissant un prérequis plus simple :

| Talon | Prérequis refusé | Remplacé par |
|---|---|---|
| `amplificateur-operationnel` (U1) | `amplificateur` (U2) | `generateur-reel` |
| `bruit-et-densite-spectrale` (U1) | `rapport-signal-bruit` (U3) | `variabilite-mesure` |
| `theoreme-de-shannon` (U1) | `echantillonnage` (U2) | `numeriser` |
| `convertisseurs-can-cna` (U1) | `quantification` (U2) | `incertitude-type` |
| `antenne` (U2) | `rayonnement-dipole` (U3) | `ondes-electromagnetiques` |
| `composants-optoelectroniques` (U1) | `led-cellule-solaire` (U3) | `cellule-photovoltaique` |
| `image-numerique` (Tle) | `compression` (U2) | `numeriser` |
| `identification-d-un-procede`, `validation-de-methode` (U1) | `regression` (U3) | `lire-un-graphique`, `ajustement-non-affine` |
| `debitmetres` (U1) | `loi-de-faraday` (U2) | `induction` |
| `loi-de-poiseuille`, `rheologie`, `lubrification-tribologie` (U1) | `viscosite` (U2) | `perte-de-charge`, `rheologie` |
| `station-d-epuration` (U1) | `catalyse-enzymes` (U3) | `catalyseur` |
| `fatigue-des-materiaux` (U2) | `defauts-dislocations` (U3) | `elasticite-limite` |
| `vibrations-des-machines` (U1) | `analyse-spectrale` (U2) | `timbre-spectre` |
| `transmissions-mecaniques` (1re) | `moteur-charge` (Tle) | `conservation-energie` |

Ce tableau dit quelque chose de la carte : **`viscosite`, `echantillonnage`, `quantification`, `amplificateur`, `regression` sont placés en U2 ou U3 alors que les BTS les manient en U1**. Ce sont cinq candidats au déplacement, à ajouter aux 7 + 9 + 16 déjà en attente. Je ne les ai pas déplacés : c'est une décision de Jérôme, et une seule porte d'entrée par brique vaut mieux qu'un bricolage.

## 5. Les filières ajoutées

`filieres.js` reçoit cinq entrées : `bts-ciel`, `bts-cira`, `bts-pilotage-procedes`, `bts-metiers-chimie`, `bts-maintenance-systemes`. Tailles après extension :

| Filière | Notions | | Filière | Notions |
|---|---|---|---|---|
| STI2D | 123 | | BTS CIRA | 70 |
| BTS électrotechnique | 88 | | BTS Pilotage de procédés | 58 |
| bac pro G2 (MELEC) | 85 | | BTS Métiers de la chimie | 47 |
| bac pro G1 | 80 | | BTS CIEL | 41 |
| BTS FED | 77 | | BTS Maintenance des systèmes | 31 |
| bac pro G3 | 74 | | | |
| BTS Bâtiment | 72 | | | |
| bac pro G6 | 62 | | | |

Le BTS Maintenance est sous-renseigné (31) parce que son texte renvoie la physique à des « repères » que je n'ai pas trouvés : à compléter quand Jérôme aura le document, ou avec un collègue de la filière. Le BTS CIEL (41) l'est aussi : sa physique est héritée du SN, et je n'ai relié que ce que le CIEL cite explicitement.

Toujours la même règle, rappelée pour mémoire : **la filière est une étiquette d'information** (« cette brique, tu la retrouveras en BTS CIRA »), jamais un filtre, jamais une priorité, jamais une porte.

## 6. Histoire des techniques : les savants entêtés du lot

Pour le mode film et les présentations, voici les figures que les talons appellent, par ordre d'apparition :

- **James Watt, 1788**, le régulateur à boules : la première machine qui mesure sa propre vitesse et se corrige. La régulation naît cent cinquante ans avant sa théorie.
- **Thomas Young, 1805 et 1807**, le mouillage puis le module : le même homme qui a fait interférer la lumière mesure la raideur de l'acier et l'angle d'une goutte.
- **Seebeck, 1821**, le thermocouple : deux métaux soudés font une tension. Il croyait avoir découvert un magnétisme de la chaleur, il avait inventé le thermomètre des usines.
- **Clapeyron, 1834**, relit Carnot et dessine le diagramme (p, v) ; **Poiseuille, 1840**, médecin, mesure le sang dans des capillaires de verre et trouve la loi en r⁴.
- **Wöhler, 1860**, la fatigue des essieux : des pièces cassent sous des forces qu'elles supportaient. Un siècle plus tard, le Comet de 1954 le rappelle au prix fort.
- **Heaviside, 1880**, les équations des télégraphistes ; **Hertz, 1887**, l'antenne ; **Faraday, 1836**, la cage qui protège (`compatibilite-electromagnetique`).
- **Tswett, 1903**, la chromatographie sur des pigments de feuilles ; **Baekeland, 1907**, la bakélite ; **Haber et Bosch, 1909-1913**, l'ammoniac qui nourrit la moitié de l'humanité ; **Little, 1915**, les opérations unitaires.
- **Minorsky, 1922**, le PID sur un navire de la marine américaine ; **Shewhart, 1924**, la carte de contrôle aux Bell Labs ; **Nyquist 1932, Bode 1940, Ziegler et Nichols 1942** : la stabilité des boucles, théorisée en pleine guerre.
- **Hamming, 1950**, les codes correcteurs, inventés parce que les calculateurs du week-end s'arrêtaient sur une erreur sans personne pour les relancer.
- **Kao, 1966**, la fibre optique devient possible quand le verre devient assez pur ; **Modicon, 1969**, le premier automate programmable, né pour remplacer les armoires à relais de General Motors ; **GRAFCET, 1977**, une norme née en France ; **Bosch, 1986**, le bus CAN.
- **Seveso 1976, Bhopal 1984** : les normes de sûreté écrites après les accidents. Cette histoire-là doit être racontée sans humour.

## 7. Humour métier (suite du § 6 du premier audit)

Même règle : le trait vient du métier, jamais de l'élève, et il doit être vrai.
- Le régleur sait que la douche fait chaud-froid parce que le gain est trop fort (`stabilite-boucle-fermee`).
- Le capteur ment pendant quelques secondes : il a un temps de réponse (`capteurs-industriels`).
- Une pompe qui aspire trop fort fait bouillir de l'eau froide (`pompes-npsh-cavitation`).
- Le ketchup coule quand on le secoue : il est rhéofluidifiant, comme la peinture qui ne coule pas du pinceau (`rheologie`).
- La station d'épuration est une usine à l'envers : elle défait ce que la ville a fait.

## 8. Décisions prises par Jérôme (15/12, 16 h 59) — « ok pour tout »

Appliquées dans la livraison du soir, à porter dans le dépôt par Claude Code, en branche (`decisions-15-12.js`) :

1. **Trois domaines** ajoutés à `vocabulaire.js` : `mesure` et `materiaux` (physique), `procedes` (chimie). La régulation reste dans `signal`. Résultat : 12 briques en `mesure` (dont le fil incertitudes du lycée, déplacé de `signal`), 11 en `procedes`, 6 en `materiaux`.
2. **Cinq déplacements** : `viscosite`, `echantillonnage`, `quantification`, `amplificateur` → U1 ; `regression` → U2. Vérifié : leurs propres prérequis restent en dessous.
3. **Fusions** : `reacteurs-industriels` disparaît au profit de `reacteurs-continus` (talon prépa, qui passe en `procedes` et reçoit les filières) ; `theoreme-de-shannon` disparaît au profit de `echantillonnage`, qui nomme déjà le critère. Le lot passe de 92 à **90 talons**.
4. **Niveaux** gardés (`grafcet` et `contrainte-deformation` en 1re).
5. **Instruments de métier** : liste à faire ensemble (analyseur de fumées, caméra thermique, débitmètre, jauge de contrainte, chromatographe, et ceux du premier audit).

Validation après décisions : 0 doublon, 0 prérequis inconnu, 0 domaine refusé, 0 prérequis plus avancé, 0 cycle. **1 081 notions, 1 725 liens**, 327 notions renseignées dans `filieres.js`.

## 9. Ce qui reste hors champ

- Les **référentiels métier** des bacs pro et le BTS Maintenance en détail (repères introuvables).
- La **BCPST** et le vivant (domaine `vivant` encore vide), l'**informatique** (SNT/NSI/prépa, BTS CIEL volet réseaux et cybersécurité).
- Les BTS **Électronique de puissance** n'est pas une filière séparée : ses notions (`onduleur-hacheur`, `redresseur`) sont dans le lot métiers du matin.

## 10. Validation

Avant décisions (92 talons) : 1 083 notions, 1 731 liens. Après décisions (90 talons, § 8) : **1 081 notions, 1 725 liens**, mêmes contrôles à zéro. Tous les talons ont au moins une filière.

## 11. Décision du même jour, hors audit : refaire la carte

Jérôme, 15/12 : le moule de la carte « Pokédex » est **trop petit** pour ce que les briques portent maintenant (nom, sorte, prérequis, filières, histoire, instrument). À retravailler en profondeur : le moule, la règle de création du visuel et/ou de l'animation, qui doit être **plus riche visuellement et interactive**. « Faire du beau travail. » L'humour passe au second plan ; les **références à la culture populaire** prennent la place, pour un public un peu plus âgé que les garçons aujourd'hui (lycée, BTS, prépa). Cette décision est reportée dans `CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md` ; elle ne se construit pas tout de suite, elle se discute d'abord.
