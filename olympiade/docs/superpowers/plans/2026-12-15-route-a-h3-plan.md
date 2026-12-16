# Route A, tranche H3 — rien ne se perd sans réseau : plan

**Le 15/12/2026.** Jérôme a choisi « H3 avant H2 ». Conception :
`../specs/2026-12-15-route-a-jeu-hors-ligne-design.md`, § 2 (ce que verra l'enfant, points 3 à 5),
§ 5.6 à 5.9, § 8 et § 9. Branche locale `hors-ligne-h3`, au-dessus de `hors-ligne-h1`. Rien n'est
poussé ni mis en ligne sans la demande de Jérôme.

**Le but.** H1 rend jouables sans réseau des écrans qui ne gardent pas encore tout ce qui s'y fait.
Après H3, ce qu'un enfant fait sans réseau, sur un appareil rattaché, arrive dans son compte : le
journal du jeu (déjà vrai), les réponses de « Ma séance », la progression des exercices. Et rien ne
l'interrompt au retour du réseau.

Chaque tâche : l'essai d'abord, vu en échec ; puis le code ; puis les mutants. À la fin : le banc, un
relecteur neuf, les documents.

## Tâche 1. Les sorties : « le serveur répond-il ? » (§ 5.9)

`commun/sortie.js` (le jeu et la page des exercices le lisent ; il entre dans la copie) :
- `leServeurRepond({ chercher, delaiMs = 2000 })` : `GET /api/compte`, sans cache. Une réponse
  (même 401) dit oui ; une panne, un délai dépassé ou une réponse de 500 et plus dit non (la règle du
  service worker) ;
- `PAS_DE_RESEAU = "Pas de réseau pour l'instant."`.
Essais sous `node --test` (`commun/sortie.test.js`), avec un faux réseau et un faux minuteur.

## Tâche 2. « Ma séance » ouverte sans réseau (§ 5.7)

`jeu-physique/src/seance/chez-l-hote.js`, sur un appareil rattaché (le propriétaire, lu par
`lireLeJoueur`) :
- **l'hôte ne répond pas** (à l'ouverture, ou à une redemande) : un état neuf, `SANS_RESEAU`. Le
  joueur est le propriétaire ; ses réponses vont dans le carnet à son nom (`cleDesReponses`) ; on
  redemande à l'hôte à chaque réponse. Dès qu'il nomme le propriétaire, tout part ; s'il nomme un
  autre enfant, elles attendent ;
- **personne n'est connecté** (la session s'est éteinte dans le train) : précisé pendant H3, la même
  règle que le journal du jeu, un état neuf `AU_PROPRIETAIRE` : les réponses vont au carnet du
  propriétaire, et partent à sa prochaine connexion. Sans cela, la séance reprise après le retour
  d'un réseau sans session ne gardait plus rien ;
- **pour choisir les questions** : la copie locale de la progression que garde la page des
  exercices (`algebre.progression.<propriétaire>`), si la séance sait la lire ; sinon une neuve. Elle
  ne sert qu'au tirage : rien ne part sans la version de l'hôte ;
- la règle des effacements ne change pas ; un appareil non rattaché ne change pas (en mémoire, comme
  aujourd'hui) ;
- les phrases, avec le nom du propriétaire.
Essais Vitest dans `chez-l-hote.test.js`, avec le faux hôte qui existe.

## Tâche 3. Le jeu : « Me connecter », le dépôt au retour du réseau, la séance qui attend

- `phraseDuDepot` : « Personne n'est connecté… » offre le bouton « Me connecter » (le serveur a
  répondu : le réseau est là). Il vérifie d'abord que le serveur répond (tâche 1), puis va à
  `/connexion` ; sinon « Pas de réseau pour l'instant. » ;
- **le retour du réseau** (événement `online`) relance le dépôt sans attendre la fin d'une étape.
  Au milieu d'une étape, il dépose sans rien recevoir : la carte ne change pas dans le dos du joueur
  (un mode neuf de `synchroniser`, `recevoir: false`) ;
- **après un dépôt d'élève**, les réponses de « Ma séance » qui attendent dans son carnet partent,
  même si la séance n'est pas ouverte (`envoyerLesReponsesGardees`, chez-l-hote.js) ;
- **la classe hors ligne** : le jeu la retient pour chaque compte (`algebre.classe.<compte>`, la même
  clé que la page des exercices) ; sans réseau, il prend celle du compte connu ou du propriétaire
  (sinon « Ma séance » apparaît à un élève de 4e).
Essais Vitest (`depot.test.js`, `depot-vivant.test.js`, `chez-l-hote.test.js`).

## Tâche 4. La page des exercices hors ligne (§ 5.8)

`olympiade/client/js/` :
- **le compte hors ligne** : sur un appareil rattaché, le propriétaire d'abord, puis le dernier
  compte vu (précisé pendant H3, relecture de H1 : le dernier compte peut être un frère, une sœur ou
  le parent ; le jeu suit la même règle) ; `compteHorsLigne` dans `compte-de-la-page.js` ;
- **la classe retenue** : `algebre.classe.<compte>`, écrite en ligne, lue hors ligne ;
- **la session terminée en cours de route** (un envoi, le retour sur l'onglet, le retour du réseau
  répondent 401) : un bandeau, « Ta session est terminée : tes réponses restent sur cet appareil. »,
  et « Me connecter », au lieu de partir vers la connexion au milieu d'un exercice. À l'ouverture de
  la page, rien ne change (elle part vers la connexion : rien n'est en cours) ;
- **« Me connecter »** mène à `/connexion?suite=/exercices` : la page de connexion y renvoie l'élève
  (cette seule adresse), et la page des exercices pousse alors sa copie locale ;
- **« Se déconnecter » sans réseau** efface aujourd'hui la copie locale, puis échoue : le travail
  fait sans réseau était perdu. Il vérifie d'abord que le serveur répond ; sinon « Pas de réseau
  pour l'instant. », et rien n'est effacé.
Essais sous `node --test` (`test/compte-de-la-page.test.js`, `test/note-du-jeu.test.js` pour la
page de connexion) ; le reste au banc.

## Tâche 5. La nouvelle version annoncée (§ 2, point 5 ; § 5.6)

`hors-ligne.svelte.js` : une version installée qui attend (`registration.waiting`, ou un service
worker qui passe à « installed » pendant que la page est contrôlée). Le jeu dit, sous « Prêt à jouer
sans réseau » : « Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement. »
La phrase dans `regles.js`, essayée sous Vitest.

## Tâche 6. Le banc (§ 8, étapes 3 à 5)

`essais/jouer_hors_ligne.py` : zoe passe en 2nde (« Ma séance » ne s'ouvre pas en 4e).
- **3** : sans réseau, une série de « Ma séance » commencée (une réponse au moins), des exercices
  faits dans la page des exercices ;
- **4** : le réseau revient, session ouverte : les faits dans `journal/zoe.jsonl`, les réponses de
  la séance et des exercices dans `progression/zoe.json` ;
- **5** : même chose avec la session éteinte : la page des exercices montre le bandeau et
  « Me connecter », le jeu « Me connecter » ; après la connexion, tout part ;
- la nouvelle version annoncée ; « Se déconnecter » sans réseau n'efface rien.

## Tâche 7. Relecture et documents

Un relecteur neuf ; le registre d'exécution ; la conception (« précisé pendant H3 ») ; le journal,
l'index, l'état de la plateforme ; commit sur `hors-ligne-h3`, sans pousser.
