# Chantier 3 — le journal du jeu : la vérité dans l'appli, la synchronisation, la page du parent

> Écrite le 04/12/2026, sur le feu vert de Jérôme du même jour (« go pour le chantier 3 »).
> Plan d'ensemble : https://claude.ai/artifact/Hj26TXbfmGkgNFUvjz9BG9 (sept chantiers ; le 1,
> le registre des cartes, et le 2, le journal par enfant dans le jeu, sont en ligne).
> Deux dépôts sont touchés : celui-ci (branche `chantier-3-journal-du-jeu`) et le jeu
> (`/home/molina/APK_math_physique`, branche `depot-du-journal`).
> **Les choix marqués « à confirmer » sont de Claude : Jérôme tranche avant la mise en ligne.**

## 1. Le principe

Depuis le chantier 2, le jeu tient un **journal** : une liste de faits datés, qu'on ne fait
qu'allonger (« le 5 décembre à 17 h 12, l'étape parts1 a été traversée »). Ce journal vit
dans le navigateur : un par appareil, et personne d'autre ne le voit.

Le chantier 3 lui donne une maison : l'appli garde **un journal par enfant**, dans un
fichier. C'est **la vérité**. Chaque appareil y dépose ses faits et y reprend ceux des
autres. La page du parent la lit.

Trois principes, les mêmes que partout ici : **rien ne se perd** (on ajoute des lignes, on
n'en retire jamais) ; le serveur **fait peu** (il range, il ne juge pas) ; **aucune
dépendance** de plus.

## 2. Trois règles : à qui est un fait ? (à confirmer)

Le stockage du jeu est par navigateur, pas par compte. Il faut donc dire à qui va un fait.

| Règle | Ce qu'elle dit |
|---|---|
| **1. Qui joue** | Un fait noté pendant qu'un compte est connecté porte son nom. Sinon, il porte celui de l'enfant à qui l'appareil est rattaché. Sinon, il n'a pas de nom. |
| **2. Le dépôt** | Quand un élève est connecté, le jeu dépose dans son journal les faits à son nom, quel que soit l'appareil. Le parent ne dépose jamais rien. |
| **3. Le rattachement** | Le jeu pose une fois la question : « Cet appareil est-il à toi ? ». Oui : les faits sans nom deviennent les siens, et l'appareil reçoit son journal. Non : l'appareil ne reçoit rien, et la question n'est plus posée à ce compte. |

Pourquoi la règle 3 : un fait déposé ne se retire plus. Sans question, une connexion
d'essai en compte enfant sur le PC de Jérôme verserait ses faits d'essai dans la vérité de
l'enfant. Un appareil se détache par le bouton « Ce n'est pas mon appareil » de la liste.

## 3. Le fichier

`data/journal/<compte>.jsonl` : **une ligne par fait**, en JSON. On n'écrit qu'à la fin
(`fs.appendFileSync`). Une ligne, c'est le fait du jeu, avec deux retouches du serveur :
`qui` vaut toujours le compte connecté, et `recu` donne l'heure du serveur à l'arrivée.

    {"id":"7c1e…","quand":"2026-12-05T16:12:03.000Z","qui":"lelio","appareil":"a3f0…","fait":"etape-traversee","sur":"parts1","recu":"2026-12-05T16:12:09.512Z"}

- Un fait déjà rangé (même `id`) n'est pas rangé deux fois : le serveur relit le fichier.
- Une ligne abîmée est sautée à la lecture, jamais effacée ; elle garde son rang.
- Le **rang** d'une ligne (0, 1, 2…) sert de repère : « donne-moi tout depuis la ligne 42 ».
- Ce format se charge tel quel dans PostgreSQL le jour où il le faudra (une ligne, un fait).

`data/journal/` entre dans `.gitignore` : ce sont des données d'enfants.

## 4. Les deux routes

**`POST /api/journal`** (élève seulement). En-tête `X-Journal-Compte` obligatoire : le
compte pour lequel la page dépose. S'il n'est pas celui de la session : `403 autre-compte`
(la garde de la tâche 12, « une page, un compte »). Corps :

    { "faits": [ …200 au plus… ], "depuis": 42 }      // depuis : null = « ne me rends rien »

Réponse `200` :

    { "curseur": 57, "faits": [ … ], "encore": false, "recus": 3, "connus": 1, "refuses": 0, "reparti": false }

- `faits` : les lignes rangées à partir de `depuis` (500 au plus, `encore` dit s'il en
  reste), sans celles que la page vient d'envoyer, et sans `recu`.
- `curseur` : le rang où reprendre la prochaine fois.
- `reparti` : vrai si `depuis` dépassait la longueur du fichier (fichier restauré d'une
  sauvegarde plus ancienne). La page oublie alors ce qu'elle croyait déposé et renvoie tout.
- Un `200` veut dire : tout l'envoi a été traité. La page ne renvoie plus ces faits, même
  les refusés.

Un fait est **refusé** s'il n'a pas la forme d'un fait du jeu (règles de `journal.js`,
reprises dans `outils/journal-du-jeu.js`), s'il porte le nom d'un autre, s'il pèse plus de
1000 signes ou porte plus de 12 champs. Les champs inconnus d'un fait bien formé sont
**gardés** : une version plus récente du jeu peut noter des faits que ce serveur ne connaît pas.

