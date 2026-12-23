# PROCHAINE TRANCHE — Le tableau de valeurs interactif (monde des fonctions) + les finitions de l'arcade

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 23/12/2026. À lire à la racine du clone, puis « lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme.*

*(Posé dans le clone par Jérôme le 23/12, fait par Claude Code le même jour sur la branche `tableau-de-valeurs`. Le bilan, les écarts et les questions : `journal/2026-12-23-tableau-de-valeurs-et-arcade.md`. Écarts : le tableau est sous le repère partout aujourd'hui (il passe à côté quand l'atelier a 600 px, ce qu'aucune page ne donne) ; le réglage de la machine n'est offert par aucune étape portrait, le recalcul est donc vérifié en Node seulement, et l'étape qui manque est une question ; un morceau de l'arcade peut porter `coordonnee: "x" | "y"` (ajout au format `{ coef, lettre }`). La version précédente de ce fichier : `git show 62a163a:PROCHAINE-TRANCHE.md`.)*

## Où on en est

`main` à `62a163a` (PR #107 : l'île du courant validée par Jérôme ; PR #108 : la salle d'arcade V2-E·b·1, faites). Cette tranche est de l'**enrichissement et du peaufinage pour la 2nde de Côme**, en deux parties indépendantes. Le gros jalon structurel qui reste (E·c, dissoudre l'ancienne appli) attend le feu vert de Jérôme et viendra après.

Jérôme a tout validé (23/12) : A le tableau de valeurs interactif ; B les finitions de l'arcade (vecteurs, le message « 1x », la calculatrice).

---

## PARTIE A — Le tableau de valeurs interactif, dans le monde des fonctions

### Le constat

Le **monde des fonctions** existe déjà (`jeu-physique/src/ateliers/mondes/fonctions.js`). Son mode **`portrait`** est le repère : le curseur choisit x, le point (x ; f(x)) s'allume avec ses deux lectures en pointillés, chaque x lâché laisse son point, « courbe » relie tout. Les **fonctions de référence** y sont déjà (les six machines : 2x + 1, x², une machine connue seulement par sa table, 1/x, x³, √x). Ce qui manque, c'est un **tableau de valeurs visible, lié au graphe dans les deux sens**.

### Ce qu'on vise

Un **tableau de valeurs** à côté du repère, et une **interactivité à double sens** entre la courbe et le tableau, pour que Côme voie « la même fonction » des deux côtés. C'est l'esprit de l'atelier : un monde à curseur, sans moteur, où l'on manipule et où le dessin montre.

### Le travail

1. **Le tableau à côté du repère.** Dans le mode `portrait`, afficher une table à deux colonnes — **x** et **f(x)** — alignée avec le repère. Les lignes sont les x déjà lâchés (les mêmes points que la courbe affiche), dans l'ordre. Sur un petit écran (390 px), la table se met sous le repère, pas à côté.
2. **Du graphe vers le tableau.** Quand on lâche le curseur sur un x (ou qu'on pose un point), **sa ligne (x ; f(x)) s'allume** dans le tableau, en même temps que le point et ses pointillés. Le dernier posé est mis en avant des deux côtés.
3. **Du tableau vers le graphe.** Quand on **touche une ligne du tableau**, le **point correspondant s'allume sur la courbe** (avec ses pointillés), et réciproquement. C'est le même geste des deux côtés : toucher ici éclaire là. (Un lecteur d'écran lit la ligne « x = 3, f(x) = 9 ».)
4. **Giac donne les valeurs exactes.** La valeur écrite dans la colonne f(x) est **exacte** : pour √x en 2, « √2 » (pas 1,41…) ; pour 1/x en 3, « 1/3 ». Giac calcule la valeur exacte à afficher ; la **courbe**, elle, peut rester tracée numériquement comme aujourd'hui. C'est la règle du projet : la vérité passe par le CAS.
5. **Les fonctions de référence.** Le réglage qui choisit la machine est déjà là (x², 1/x, √x, x³, l'affine) : le tableau se **recalcule** quand on change de fonction. Les cas sans image (1/x en 0, √x en négatif) laissent une case vide (« — »), pas un faux nombre.

### Ce qu'on NE fait PAS

On **ne touche pas** au moteur des autres modes (machine, croisement, variations, course, miroir, signes, modele) ni aux autres mondes. On **n'ajoute pas** de fonction de référence nouvelle (on se sert des six machines en place). Pas de score, pas de verrou.

### Questions probables (à mettre au journal)

- Le tableau vit-il dans **`portrait`** (un affichage de plus, réglable), ou mérite-t-il un **sous-mode** à lui ? À toi de voir le plus simple.
- Faut-il une **étape** dédiée aux fonctions de référence pour la 2nde (où ce tableau est la vedette), ou l'interactivité suffit-elle dans les étapes `portrait` existantes de « La boîte noire » ? Si une étape manque, dis-le, ne l'invente pas en dur.

---

## PARTIE B — Les finitions de l'arcade

Trois retouches à la salle d'arcade (V2-E·b·1), toutes petites.

1. **Les vecteurs nourrissent l'arcade (pour Côme).** Ajoute le crochet `morceaux(c, reponse)` au gabarit des **vecteurs** (`jeu-physique/src/olympiade/vecteurs.js`), comme pour `lit-developper` / `lit-reduire`. Une réponse-vecteur donne **deux morceaux, ses deux coordonnées** (x puis y) ; les trous se lisent comme les deux coordonnées (l'énoncé les encadre, « u(□ ; □) »), pas comme deux nombres anonymes. Les **pièges** viennent des **erreurs connues** du gabarit des vecteurs (coordonnées échangées, signe inversé…), avec leur message. Résultat : Côme (2nde) a enfin de quoi jouer dans la salle. Si le format `{coef, lettre}` des morceaux rend mal la lecture « x / y », signale-le au journal et dis comment tu l'as traité (additif, on ne casse rien).
2. **Le message « 1x » de `lit-reduire`.** Le gabarit écrit « 2x − 1x = 1x » quand le terme est −x : un coefficient de 1 (ou −1) doit s'écrire **« x »** (et « −x »), pas « 1x ». Corrige la **mise en forme d'un terme** de ce message dans le gabarit (`jeu-physique/src/olympiade/quatrieme.js`). Même phrase dans « Ma séance » : elle doit se corriger au même endroit. On ne touche à **aucun identifiant ni aucune valeur d'erreur**, seulement au texte affiché.
3. **La calculatrice dans la salle ouverte depuis l'invitation.** Quand la salle s'ouvre par-dessus « Ma séance » (l'écran reste celui de la séance), la pastille de la calculatrice reste en bas à gauche. **Cache-la** tant que la salle d'arcade est ouverte, comme c'est déjà le cas quand on y entre depuis le monde (`App.svelte`).

## La vérification

- **Partie A**, sur le vrai banc (le jeu compilé, Chrome 390 × 844, captures) : lâcher un x allume sa ligne dans le tableau **et** son point ; toucher une ligne du tableau allume le point sur la courbe **et** inversement ; changer de fonction de référence recalcule le tableau ; une valeur irrationnelle s'affiche **exacte** (√2, 1/3) via Giac ; 1/x en 0 et √x en négatif laissent une case vide.
- **Partie B** : une partie d'arcade de **vecteurs** se joue pour Côme (deux coordonnées à attraper, un piège « coordonnées échangées » ou « signe » qui coûte une vie et nomme l'erreur), et **rien ne touche les fenêtres de maîtrise** (l'essai de progression gelée tient) ; le message de `lit-reduire` écrit « x » et « −x », dans l'arcade **et** dans « Ma séance » ; la calculatrice est cachée dans la salle ouverte depuis l'invitation.
- `npm test` à la racine au vert (les essais de l'atelier des fonctions, de l'arcade et des gabarits compris).

## Les règles (rappel)

- **Rien en ligne sans l'accord de Jérôme.**
- **Clés, identifiants d'erreur, compétences : on ajoute, on ne renomme jamais.** Le crochet `morceaux` et le tableau de valeurs sont des ajouts ; aucun attendu ni aucune erreur existante n'est modifié (la Partie B.2 ne change qu'un **texte**).
- Les fichiers fabriqués ne se modifient jamais à la main. Giac vérifie / calcule le fond. Le jeu marche hors ligne. Pas de score, de verrou, de chrono. Commentaires en français. Dater avec `git log`. Jamais les comptes des enfants. Testeur-élève au besoin. Une branche, un journal dans `journal/`, une PR.

## Le journal

Dans `journal/2026-12-??-tableau-de-valeurs-et-arcade.md` : pour A, où le tableau s'accroche (mode `portrait` ou sous-mode), comment marche le double sens graphe ↔ tableau, comment Giac donne les valeurs exactes, et si une étape « fonctions de référence » manque pour la 2nde ; pour B, le crochet `morceaux` des vecteurs et comment les deux coordonnées se lisent, la correction du texte « 1x », la calculatrice cachée ; et **tes questions**.
