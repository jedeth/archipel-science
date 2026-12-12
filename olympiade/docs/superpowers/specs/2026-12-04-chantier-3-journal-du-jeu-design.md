# Chantier 3 — le journal du jeu : la vérité dans l'appli, la synchronisation, la page du parent

> Écrite le 04/12/2026, sur le feu vert de Jérôme du même jour (« go pour le chantier 3 »).
> Plan d'ensemble : https://claude.ai/artifact/Hj26TXbfmGkgNFUvjz9BG9 (sept chantiers ; le 1,
> le registre des cartes, et le 2, le journal par enfant dans le jeu, sont en ligne).
> Deux dépôts sont touchés : celui-ci (branche `chantier-3-journal-du-jeu`) et le jeu
> (`/home/molina/APK_math_physique`, branche `depot-du-journal`).
> **Les choix marqués « à confirmer » sont de Claude : Jérôme tranche avant la mise en ligne.**
> Alignée le 04/12 au soir sur les correctifs de la relecture (registre :
> `docs/superpowers/plans/2026-12-04-chantier-3-registre-execution.md`).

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
| **1. Qui joue** | Un fait noté pendant qu'un compte est connecté porte son nom. Quand personne n'est connecté, ou que l'appli n'a pas encore répondu, il porte celui de l'enfant à qui l'appareil est rattaché. Sinon, il n'a pas de nom. |
| **2. Le dépôt** | Quand un élève est connecté, le jeu dépose dans son journal les faits à son nom, quel que soit l'appareil. Le parent ne dépose jamais rien. |
| **3. Le rattachement** | Le jeu pose une fois la question : « Cet appareil est-il à toi ? ». Oui : les faits sans nom deviennent les siens, et l'appareil reçoit son journal. Non : l'appareil ne reçoit rien, et la question n'est plus posée à ce compte. |

Pourquoi la règle 3 : un fait déposé ne se retire plus. Sans question, une connexion
d'essai en compte enfant sur le PC de Jérôme verserait ses faits d'essai dans la vérité de
l'enfant. Un appareil se détache par le bouton « Ce n'est pas mon appareil » de la liste.

La règle 1 a un revers, assumé (à confirmer) : si la session s'éteint, ou si l'appli ne
répond pas depuis l'ouverture du jeu, l'appareil compte pour son propriétaire. Un autre
enfant qui y jouerait à ce moment-là verrait ses faits rangés chez le propriétaire. Le jeu
redemande qui joue à l'entrée de chaque épisode, ce qui réduit ce cas sans le supprimer.

## 3. Le fichier

`data/journal/<compte>.jsonl` : **une ligne par fait**, en JSON. On n'écrit qu'à la fin
(`fs.appendFileSync`). Une ligne, c'est le fait du jeu, avec deux retouches du serveur :
`qui` vaut toujours le compte connecté, et `recu` donne l'heure du serveur à l'arrivée.

    {"id":"7c1e…","quand":"2026-12-05T16:12:03.000Z","qui":"lelio","appareil":"a3f0…","fait":"etape-traversee","sur":"parts1","recu":"2026-12-05T16:12:09.512Z"}

- Un fait déjà rangé (même `id`) n'est pas rangé deux fois : le serveur relit le fichier.
- Une ligne abîmée est sautée à la lecture, jamais effacée ; elle garde son rang.
- Le **rang** d'une ligne (0, 1, 2…) sert de repère : « donne-moi tout depuis la ligne 42 ».
- Ce format se charge tel quel dans PostgreSQL le jour où il le faudra (une ligne, un fait).
- **Un plafond de 2 Mo par journal.** Au-delà, les faits neufs sont refusés et la réponse
  porte `plein: true`. Sans plafond, un compte élève pouvait remplir le disque du serveur,
  qui est aussi celui de la production de Molina. 2 Mo, c'est des années de jeu.

`data/journal/` entre dans `.gitignore` : ce sont des données d'enfants.

## 4. Les deux routes

**`POST /api/journal`** (élève seulement). En-tête `X-Journal-Compte` obligatoire : le
compte pour lequel la page dépose. S'il n'est pas celui de la session : `403 autre-compte`
(la garde de la tâche 12, « une page, un compte »). Corps :

    { "faits": [ …200 au plus… ], "depuis": 42 }      // depuis : null = « ne me rends rien »

Réponse `200` :

    { "curseur": 57, "faits": [ … ], "encore": false, "recus": 3, "connus": 1, "refuses": 0, "reparti": false, "lignes": 57, "plein": false }

- `faits` : les lignes rangées à partir de `depuis` (500 au plus, `encore` dit s'il en
  reste), sans celles que la page vient d'envoyer, et sans `recu`.
- `curseur` : le rang où reprendre la prochaine fois.
- `lignes` : la longueur du fichier. La page s'en sert pour savoir si elle a tout lu.
- `reparti` : vrai si `depuis` dépassait la longueur du fichier (fichier restauré d'une
  sauvegarde plus ancienne). La page oublie alors ce qu'elle croyait déposé et renvoie tout.
- Un `200` veut dire : tout l'envoi a été traité. La page ne renvoie plus ces faits, même
  les refusés.

Un fait est **refusé** s'il n'a pas la forme d'un fait du jeu (règles de `journal.js`,
reprises dans `outils/journal-du-jeu.js`), s'il porte le nom d'un autre, s'il pèse plus de
1000 signes ou porte plus de 12 champs. Les champs inconnus d'un fait bien formé sont
**gardés** : une version plus récente du jeu peut noter des faits que ce serveur ne connaît pas.

**`GET /api/parent/journal/:eleve`** (parent seulement) : `{ faits, lignes, illisibles, plein }`,
les faits avec leur `recu`. La page du parent dit quand un journal est plein.

