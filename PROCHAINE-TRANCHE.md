# PROCHAINE TRANCHE — Le calcul littéral de seconde entre dans le jeu (V2-E·c, premier temps)

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 23/12/2026, depuis `main` à `dce0890`. « Lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme. **Rien n'est retiré dans cette tranche.***

## Où on en est

La PR #110 (les puissances, le chapitre du moment) est fusionnée et relue : 4 714 essais du jeu relancés dans un clone propre, tous verts, et un échantillon de chaque gabarit neuf relu. Réponses à ses questions :

1. **Le bloc sous le tableau de bord** : on le garde là. Jérôme peut changer d'avis.
2. **geants6 et la puissance d'une puissance** : oui, voir la partie C.
3. **Quatre gestes dans boite6** : on garde l'exception. Une étape « fonctions de référence » viendra avec le contenu de seconde, et 2x + 1 y aura sa place.
4. **Une flèche sur la virgule** : on attend de voir Saul s'en servir.
5. **9/2 accepté pour 4,5** : on laisse passer. Un verdict « juste, mais écris-le en décimal » viendra avec la règle R1 du plan de 4e.
6. **Le chapitre suivant de Saul** : inconnu pour l'instant.

## Ce que l'inventaire de l'ancienne appli a montré

Avant de retirer `/exercices`, claude.ai a suivi les imports. Trois faits :

- **Huit fichiers seulement** de `olympiade/client/js/` ne servent qu'à la page des exercices : `asteroides`, `ecran-physique`, `fiche`, `hasard`, `interface`, `porte`, `routage`, `stockage`. Tous les autres sont lus par `serveur.js`, la page du parent ou les outils : `gabarits`, `graphe`, `migration`, `adaptatif`, `physique`… Supprimer `olympiade/client/` casserait le serveur.
- **L'île « Les parenthèses »** (p1 à p11) dore ses étapes d'après les exercices de l'ancienne appli.
- **Un vrai contenu manque au jeu** : les niveaux 2 à 6, c'est-à-dire la double distributivité, le facteur commun, les identités remarquables et le produit nul. C'est du programme de **seconde**. Dans « Ma séance », Côme n'a que les vecteurs et la physique. Il manque aussi **isoler une grandeur dans une formule** (`GN_ISOLER_*`, `GH_ISOLER_*`) et les lois affines (`GN_AFFINE_*`) : à rapatrier dans une tranche suivante, avant tout retrait.

Donc : ce contenu d'abord (cette tranche), le retrait ensuite, quand Jérôme l'aura décidé.

## PARTIE A — Répondre par une expression

Les gabarits du jeu demandent un nombre ou deux cases. Ici, Côme écrit **l'expression entière** : `9x² + 24x + 16`, ou `(5x − 4)(5x + 4)`.

Une sorte d'attendu neuve, `expression`, avec une **forme** exigée :

| Forme | Juste quand |
|---|---|
| `developpee` | égale à l'attendu (Giac), et écrite comme une somme réduite, sans parenthèse |
| `factorisee` | égale à l'attendu (Giac), et écrite comme un produit de facteurs du premier degré au plus, sans facteur commun oublié |

- **L'ordre ne compte pas** : `(5x + 4)(5x − 4)` et `(5x − 4)(5x + 4)`, `16 + 24x + 9x²`, `(2x + 3)²` et `(2x + 3)(2x + 3)` sont tous justes.
- **Juste mais pas fini** n'est pas une faute : `3(2x² − 3x)`, ou l'énoncé recopié, reçoivent « C'est bien égal, mais ce n'est pas fini : … » et l'élève continue sur le même exercice, sans que la compétence en souffre. La règle R1 du plan de 4e (fraction irréductible) se servira du même verdict : à écrire pour les deux.
- **Une expression fausse** est comparée aux erreurs connues du gabarit, par Giac, comme les nombres.
- **Le pavé** : `x`, le carré, les parenthèses, `+`, `−`, les chiffres. Les autres gabarits continuent de refuser les lettres.
- **Hors ligne**, tout marche : Giac est embarqué.

L'ancien moteur (`olympiade/client/js/moteur.js`) sait déjà dire si une écriture est développée ou factorisée : s'en inspirer, ou le mettre dans `commun/` si c'est plus sûr. À Claude Code de choisir, et de le dire au journal.

## PARTIE B — Le programme « le calcul littéral de seconde »

