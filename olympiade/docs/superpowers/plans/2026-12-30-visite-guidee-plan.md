# La visite guidée — le plan d'exécution (30/12/2026)

La conception (`../specs/2026-12-27-visite-guidee-design.md`, validée par Jérôme le 30/12) laisse
au constructeur « le découpage en tranches et l'ordre de construction ». Le voici.

**L'ordre suit le risque, pas la valeur** : la pièce la plus risquée (l'index d'apparition, T5)
vient tard, et la conception lui donne un repli écrit d'avance. Chaque tranche part verte et
laisse l'arbre vert ; aucune ne met quoi que ce soit en ligne.

## T1 — Le jeu suit son adresse

Le socle. Sans lui, aucun arrêt ne conduit nulle part.

- `estUneAdresseDeVisite(hash)`, pur, dans `jeu-physique/src/visite/adresses.js`. **Portée
  étroite**, comme la conception l'impose — **dix formes** : `#portes`, `#carte`, `#chapitres`,
  `#chapitre-<clé>`, `#reviser`, `#ocean`, `#ocean-cartes`, `#ocean-mer-<clé>`,
  `#ocean-archipel-<clé>`, `#ocean-ile-<clé>`. **Dehors** : les épisodes, les séances, les étapes
  du moule, `#film-…`, `?geste=` — le démarrage y pose des champs qui ne sont pas tous des
  `$state`, et `vue` y vaut souvent « auto », qui se déduit de l'hôte et non de l'adresse.

  **Dehors aussi, et décidé en commençant : `#chercher` et `#liste`.** `#chercher` n'ouvre le
  panneau de recherche que par une `const` lue au démarrage (`rechercheAuDepart`) : un arrêt qui
  le viserait changerait l'adresse sans rien montrer de particulier — l'anti-but « un arrêt qui
  casse en silence », atteint par la porte de derrière. `#liste` est une adresse de mise au point,
  et la conception n'énumère que l'océan, les portes, les chapitres et le monde.
- `etatDeLAdresse(hash)`, pur, même fichier : rend `{ vue, lieuDeLOcean, zoomDuMonde,
  chapitreOuvert, porte }` — exactement ce que le démarrage d'`App.svelte` calcule aujourd'hui
  en ligne. C'est la fonction que l'essai « le même état qu'au démarrage » interroge.
- Dans `App.svelte` : `allerALAdresse(hash)` applique cet état, et un écouteur de `hashchange`
  l'appelle. **Le démarrage devient un cas particulier** — « aller à l'adresse qu'on a en
  arrivant » — mais il garde ses champs hors portée (épisodes, séance, aperçu).

**Essais** : le reconnaisseur accepte les onze formes ; il **refuse** `#ocean-notions`, une île
qui n'existe pas, un chapitre inconnu, `#ep2`, `#seance-physique-2nde` (sans cet essai-là, le
précédent ne vérifie rien) ; `etatDeLAdresse` rend pour chaque forme le même état que le
démarrage.

## T2 — Ce qu'une visite dit

Deux fichiers de données dans `commun/`, parce que le conteneur ne voit pas `journal/`.

- `commun/visites.js` : `VISITES`, une seule entrée, `tour` (« Le tour du propriétaire »),
  trois ou quatre arrêts, le dernier étant la page du parent (T6 pose la couture). Un arrêt est
  `{ adresse, phrase, cible: null }`.
- `commun/nouveautes.js` : `NOUVEAUTES`, une entrée par fonctionnalité, `{ cle, date, phrase,
  adresse, cible: null }`. On y écrit dès maintenant les fonctionnalités du 30/12 (le rail de la
  relecture, le battement) : c'est la règle de la décision 11.
- `visiteDesNouveautes(nouveautes, vues)` : filtre sur les clés non vues, **plafond de quatre**,
  les quatre plus récentes, et le reste annoncé par le dernier arrêt.

