# PROCHAINE TRANCHE — Tout ce que l'ancienne appli fait encore seule passe dans le jeu (V2-E·c, second temps)

*Écrit par claude.ai le 23/12/2026, depuis `main` à `de126e9`. « Lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme. **Rien n'est retiré dans cette tranche** : elle rend le retrait possible, il viendra juste après.*

## Où on en est

Les PR #111 (calcul littéral de seconde) et #112 (case vide) sont fusionnées. Essais relancés par claude.ai sur `de126e9` : 4 792 pour le jeu, 850 pour l'appli, tous verts.

Réponses aux questions laissées aux journaux :

- **DIST et SIGNE** : oui, `lit-developper` les range aussi (partie B).
- **La porte de l'île « Les parenthèses »** : oui, elle ouvre la séance du jeu (partie B).
- **Le message de la case vide, trop tôt** : il attend que l'élève quitte une case en laissant l'autre vide, ou touche la zone de « Valider ». Pas dès la première case remplie.
- **Des formes sans case devant la lettre seule** : non, pas maintenant.

## PARTIE A — Isoler une grandeur, et les lois affines

Deux compétences de seconde n'existent que dans l'ancienne appli. Les écrire au moule du jeu, avec les tables d'erreurs et les messages de `gabarits-physique.js`.

| Gabarit | Exemple → réponse | Reprend |
|---|---|---|
| `iso-produit` | P = m·g, isole m → **P/g** ; z = ½·g·t², isole g → **2z/t²** | les gestes de produit-quotient, `GH_ISOLER_G` |
| `iso-carre` | z = ½·g·t², isole t → **√(2z/g)** | `GN_ISOLER_K`, `GN_ISOLER_DEMI`, `GN_ISOLER_Y2`, `GH_ISOLER_T`, `GH_ISOLER_V` |
| `aff-tableau` | un tableau de valeurs → a et b de y = ax + b | `GN_AFFINE_TABLEAU` |
| `aff-graphe` | une droite tracée → a et b | `GN_AFFINE_GRAPHE` |
| `aff-nature` | linéaire, affine ou ni l'un ni l'autre, avec la preuve à compléter | `GN_AFFINE_NATURE` |

- **`iso-*` : l'élève écrit la formule**, avec la réponse par expression de la PR #111, étendue à plusieurs lettres, à la fraction et à la racine. Le pavé ne montre que les lettres de l'énoncé. Giac juge l'égalité, grandeurs positives. `2z/g` sans la racine et `z/(2g)` sont des erreurs nommées.
- **Si la fraction et la racine au pavé coûtent trop cher**, garder les formes à cases de l'ancienne appli, et le dire au journal.
- Chaque réponse range aussi le geste de l'ancienne appli (champ `gestes`), comme en physique.
- **Où** : `iso-*` dans le chapitre `2nde-physique` ; `aff-*` dans un chapitre neuf, `2nde-fonctions`. La séance sans réglage ne change pas.

## PARTIE B — L'île « Les parenthèses » se joue dans le jeu

Toucher p1 à p11 quitte aujourd'hui le jeu pour `/exercices` (`adresseDeLEtape`, `App.svelte`). Désormais, l'étape ouvre **une série de 10 sur sa compétence**, dans l'écran de la séance. On revient sur la carte, au même endroit.

| Étape | Gabarit du jeu |
|---|---|
| p1 `DIST`, p2 `SIGNE` | `lit-developper` ; pour p2, seulement les tirages avec un moins devant la parenthèse |
| p3 à p7, p9, p10 | les gabarits `lit2-*` de la même compétence |
| p8 `RECO` | `lit2-factoriser-identite` : factoriser, c'est avoir reconnu |
| p11 `CANONIQUE` | un gabarit neuf, `lit1-canonique` : x² − 6x + 5 = (x − ☐)² + ☐ |

- Les codes, les étapes dorées et la progression déjà acquise ne bougent pas.
- La série marche hors ligne.

## PARTIE C — Les devoirs se font dans le jeu

« Aujourd'hui » a déjà la place du devoir, mais elle reçoit toujours `null` : les devoirs posés par le parent ne se voient que dans l'ancienne appli.

- **« Aujourd'hui » montre le devoir en cours**, en bas, avec sa date et ce qu'il reste à faire. Rien ne s'affiche les jours sans devoir. Un devoir en retard se fait encore, sans reproche.
- **Il se joue dans la séance**, sur ses compétences. Le compte avance comme aujourd'hui.
- **La page du parent garde son formulaire**, avec en plus les chapitres du jeu (« les puissances », « la physique »…) à côté des niveaux de l'ancienne appli. Les devoirs déjà enregistrés restent valides.
- **Hors ligne** : le devoir reçu à la dernière synchronisation se fait, et remonte ensuite.

## PARTIE D — L'inventaire avant retrait

Dans le journal, un tableau : chaque onglet de l'ancienne appli (Jouer, Problèmes, Carte, Jeu de sciences, Gestes, Réglages), l'aperçu du parent (`?apercu=`) et la copie hors ligne ; ce que chacun fait ; où c'est dans le jeu ; ce qui serait perdu. Avec la liste exacte des fichiers à retirer et de ceux que le serveur ou la page du parent lisent encore.

## Ce qu'on ne fait pas

Aucun retrait. Pas de compagnon. Pas de nouvelle île. Rien dans `blender/` : les figures 3D attendent la V3. Clés, compétences et codes : on ajoute, on ne renomme jamais.

## La vérification

- Chaque gabarit neuf sur 600 tirages : attendu recalculé par un autre chemin, aucune erreur égale à la bonne réponse.
- `iso-*` : au moins vingt écritures jugées par le vrai Giac, avec leur verdict attendu (justes dans tous les ordres, fausses connues, illisibles).
- Sur le vrai serveur, données jetables : les onze étapes de l'île se jouent sans que l'adresse passe par `/exercices` ; une réussite fait avancer le bon code ; un devoir posé par le parent apparaît, se fait en partie hors ligne, et son compte remonte ; un ancien devoir marche encore.
- À 390 px, avec captures lues. `npm test` vert à la racine.

## Le journal

`journal/2026-12-??-tout-dans-le-jeu.md`. Une branche, un journal, une PR. Si la tranche est trop grosse, faire B et C d'abord, ouvrir la PR, puis A. Commentaires en français. Dater par `git log`. Jamais les comptes des enfants.