**Huit gabarits**, au moule du jeu, dans `olympiade/litteral-seconde.js`. Les tables d'erreurs et les messages viennent de `client/js/gabarits.js` et `erreurs.js`, revus pour les écrans du jeu.

| Gabarit | Exemple → réponse | Erreurs nommées | Compétences de l'ancienne appli |
|---|---|---|---|
| `lit2-double` | (2x + 3)(x − 5) → **2x² − 7x − 15** | seuls les deux bouts : 2x² − 15 ; un signe perdu | `DOUBLE`, `SIGNE` |
| `lit2-carre-plus` | (3x + 4)² → **9x² + 24x + 16** | double produit oublié : 9x² + 16 ; pas doublé : 9x² + 12x + 16 | `IR_CARRE_PLUS` |
| `lit2-carre-moins` | (2x − 5)² → **4x² − 20x + 25** | 4x² − 25 ; double produit oublié : 4x² + 25 | `IR_CARRE_MOINS` |
| `lit2-difference` | (3x − 7)(3x + 7) → **9x² − 49** | 9x² + 49 | `IR_DIFF` |
| `lit2-facteur` | 6x² − 9x → **3x(2x − 3)** | un seul terme divisé : 3x(2x − 9) | `FACT_COMMUN` |
| `lit2-facteur-groupe` | (x + 2)(3x − 1) + (x + 2)(x + 5) → **4(x + 2)(x + 1)** | les parenthèses multipliées au lieu d'être ajoutées | `COMPOSE` |
| `lit2-factoriser-identite` | 25x² − 16 → **(5x − 4)(5x + 4)** ; 4x² + 12x + 9 → **(2x + 3)²** | (5x − 4)² ; (4x + 3)² | celle de l'identité tirée |
| `lit2-produit-nul` | (2x − 6)(x + 5) = 0 → **3 et −5** | les signes : −3 et 5 ; un facteur non résolu : 6 | `PRODUIT_NUL` |

- **`lit2-facteur-groupe`** : `(x + 2)(4x + 4)` est « juste, mais pas fini ».
- **`lit2-produit-nul`** : deux cases, dans n'importe quel ordre.
- **La progression continue** : chaque réponse range aussi la compétence de l'ancienne appli, par le champ `gestes` que la physique utilise déjà. Vérifier que le serveur accepte ces codes, et que la marque `habille: true`, posée aujourd'hui avec `gestes` pour la physique, n'a pas d'effet de bord ici. Ainsi l'île « Les parenthèses » continue de se dorer quand Côme travaille dans le jeu.
- **Ce qu'on ne reprend pas** : la reconnaissance pure (`RECO`), qui est un QCM, et la forme canonique (`CANONIQUE`), qui est de première.
- **Les modes** : l'expression écrite, et la chasse à l'erreur. Pas d'arcade dans cette tranche.

**Le chapitre du moment pour la 2nde.** Mêler ces huit compétences aux vecteurs et à la physique noierait Côme : 28 compétences, un seul essai par séance pour une sur trois. La mécanique de la PR #110 sert donc aussi la 2nde, avec trois chapitres :

| Clé | Nom | Compétences |
|---|---|---|
| `2nde-litteral` | le calcul littéral | les huit ci-dessus |
| `2nde-vecteurs` | les vecteurs | celles du programme `vecteurs` |
| `2nde-physique` | la physique | celles de `physique-2nde` |

Sans réglage, la 2nde garde exactement sa séance d'aujourd'hui, et le calcul littéral n'y entre pas. `quatrieme`, la 3e et le primaire ne changent pas. Un lien, si c'est simple : le chapitre 2nde peut prendre ses rappels dans n'importe lequel des deux autres.

## PARTIE C — geants6

Un défi de plus : « (10²)³ = 10 puissance combien ? » → 6, avec un indice pour 5 (exposants ajoutés) et un pour 8 (2 élevé à la puissance 3).

## PARTIE D — Une case vide n'est jamais une faute

**Le défaut, signalé par Jérôme.** Dans l'ancienne appli, pour z = ½·g·t², l'élève choisit la forme √(☐·z / ☐·g). Il met 2 devant z et laisse vide la case devant g, puisqu'il n'y a rien à y mettre. La réponse est comptée fausse : la case attend 1, et `lireTous` (`client/js/trous.js`) lit une case vide comme 0. Son raisonnement est pourtant juste.

**L'audit** (claude.ai, 400 tirages par gabarit, jugés par `diagnostiquer`) : la même chose arrive dans **20 gabarits**, chaque fois qu'un 1 est attendu devant une lettre.

