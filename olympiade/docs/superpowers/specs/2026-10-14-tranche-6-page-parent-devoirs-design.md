# Tranche 6 — page parent et devoirs : conception courte

> Écrite le 14/10/2026, après cadrage avec Jérôme. Elle s'appuie sur la
> conception générale (`2026-10-09-exerciseur-algebre-design.md`) et sur
> celles des tranches 2 à 5, et ne reprend que ce que la tranche change.
> Brief : §9 (deux couches), §10 (page parent), §8 (défi du prof), §11.

## Ce qu'on construit

Une **page parent** réservée au compte de rôle `parent`, avec un onglet par
enfant (Côme, Saul, Lélio : comptes `come`, `saul`, `lelio`), qui montre pour
chacun ce que le brief réserve au parent (taux par compétence sur la fenêtre,
répartition des erreurs par type, courbe de maîtrise, temps médian,
historique des sessions, records de défi) ; des **devoirs** (un quota
d'exercices dans un périmètre, avant une date) que le parent donne et dont il
récupère l'avancement, calculé depuis l'historique ; la **réinitialisation**
d'une compétence ou de tout. Rien d'autre : pas de fractions (tranche
suivante, pour Saul), pas de notification, pas de texte libre.

## Décisions de cadrage

- **Suivi multi-enfants et devoirs dans la même tranche** : la page a tout
  de suite son usage de professeur.
- **Un devoir est un quota à atteindre** (« 20 exercices du niveau 3 avant
  vendredi »), pas une série figée : l'engin tire comme d'habitude dans le
  périmètre ; tout item du périmètre compte, joué « dans » le devoir ou non.
- **Le défi du prof hebdomadaire disparaît** : les devoirs le remplacent (le
  parent peut jouer et se donner le même devoir).
- **Les devoirs vivent à part** (approche 1) : `data/devoirs/<eleve>.json`,
  écrit par le serveur seul ; l'avancement n'est jamais stocké, il se calcule
  depuis l'historique de la progression. Le parent n'écrit jamais la
  progression (sauf la réinitialisation, faite par le serveur), l'enfant
  n'écrit jamais les devoirs : aucun conflit d'écriture.
- **Le temps** (médian, par compétence) n'apparaît que sur la page parent et
  dans le défi, jamais chez l'enfant.

## 1. Comptes et accès

Les comptes gardent leur forme (`comptes.json`, rôle `eleve` ou `parent`,
créés par `outils/compte.js`). Les enfants, c'est l'ensemble des comptes de
rôle `eleve`.

- `/parent` sert `client/parent.html` au rôle `parent` ; un autre rôle est
  renvoyé (302) vers `/`. Après connexion, un parent est envoyé sur
  `/parent`, un élève sur `/` (la page de connexion lit le rôle rendu par
  `POST /api/connexion`). L'en-tête du jeu montre « Page parent » au rôle
  parent ; la page parent montre « Jouer » et « Se déconnecter ».
- Routes parent, derrière la garde de session puis une garde de rôle (403
  sinon), identifiant d'élève vérifié comme à la connexion (lettres, chiffres,
  tirets ; 404 si le compte n'existe pas ou n'est pas un élève) :
  `GET /api/parent/eleves` → `[{ identifiant }]` ;
  `GET /api/parent/progression/:eleve` → le fichier tel quel (`{}` s'il
  n'existe pas) ;
  `GET /api/parent/devoirs/:eleve` ; `POST /api/parent/devoirs/:eleve`
  (créer) ; `PUT /api/parent/devoirs/:eleve/:id` (modifier : `nombre`,
  `echeance`, `clos`) ; `DELETE /api/parent/devoirs/:eleve/:id` ;
  `POST /api/parent/reinitialiser/:eleve` avec `{ competence: 'SIGNE',
  confirme: true }` ou `{ tout: true, confirme: true }` (400 sans `confirme`).
- Côté enfant : `GET /api/devoirs` → ses propres devoirs.
- Fichiers : `data/devoirs/<eleve>.json`, un tableau de devoirs, écrit par
  `ecrireAtomique`, relu à chaque requête, couvert par `outils/sauvegarde.sh`
  (qui copie tout `data/`).
- Réinitialisation : une compétence → sa fenêtre vidée et ses items retirés
  de l'historique (rattachés par le gabarit) ; `tout` → une progression neuve
  qui garde `nomApp`, `creature` et `defis` (jamais de perte de ce qui a été
  gagné). Dans les deux cas `modifieLe` est daté maintenant, pour que
  l'appareil de l'enfant prenne la version du serveur à son prochain
  chargement ; `niveauxOuverts` n'est pas touché (jamais reverrouillé).

## 2. La page parent : le suivi

`client/parent.html` + `client/js/parent.js` (la page) + `client/js/suivi.js`
(calcul pur). Même feuille de style, mobile d'abord.

Disposition : un onglet par enfant ; pour l'enfant choisi :
- **résumé** : dragon et stade, compétences maîtrisées / 11, niveaux
  ouverts, dernière session (date, items, justes), records de défi ;
- **suivi par niveau** : par compétence, taux sur la fenêtre (« 7 / 10,
  maîtrisée »), erreurs par type sur l'historique (libellés courts), temps
  médian, courbe de maîtrise (taux glissant sur dix tentatives, un point par
  item de la compétence, SVG sans bibliothèque) ;
- **sessions** : les vingt dernières (date, items, justes, suggestion) ;
- **devoirs** (§3) ;
- **réinitialisation** : une compétence ou tout, confirmation en deux temps.

`suivi.js` : `competencesDuGabarit(id)` ; `bilanCompetence(progression,
code)` → `{ taux, nbTentatives, maitrisee, erreurs: { code: n }, tempsMedian
}` (taux et maîtrise par `etatCompetence`, erreurs et temps sur l'historique,
médian en secondes entières, `null` sans tentative) ; `courbeMaitrise(
progression, code)` → `[{ date, taux }]` ; `resumeEleve(progression)` ;
`dessinerCourbe(points)` → SVG (`viewBox 0 0 300 80`, ligne, dernier point
marqué, vide gracieux). `LIBELLES_ERREURS` dans `gabarits.js`, à côté des
compétences, un libellé court par code (un test vérifie que chaque code des
tables en a un).

La page ne juge rien, ne rejoue rien ; elle relit à chaque changement
d'onglet et sur « Actualiser ». L'historique étant borné à 200 items, la
courbe et les erreurs portent sur ces 200 derniers, et la page le dit.

## 3. Les devoirs

Un devoir : `{ id, niveaux: [3], competences: null | ['FACT_COMMUN'],
nombre: 20, creeLe, echeance: '2026-10-17', clos: false }`. `niveaux` non
vide, numéros connus ; `competences` parmi celles de ces niveaux, ou null ;
`nombre` de 1 à 100 ; `echeance` au format AAAA-MM-JJ ; `id` tiré par le
serveur.

`client/js/devoirs.js` (pur) : `dansPerimetre(devoir, item)` (par le gabarit
→ niveau et compétences) ; `avancement(devoir, progression, maintenant)` →
`{ fait, justes, erreurs: { code: n }, etat }` : items de l'historique dont
la date est ≥ `creeLe` et < lendemain de l'échéance, dans le périmètre ;
`etat` = `clos` si clos, `fait` si `fait ≥ nombre`, `en retard` si
l'échéance est passée, `en cours` sinon ; `libelleDevoir(devoir)` (« Niveau
3 · 20 exercices avant vendredi 17 octobre »).