**`GET /api/parent/journal/:eleve`** (parent seulement) : `{ faits, lignes, illisibles }`,
les faits avec leur `recu`.

## 5. Du côté du jeu

- `src/lib/depot.js` (pur, testé) et `depot.svelte.js` (vivant), branchés comme `hote.js` :
  sans adresse de retour, aucun appel. Les adresses : `api/compte` et `api/journal`, à côté
  de l'adresse de retour.
- Quand : à chaque affichage de l'accueil, et quand le joueur revient sur l'onglet.
- Une page du navigateur, `jeu-physique:depot:v1`, retient le curseur, les faits déjà
  déposés et les comptes qui ont répondu non. Si elle se perd, tout est renvoyé : sans danger.
- **L'accord des doubles.** Le jeu tient encore deux anciennes mémoires en double (le carnet
  du parcours, la collection du Chimiodex), et les recopie dans le journal à chaque
  démarrage. Après une réception, elles sont remises d'accord avec le journal. Sans cela,
  un « Tout effacer » fait sur un autre appareil serait défait au démarrage suivant.
- La collection montrée par la carte, l'océan et la liste est calculée d'après le journal :
  une carte gagnée ailleurs apparaît tout de suite.
- **« Tout effacer » vaut pour tous les appareils de l'enfant** (à confirmer). C'est le sens
  du journal réuni. La vérité, elle, garde tout : le parent voit ce qui a été effacé.

## 6. La page du parent

Une section « Jeu de sciences » par enfant : étapes traversées, cartes gagnées, dernier
dépôt, nombre d'appareils, et les vingt derniers faits en phrases (« Étape parts1
traversée »). Les calculs sont dans `client/js/journal-du-jeu.js`, pur et testé en Node.
Les étapes et les cartes sont nommées par leur identifiant (`parts1`, `hydrogene-2`) : les
titres vivent dans le jeu, ils viendront avec la réunion des dépôts (chantier 4).
Tout ce qui vient du fichier d'un enfant est posé par `textContent`.

## 7. Ce qui est hors chantier, et les limites

- **L'APK ne dépose pas** : il n'a pas d'hôte. Ce sera le chantier 5 (appareil rattaché,
  hors ligne). Un jeu ouvert sans passer par l'appli (`/jeu-physique/` tapé à la main) ne
  dépose pas non plus.
- **Sur un appareil partagé**, la carte du jeu reste celle de l'appareil : elle mêle ce
  qu'y ont fait ses joueurs. La vérité, elle, est bien rangée par enfant. Avec un PC par
  enfant, le cas est rare.
- **L'horloge de l'appareil** date les faits. Une horloge très fausse fausse l'ordre ;
  `recu` garde l'heure du serveur. Le serveur ne corrige rien.
- **Les règles de forme d'un fait sont écrites deux fois**, dans le jeu et ici, jusqu'à la
  réunion des dépôts (chantier 4).
- **La sauvegarde** : `outils/sauvegarde.sh` copie `data/`, donc le journal, mais **aucune
  tâche planifiée ne le lance** aujourd'hui. À décider avec Jérôme, hors de ce chantier.
- L'ordre de mise en ligne est libre : un jeu ancien avec ce serveur, ou l'inverse, ne
  casse rien (le jeu traite un 404 comme « injoignable »).

## 8. Vérifications

`npm test` ici, `vitest` dans le jeu. Routes essayées sur un serveur jetable
(`creerApplication`, données temporaires, comptes d'essai). Page du parent et question du
rattachement regardées à 390 px, clair et sombre, avant d'annoncer un rendu.