- **À chaque tirage** : `GN_ISOLER_K`, `GN_ISOLER_DEMI`, `GH_ISOLER_T`, et au premier palier les six identités remarquables (`N4_CARRE_PLUS`, `N4_CARRE_MOINS`, `N4_DIFF`, en `_DEV` et en `_FACT`).
- **Environ une fois sur deux** : `N6_COMPOSE_DIFF`, `N6_COMPOSE_COMMUN`, `N5_RECO_CARRE_PLUS`, `N5_RECO_CARRE_MOINS`, `N5_RECO_DIFF`.
- **Plus rarement** : `N3_FACT_X`, `N3_FACT_K`, `N3_FACT_KX`, `N2_DOUBLE_DEV`, `N1_SIGNE_DEV`, `N1_DIST_DEV`.

**La règle, pour l'ancienne appli et pour le jeu :**

1. **Une réponse où il reste une case vide n'est pas jugée.** Rien n'est compté, rien n'est rangé dans la progression, la série continue.
2. **Un message sous les cases**, pas de fenêtre : « Il reste une case vide. Devant une lettre seule, écris 1. S'il n'y a pas de terme, écris 0. » Le même partout : il ne dit pas quelle case attend 1. La première case vide prend le curseur.
3. **Après une réponse juste qui contient un 1 devant une lettre**, une remarque : « 1 × g s'écrit simplement g. » Les remarques existent déjà pour les écritures à simplifier (`rendreRetour`).
4. **On ne remplace pas en silence une case vide par 1** : dans un développement, elle peut aussi vouloir dire 0.

**Où.** Dans l'ancienne appli, `lireTous` rend `null` dès qu'une case est vide, et les messages de `MESSAGES_VIDE` (`saisie.js`) prennent le texte ci-dessus ; le mode calme et le défi passent tous deux par là. Même règle pour `q` dans la forme canonique. Dans le jeu, « Valider » est grisé tant qu'une case est vide, donc aucune fausse erreur, mais rien n'explique pourquoi : montrer le même message quand une case est remplie et l'autre vide.

**Pour les expressions de la partie A**, le problème n'existe pas : l'élève écrit `x`, pas `1x`. Accepter `1x` comme juste, avec la remarque du point 3.

**Pour les futurs gabarits**, un essai général, qui parcourt tous les gabarits à plusieurs cases, présents et à venir : vider une case quelconque donne « à compléter », jamais une erreur.

## Ce qu'on ne fait pas

Dans `olympiade/client/`, seulement la correction de la partie D : aucun retrait, aucun déplacement des fichiers que le serveur lit. Pas de nouveau compagnon. Pas de changement aux compétences, clés ou codes existants.

## La vérification

- **La forme, le point délicat** : un tableau d'écritures jugées par le vrai Giac, au moins trente, avec le verdict attendu pour chacune : justes dans tous les ordres, justes mais pas finies, fausses connues, fausses inconnues, illisibles.
- Chaque gabarit sur 600 tirages : attendu recalculé par un autre chemin, aucune erreur égale à la bonne réponse, jamais d'expression dégénérée (coefficient nul, « 1x »).
- Le vrai serveur, données jetables : un élève de 2nde **sans réglage** ne voit aucun changement ; avec « le calcul littéral en ce moment, les vecteurs vus », 7 et 3 ; une réponse juste à `lit2-carre-plus` fait avancer `IR_CARRE_PLUS` ; la 4e et la 3e inchangées.
- Partie D, dans l'ancienne appli : `GH_ISOLER_T` avec 2 et une case vide affiche le message et ne touche pas la progression ; avec 2 et 1, c'est juste. Les vingt gabarits passent l'essai général.
- Taper `(5x − 4)(5x + 4)` au pavé, à 390 px, avec captures. Hors ligne aussi. `npm test` vert.

## Les règles (rappel)

Clés, compétences et codes d'erreur : on ajoute, on ne renomme jamais. Giac vérifie. Pas de score, de verrou, de chrono. Commentaires en français. Dater par `git log`. Jamais les comptes des enfants. Une branche, un journal, une PR.

## Le journal

`journal/2026-12-??-litteral-de-seconde.md` : comment la forme est jugée, d'où vient le moteur choisi, le verdict « pas fini », les compétences rangées en double, ce qui resterait d'unique dans `/exercices` après cette tranche, et tes questions.