**Essais** : chaque `adresse` de `visites.js` et de `nouveautes.js` passe `estUneAdresseDeVisite`
(c'est l'essai que l'approche A ne permettait pas) ; une entrée jamais marquée vue s'affiche
**quelle que soit sa date**, même antérieure à la version servie ; le plafond de quatre, et ce
que dit le dernier arrêt au-delà.

## T3 — Le bandeau, et les deux portes

- `jeu-physique/src/visite/Visite.svelte` : numéro (`3 / 8`), phrase, « Arrêter »,
  « Suivant ▸ » ; `←`, `→`, `Échap` au clavier, **muets quand le curseur est dans une case de
  saisie**. Il emprunte sa forme au conférencier, pas son principe : il **conduit** le vrai écran.
  **En bas, pleine largeur** (décision 8, maquette du 28/12), et il ne recouvre jamais ce que
  l'arrêt fait regarder.
- La porte « une visite au choix » : visible pour un élève de la **famille `demo`** — la règle se
  lit dans les données, jamais sur un nom de compte en dur (décision 12).
- La note du navigateur `jeu-physique:visite:v1`, lue **et effacée en la prenant**, sur le modèle
  de `src/lib/hote.js` ; effacée aux mêmes moments par `client/js/note-du-jeu.js`. Elle ne
  contient **que des clés de nouveautés**. Sans note, aucun lien ne lance de visite : il ouvre
  le jeu.

**Essais** : le pas suivant pose l'adresse de l'arrêt et avance le numéro ; les flèches se
taisent dans une case de saisie ; la porte ne s'ouvre pas pour un élève d'une autre famille ;
la note se lit une fois et une seule.

## T4 — Le repère

`data/parents/<identifiant>.json`, deux champs : `{ vuJusquAuCommit, nouveautesVues }`. Écrit par
les **seules** routes du parent, modèle de la règle du 25/12 (« le serveur est maître »).

- `olympiade/outils/repere-du-parent.js`, pur.
- `GET /api/parent/nouveautes` (lit) et `POST /api/parent/nouveautes/vu` (**le seul** qui
  avance le repère). Garde : rôle parent, et sa famille.
- `data/parents/` entre dans `outils/sauvegarde.sh`.

**Essais** : le repère n'avance **que** par la route du bouton « vu » — ni au dépôt d'une
progression, ni à l'ouverture de la page, ni à la fin d'une visite ; **sans repère (première
ouverture), le serveur le pose à la version servie** et l'avis est muet (décision 13) ; un élève
reçoit 403 ou 404, selon la garde partagée des routes du parent.

## T5 — L'index d'apparition

**La pièce la plus risquée.** Un script de build écrit dans le `dist` servi la suite ordonnée des
versions et, par clé, la version où la clé est apparue. Quatre sources : `ocean/catalogue.js`
(îles **et étapes**), `ocean/cartes-de-notion.js`, `ocean/figures.js`, et les **quatre** fichiers
de notions écrits à la main (`notions/{maths,physique,chimie,informatique}.js`, une notion par
ligne, clé en premier — on relève à la ligne, sans importer une révision ancienne).

**Le repli est écrit d'avance** (conception) : si elle résiste, on se contente de l'écart entre la
version servie et la précédente, et la planche dit « depuis la version précédente ». Rien d'autre
dans le dessin ne change. **On ne s'acharne pas** : au troisième essai infructueux, on prend le
repli et on le dit.

## T6 — La planche et l'avis

Sur `prive/parent.html`, au modèle du `bandeau-alerte` qui existe déjà.

- Les nombres des **quatre sortes** (îles, notions, cartes de notion, figures) ; les étapes
  comptées **dans leur île**, jamais à part.
- La liste entière en dessous de 6, un **échantillon de 3** au-delà, « + 416 autres ».
  L'échantillon est tiré **avec le repère pour graine** : figé tant que le repère ne bouge pas.
- Chaque nom est un lien **vers l'île qui porte la chose**, jamais vers la chose. Une notion que
  nulle île ne porte est **nommée sans être cliquable**.
- Le bouton qui lance la visite des nouveautés (il dépose la note et part dans le jeu), et le
  bouton « vu ».
- **L'avis se tait** quand `verifierLaCopie` signale une divergence : mieux vaut muet que menteur.

**Essais** : l'échantillon ne bouge pas tant que le repère ne bouge pas ; l'avis est muet sans
repère ; l'avis est muet sur une divergence ; aucune visite, aucune note, n'expose une donnée
d'enfant.

## Ce qui est vérifié à la fin, et pas seulement par des essais

- `npm test` vert à la racine (Node 24, pas le v20 du shell).
- Un **banc Playwright** `jeu-physique/essais/visite_guidee.py`, données jetables, qui joue le
  tour du propriétaire d'un bout à l'autre, et **lit chaque capture** — la règle de la maison.
- Le banc **mesure** que le bandeau ne recouvre pas ce que l'arrêt fait regarder, au lieu de le
  regarder : c'est la leçon du 30/12 (« un banc qui mesure vaut mieux qu'un banc qui regarde »).
- Les mots des arrêts sont **soumis à Jérôme** avant la mise en ligne : la conception dit que
  c'est lui qui parlera par-dessus.
