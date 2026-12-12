# Tranche « carte des notions » — les sortes, les talons, les niveaux, les inversions

> Écrite le 11/12/2026, d'après la livraison préparée par Jérôme avec claude.ai le 10/12
> (`CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md`, phase 0 du chantier A, et les trois audits des
> programmes), et d'après les décisions de Jérôme du 11/12, prises une à une.
> Branche `carte-des-notions`, dossier de travail `/home/molina/archipel-carte`.
> **Rien ne change pour les enfants** : aucune étape, aucune carte, aucune île. E4 (la page du
> parent) attend la fin de cette tranche.

## 0. Ce qu'est la tranche, en deux phrases

La carte des notions (`jeu-physique/src/notions/`) devient la future boîte de briques : chaque
notion reçoit sa **sorte** (objet, opération, loi, instrument), et la carte reçoit les **157
talons** trouvés par les audits, ces notions des programmes qui n'ont pas encore d'étape. On en
profite pour corriger 27 niveaux et pour faire voir, sans les corriger encore, les 33 notions
qui supposent une notion plus avancée qu'elles.

## 1. Les décisions de Jérôme (11/12)

| Question | Décision |
|---|---|
| Les sortes | Les quatre propositions de claude.ai : quatre sortes ; une expérience historique est rangée en instrument et notée « expérience » en commentaire, pas de cinquième sorte ; un phénomène est une loi ; un raisonnement est une opération ; les notions de gestion restent comme elles sont |
| Où écrire la sorte | Une table à part, `sortes.js` ; aucune des 790 lignes existantes ne change |
| Où ranger les talons | Un fichier à part, `talons.js` : y être, c'est être un talon. Le jour où un talon reçoit son étape, sa ligne passe dans le fichier de sa discipline |
| Le domaine « mesure » | Créé en physique, pour les incertitudes (au lieu de « signal ») |
| Les niveaux | Les déplacements des audits, **27** : tous sauf `niveaux-d-energie`, qui reste en terminale (le photon, qu'elle suppose, y est) |
| Les talons et les parcours | La promesse devient : « toute notion de seconde est jouée par le parcours, **sauf les talons**, listés à part comme trous à combler » |
| Les inversions | La carte ne change pas ; le contrôle les liste comme avertissements ; l'essai connaît la **liste exacte** (une nouvelle le fait échouer, une corrigée aussi) ; on les corrige en phase 3 (les liens), chacune avec Jérôme |
| La porte de l'arcade | L'arcade de Saul aura sa propre porte ; « Ma séance » reste à partir de la 2nde (pour une tranche à venir, rien ici) |
| Les documents | Les deux briefs à la racine, avec les décisions en tête ; les trois rapports d'audit dans `audits/` ; les LISEZ-MOI de la livraison ne sont pas copiés (leur contenu va au registre) |

## 2. Ce qui change dans `jeu-physique/src/notions/`

- **`sortes.js`** (nouveau) : la table livrée, plus la sorte des 157 talons (947 clés). En tête,
  les décisions à la place des questions ; les lignes marquées « ? » deviennent « expérience ».
  `sorteDeLaNotion(cle)` reste la fonction à appeler.
- **`talons.js`** (nouveau) : `TALONS_MATHS` (56), `TALONS_PHYSIQUE` (62), `TALONS_CHIMIE` (39),
  au format des autres fichiers, `[clé, nom, domaine, cycle, avant]`, chaque ligne avec sa
  sorte et la ligne du programme qui la justifie (repris des audits). Les six talons de la
  mesure passent du domaine « signal » au domaine « mesure ».
- **`vocabulaire.js`** : le domaine `mesure` en physique.
- **`notions.js`** : les talons entrent dans la carte ; chaque notion porte `sorte` et `talon`
  (vrai ou faux). Le contrôle (`controler()`) gagne trois règles :
  1. toute notion a une sorte permise, et `sortes.js` ne nomme aucune clé inconnue ;
  2. un talon est dispensé de la règle « les anneaux 1 et 2 sont accrochés à une étape » ;
  3. un talon touché par une étape de la carte n'est plus un talon : défaut, avec la consigne
     de déplacer sa ligne.
  Une nouvelle fonction, `avertir()`, rend les inversions de niveau, sans bloquer.
- **`maths.js`, `physique.js`, `chimie.js`** : le cycle de 27 notions, rien d'autre.

## 3. Ce qui change ailleurs

- **`parcours/parcours.js`** : `notionsNonCouvertes` ignore les talons ; une nouvelle fonction,
  `trousDuParcours(parcours)`, rend les talons de la classe et des disciplines du parcours. Les
  trous de seconde : six en maths (`isoler-une-variable`, `operations-sur-inegalites`,
  `arrondir-chiffres-significatifs`, `moyenne-ponderee`, `disjonction-des-cas`,
  `determinant-deux-vecteurs`), quatre en physique-chimie (`variabilite-mesure`,
  `capteur-etalonnage`, `dilution`, `schema-de-lewis`).
- **`outils/notions/notions.mjs`** : le bilan compte les talons ; `controle` affiche les
  défauts puis les avertissements ; une notion montre sa sorte et dit si c'est un talon ; une
  commande `talons` liste les trous à combler, par cycle.
- **La recherche du jeu** ne change pas : elle ne montre que les notions touchées par une étape
  de la carte. Un essai le garantit désormais pour les talons.

## 4. Ce que l'enfant voit

Rien, sauf un détail : dans la recherche, le niveau affiché sous cinq notions qui ont une étape
change (`somme-suite-geometrique`, `savon-amphiphile`, `rendement`, `distillation-fractionnee`
passent de « Tle » à « 1re » ; `geometrie-des-molecules` de « U1 » à « 1re »). Aucune mise en
ligne n'est nécessaire : le prochain build du jeu l'emportera.

## 5. Les essais

- `sortes.test.js` (livré, complété) : toute notion a une sorte, talons compris ; aucune clé
  inconnue ; une seule sorte par clé ; quelques exemples relisibles, dont un talon.
- `notions.test.js` : 157 talons, tous marqués, aucun sur une étape de la carte ; le contrôle
  voit un talon qu'une étape toucherait, et une sorte manquante ; les 27 niveaux ; la liste
  exacte des 33 inversions.
- `parcours.test.js` : les trous de chaque parcours de seconde ; `notionsNonCouvertes` reste vide.
- `recherche.test.js` : aucun talon dans l'index.
- Mutants faits à la main pour chaque règle nouvelle, consignés au registre.

## 6. Hors tranche

Le `statut` à quatre valeurs du brief (talon, esquissée, jouable, validée) : seul « talon »
existe ici, les trois autres viendront avec le registre de validation. Les connecteurs typés,
les unités, l'histoire et l'expérience de chaque brique (§ 2.1 du brief) : phases suivantes.
L'audit de l'informatique. La correction des 33 inversions (phase 3). La porte de l'arcade.
