# V2-E — « une seule application » : la réflexion sur l'Olympiade / l'entraînement

*Écrit par claude.ai le 22/12/2026, après l'audit du dépôt à `fea8967` (PR #104 : la calculatrice partout + un seul monde, faits). Prépare la dernière tranche structurelle de la V2. Décisions prises le 22/12 — voir § 6.*

## 1. L'état réel : le bon moteur est déjà dans le jeu

Beaucoup de la peur « l'entraînement est éparpillé » est **déjà réglée**. Dans le jeu :

- **`commun/adaptatif.js`** — le moteur adaptatif (fenêtre de maîtrise, poids, rappel espacé) est déplacé dans le socle commun, avec ses essais (la tranche E1 du plan du 09/12 est faite).
- **`jeu-physique/src/seance/`** — la séance (`seance.js`), ses **programmes** (`programmes.js`), ses **modes** (trous, tuiles, chasse à l'erreur : `modes.js`, `Chasse.svelte`, `Tuiles.svelte`), et l'écran **« Aujourd'hui »**. La séance tire une série « sur ce qui est fragile », vérifiée par Giac, la progression lue et écrite sur le serveur.
- **`jeu-physique/src/olympiade/`** — les gabarits : vecteurs, fonctions, calcul littéral, ce2, quatrième. **Tout en maths.**

Autrement dit : le moteur d'entraînement du brief vit maintenant **dans le jeu**, et la séance du jour s'en sert.

## 2. Ce qui reste en double : l'ancienne appli `olympiade/client/`

L'ancienne appli Algèbre existe encore **en entier**, et c'est elle qu'il faut dissoudre. Son menu (`index.html`) garde, en plus de ce que le jeu fait déjà :

- **Les Problèmes** (`data-ecran="physique"`, `gabarits-physique.js`, `chute_libre.js`) — l'entraînement de **physique**.
- **Les Gestes** (`data-ecran="gestes"`, `gestes.js`) — les gestes de calcul/physique.
- **Le Jeu de sciences** (`data-ecran="sciences"`).
- **L'arcade** (`data-ecran="jeu"`, `asteroides.js`, le casse-briques) — « Jouer ».
- **Le dragon** (`creature.js`).
- Et ses propres carte, devoirs, réglages, page parent (doublons des versions du jeu).

**Le vrai manque dans le jeu, c'est l'entraînement de physique** : la séance sait entraîner les maths, pas (encore) la physique. Les Problèmes et les Gestes de l'ancienne appli sont la pièce substantielle à rapatrier. L'arcade et le dragon, eux, sont de la motivation, pas de la structure.

## 3. V2-E, en trois temps (du substantiel au cosmétique)

Le but de V2-E (plan § 3.3) : *l'ancienne appli se dissout, `/exercices` disparaît quand ses morceaux ont leur place.* On le fait **en trois tranches**, la plus utile d'abord :

- **E-a — L'entraînement de physique dans la séance (le cœur).** Les **Problèmes** et les **Gestes** deviennent des **séries d'entraînement** attachées à des notions, dans le même moteur que les maths (gabarits au moule de `gabarits.js`, saisie à trous / tuiles, vérifiée par **Giac**, QCM réservé à la chasse à l'erreur), avec le passage à **plusieurs programmes par classe**. On branche le **pont découverte → entraînement**. **C'est la tranche qui rend l'appli « moins éparpillée ».** → brief écrit dans `PROCHAINE-TRANCHE.md` (22/12).
- **E-b — La salle d'arcade, et le compagnon repensé.** L'arcade (astéroïdes, casse-briques, jeu de sciences) devient **la salle d'arcade** du monde. **Le dragon ne revient pas tel quel.** Voir § 6.
- **E-c — Retirer `/exercices`.** Une fois E-a (et E-b) en place, l'ancienne appli n'a plus rien d'unique : on retire la coquille `olympiade/client/` et le raccourci. Le serveur Node reste (comptes, progression, journal, page parent) ; rien ne touche aux données des enfants.

## 4. La forme de l'entraînement de physique

Des **séries attachées aux notions** (le parcours de physique de seconde), vérifiées par **Giac** avec l'unité, mêmes modes que les maths ; on **reprend les tables d'erreurs** des gabarits de physique de l'ancienne appli plutôt que de repartir de zéro. Changement structurel clé : une classe peut avoir **plusieurs programmes** (maths **et** physique), et l'adaptatif tire « ce qui est fragile » à travers tous.

## 5. Les règles (rappel)

Rien en ligne sans l'accord de Jérôme. On ne renomme aucune clé ni compétence (le plan du 09/12 garde la structure `competences` partagée, pour qu'une compétence travaillée d'un côté compte de l'autre). Pas de score, de verrou, de chrono. Giac vérifie. Commentaires en français. Dates par `git log`. Jamais les comptes des enfants dans le dépôt.

## 6. Décisions prises (22/12)

1. **Commencer par E-a** (l'entraînement de physique), pour la **seconde** (Côme). → tranche écrite.
2. **L'arcade est gardée** (elle reviendra en salle d'arcade, E-b, au fil de l'eau).
3. **Le dragon ne revient pas** : trop enfantin pour Côme. À sa place, concevoir un **compagnon / repère plus neutre** — piste de Jérôme : un **sablier** ou autre — qui garde **l'esprit du challenge sans sanction** (rien ne se perd, pas de punition). À concevoir au moment d'E-b.
4. L'entraînement de physique démarre sur la **seconde** (déjà bâtie côté notions).