Chez l'enfant (`interface.js`) : au chargement et à chaque retour sur Jouer,
`GET /api/devoirs` ; un bloc « Devoirs » en haut de l'écran Jouer, un par
devoir non clos, avec son avancement recalculé après chaque réponse, et
« Travailler ce devoir » : l'engin est restreint au périmètre (`choisirItem`
avec `niveaux` et `competences`, option nouvelle), rappel visible « Devoir :
niveau 3 · 8 / 20 » et « Quitter le devoir ». Les tentatives comptent dans la
progression comme d'habitude. Quota atteint : « fait ! », le bloc reste
jusqu'à ce que le parent close. Hors ligne : le dernier état des devoirs lu
est gardé en localStorage par compte (commodité d'appareil).

Chez le parent : formulaire « Donner un devoir » (niveaux à cocher,
compétences dépliables, nombre par défaut 20, échéance par défaut dans sept
jours) ; liste des devoirs avec état, « 7 / 20, 5 justes », erreurs par type,
« Clore » et « Supprimer » ; les clos restent, repliés.

## 4. Tests et vérification

- `test/serveur.test.js` : rôles (`/parent`, 403, 401) ; `eleves` sans
  hachage ; `progression/:eleve` ; identifiant suspect refusé ; devoirs :
  créer (validation), modifier, clore, supprimer, écriture atomique, relu à
  chaque requête ; `/api/devoirs` rend les siens seuls ; réinitialisation :
  compétence (fenêtre et historique), tout (nom, dragon, défis gardés),
  `modifieLe` plus récent, `confirme` exigé.
- `test/suivi.test.js` : taux et maîtrise cohérents avec `etatCompetence` ;
  erreurs par type via le gabarit ; médian pair, impair, vide ; courbe (un
  point par item, taux glissant, dates croissantes) ; résumé ; SVG bien formé
  et vide gracieux ; chaque code d'erreur des tables a un libellé.
- `test/devoirs.test.js` : périmètre (niveaux ; niveaux + compétences) ;
  dates (avant création non compté, jour d'échéance compté, lendemain non) ;
  états ; erreurs par type ; `libelleDevoir`.
- `test/adaptatif.test.js` : `choisirItem` avec `competences` reste dans le
  périmètre sur cent tirages.
- Écran (Playwright, 390 px, clair et sombre, comptes d'essai `come`, `saul`,
  `lelio` et un parent) : page parent (onglets, résumé, un niveau avec
  erreurs, temps et courbe, sessions) ; devoir créé et listé ; chez l'enfant,
  bloc « 0 / 20 », « Travailler ce devoir », trois items dont une erreur,
  « 3 / 20 » ; retour parent : « 3 / 20, 2 justes » et l'erreur nommée ;
  réinitialisation d'une compétence avec confirmation ; un élève sur
  `/parent` renvoyé au jeu. Aucune erreur console, pas de défilement.

## Hors de cette tranche

Les fractions (Saul), un contenu CM2 (Lélio), les notifications, un devoir
en série figée, le défi du prof hebdomadaire (abandonné), le script de
concaténation.
