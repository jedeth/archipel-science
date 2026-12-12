# Plan — tranche « carte des notions »

> Conception : `olympiade/docs/superpowers/specs/2026-12-11-carte-des-notions-design.md`.
> Branche `carte-des-notions`, dossier `/home/molina/archipel-carte`. Node 24 :
> `sudo -u molina env PATH=/home/molina/.nvm/versions/node/v24.12.0/bin:/usr/bin:/bin HOME=/home/molina`.
> Essais du jeu : `npx vitest run` dans `jeu-physique/` ; tout : `npm test` à la racine.
> Point de départ : 3 410 essais dans le jeu, tous verts (commit `49a0f8b`).
> Source des données : `/opt/algebre/docs/reflexion/livraison-claude-code/livraison/` (hors git).

Chaque tâche : l'essai d'abord, vu en échec ; le code ; l'essai vert ; la suite entière verte ;
des mutants faits à la main (une règle retirée doit faire échouer un essai) ; un commit.

## Tâche 1 — Les sortes

1. Copier `phase-0-sortes/sortes.test.js` dans `src/notions/`, le compléter :
   - une seule sorte par clé (exporter `PAR_SORTE` pour le vérifier) ;
   - `notion("loi-de-hooke").sorte` vaut `"loi"` (la carte porte la sorte) ;
   - le contrôle voit une sorte manquante et une clé inconnue de `sortes.js` (retirer puis
     remettre une entrée de `SORTE_DE` dans l'essai, comme les essais de l'appli ajoutent des
     gabarits factices).
   Lancer : échec (le fichier `sortes.js` manque).
2. Copier `sortes.js`. En tête : les décisions du 11/12 à la place de « Proposé… à relire » ; en
   bas : le bloc des questions devient « Décidé le 11/12 » ; les « // ? » deviennent
   « // expérience » (ou disent ce qui a été décidé). Exporter `PAR_SORTE`.
3. `notions.js` : `fabriquer` ajoute `sorte: SORTE_DE[cle]` ; `controler()` ajoute la règle 1
   (lue dans `SORTE_DE`, pour que l'essai puisse la mettre à l'épreuve).
4. Vert, suite entière verte. Mutants : retirer la règle (sorte manquante), retirer la règle
   (clé inconnue), `sorte` non posée par `fabriquer`. Commit.

## Tâche 2 — Les talons

1. Essais d'abord :
   - `notions.test.js` : 157 talons (56 maths, 62 physique, 39 chimie), `talon` vrai pour eux et
     faux pour les 790 autres ; aucun talon touché par une étape de la carte ; le domaine
     `mesure` porte les six talons de la mesure ; le contrôle signale un talon qu'une étape
     factice ajoutée à `ETAPES` toucherait ;
   - `sortes.test.js` : un exemple de talon (`incertitude-type` → objet) ;
   - `parcours.test.js` : `trousDuParcours(SECONDE_MATHS)` et `(SECONDE_PHYSIQUE_CHIMIE)` rendent
     les six et les quatre trous (ordre de la carte) ; `notionsNonCouvertes` reste vide ;
   - `recherche.test.js` : aucune fiche « notion » de l'index n'est un talon.
   Lancer : échec.
2. `vocabulaire.js` : `mesure` en physique.
3. `talons.js` : les trois tableaux, repris des fichiers d'audit, regroupés par discipline puis
   par bande (lycée, prépa), commentaires gardés (sorte · ligne du programme) ; « signal » →
   « mesure » pour `variabilite-mesure`, `incertitude-type`, `incertitude-composee`,
   `comparer-a-la-reference`, `capteur-etalonnage`, `monte-carlo-incertitudes`.
4. `sortes.js` : les sortes des talons, une section « les talons » dans chaque sorte.
5. `notions.js` : `LIGNES` reçoit les talons avec un troisième élément `true` ; `fabriquer` pose
   `talon` ; `controler()` : dispense de la règle des anneaux, et défaut « talon touché par une
   étape de la carte ».
6. `parcours.js` : `notionsNonCouvertes` ignore les talons ; `trousDuParcours` ; export par
   `index.js`.
7. Vert, suite verte. Mutants : sans dispense (défauts en nombre), sans la règle du talon
   touché, `talon` toujours faux, `notionsNonCouvertes` sans le filtre, `trousDuParcours` sans
   le filtre de classe ou de discipline. Commit.

## Tâche 3 — Les niveaux et les inversions

1. Essais d'abord, dans `notions.test.js` :
   - les 27 notions déplacées ont leur nouveau cycle (table dans l'essai) ; `niveaux-d-energie`
     reste en `Tle` ;
   - `avertir()` rend exactement la liste des 33 inversions (triée), chacune écrite
     « clé (cycle) suppose clé (cycle) ».
   Lancer : échec.
2. `notions.js` : `avertir()`, qui compare les rangs dans `CYCLES`.
3. `maths.js`, `physique.js`, `chimie.js` : les 27 cycles, rien d'autre sur ces lignes.
4. Vert, suite verte. Mutants : `>=` au lieu de `>`, un cycle oublié, la liste qui ignore les
   talons. Commit.

## Tâche 4 — L'outil `npm run notions`

`bilan` (talons comptés par discipline et cycle), `controle` (défauts puis avertissements),
`notion <clé>` (sorte, talon), `talons` (les trous, par cycle puis discipline). Pas d'essai
automatique (l'outil n'en a pas) : chaque commande lancée, sa sortie relue et consignée au
registre. Commit.

## Tâche 5 — Les documents

- `NOTIONS.md` : § 2 (deux fichiers), § 3 (règles : sorte, talons, avertissements), § 4 (les
  commandes), § 7 (ajouter une notion : sa sorte ; un talon ; un talon qui reçoit son étape).
- À la racine : `CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md` et `JEUX-DE-CALCUL-CUBE-ET-ECHECS.md`,
  avec en tête les décisions du 11/12 ; corrections : le bloc « Mise à jour » écrit deux fois,
  « S1 à S3 » (la carte dit U1 à U3), l'état d'E3, l'alerte du fichier de verrou (périmée :
  `npm ci` passe).
- `audits/` : les trois rapports, avec une ligne en tête (talons rangés dans `talons.js`,
  domaine « mesure », 27 déplacements, `niveaux-d-energie` gardé en Tle).
- `ETAT-DE-LA-PLATEFORME.md`, `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, `olympiade/REPRISE.md`
  (150 lignes au plus) : la tranche, E4 en pause.
- Registre d'exécution. Commit.

## Relecture

Un relecteur neuf (le modèle le plus capable), sans mes conclusions : le diff de la branche, la
conception, les fichiers de la livraison. Chaque Important reproduit par un essai avant d'être
corrigé ; chaque mineur consigné. Puis le registre complété, et l'arrêt : Jérôme lit, décide
de la poussée.