## 5. Du côté du jeu

- `src/lib/depot.js` (pur, testé) et `depot.svelte.js` (vivant), branchés comme `hote.js` :
  sans adresse de retour, aucun appel. Les adresses : `api/compte` et `api/journal`, à côté
  de l'adresse de retour.
- Quand : à chaque affichage de l'accueil, et quand le joueur revient sur l'onglet. À
  l'entrée dans un épisode, et au retour sur l'onglet au milieu d'un épisode, le jeu
  demande seulement qui joue : la carte ne change pas dans le dos du joueur, mais les
  faits suivants portent le bon nom.
- **Quinze secondes par demande.** Passé ce délai, la demande est coupée et comptée comme
  « pas de réseau » : une connexion muette ne bloque pas les synchronisations suivantes.
- **Une seule synchronisation à la fois.** Les demandes qui arrivent pendant qu'une autre
  est en route se fondent en une seule, lancée ensuite.
- Une page du navigateur, `jeu-physique:depot:v1`, retient le curseur, les faits déjà
  déposés et les comptes qui ont répondu non. Elle ne suit **qu'un compte à la fois** :
  quand un autre enfant se connecte, elle repart de zéro pour lui, et tout est renvoyé au
  besoin. Sans danger : le serveur reconnaît les doublons. Il en va de même si elle se perd.
- **Le compte change en route** (`403 autre-compte`) : le jeu redemande qui joue et
  recommence, une fois.
- **Avant de rattacher**, le jeu redemande qui joue : un « Oui » touché sur une question
  restée à l'écran après un changement de compte ne rattache personne. Il faut donc du
  réseau pour répondre oui ; sans réseau, la question reste et le jeu dit « Pas de réseau :
  réessaie dans un instant. »
- **Un « Non » ou un « Ce n'est pas mon appareil » donné pendant une synchronisation**
  n'est pas écrasé par elle : elle relit le stockage avant d'écrire sa page et de conclure.
- **Un stockage qui refuse d'écrire** : le jeu le dit au moment du « Oui », et ne repose
  pas la question de la visite après un « Non ».
- **Une traversée est comptée par joueur** : deux enfants qui traversent la même étape sur
  le même appareil ont chacun leur fait. Une carte du laboratoire, elle, n'est notée qu'une
  fois par appareil (l'atelier ne la propose plus) : voir les limites.
- **L'accord des doubles.** Le jeu tient encore deux anciennes mémoires en double (le carnet
  du parcours, la collection du Chimiodex). Quatre règles, depuis la relecture :
  - **la reprise n'a lieu qu'une fois**, sur un appareil dont le journal est vide. Dès
    qu'il contient un fait, le journal fait foi. Avant, la reprise tournait à chaque
    démarrage et pouvait défaire un « Tout effacer » venu d'ailleurs ;
  - **le carnet redit le journal** : il est remis d'accord avec lui au démarrage et à
    chaque écriture, après relecture du stockage (un autre onglet a pu écrire) ;
  - **l'accord se fait à chaque paquet reçu**, pas seulement à la fin : une longue
    réception coupée au milieu ne laisse pas de double en retard ;
  - **si le journal ne peut pas être écrit** (stockage plein ou interdit), les faits ne
    sont pas notés comme déposés, le curseur n'avance pas, et le carnet garde ce qu'il sait.

  Si la réception apporte un effacement plus récent que tout ce que l'appareil savait, le
  laboratoire repart aussi de son premier rang ; sinon il reprend où cet appareil s'était
  arrêté.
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
  enfant, le cas est rare. Deux suites : un « Tout effacer » fait par un enfant sur
  l'appareil d'un autre entre dans le journal de celui qui l'a fait ; une carte du
  laboratoire déjà gagnée sur l'appareil n'est pas notée de nouveau pour un autre joueur.
- **Un « Oui » donné par erreur** dépose pour de bon les faits sans nom de l'appareil dans
  le compte de celui qui a répondu. « Ce n'est pas mon appareil » détache l'appareil, mais
  ne reprend rien à la vérité.
- **La session dure une heure.** Si elle s'éteint pendant que le jeu est ouvert, l'appareil
  compte de nouveau pour son propriétaire, ou pour personne s'il n'est pas rattaché
  (règle 1). Sur l'appareil de l'enfant, rien ne change : ses faits partent à sa prochaine
  connexion. Sur l'appareil d'un autre, ses faits iraient au propriétaire.
- **Sans réponse de l'appli depuis l'ouverture du jeu**, même chose : l'appareil compte
  pour son propriétaire.
- **Un journal plein** : le jeu tient pour déposés les faits que le serveur refuse. Ils
  restent sur l'appareil ; la page du parent dit « plein ».
- **Des faits sans nom peuvent finir chez deux enfants** : si l'un répond oui, se détache,
  puis qu'un autre répond oui sur le même appareil.
- **Une restauration du fichier suivie de nouveaux dépôts** peut passer inaperçue : `reparti`
  ne la voit que si le fichier est plus court que le curseur du jeu. Piste : un jeton
  d'époque, changé à chaque restauration.
- **Un retour à une version du jeu d'avant le journal** : ce qui y serait joué ne serait pas
  repris au retour, puisque la reprise n'a lieu qu'une fois.
- **La vérité est déclarative** : le serveur ne vérifie pas qu'une étape ou une carte
  existe. Les noms sont montrés tels quels au parent, par `textContent`.
- **Le jeu est derrière la garde de l'appli** : on ne l'ouvre pas sans être connecté.
  L'état « personne » n'arrive donc que si la session s'éteint pendant que le jeu est ouvert.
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
