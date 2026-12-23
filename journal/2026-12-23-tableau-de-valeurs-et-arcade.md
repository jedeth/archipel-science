# Le tableau de valeurs interactif, et les finitions de l'arcade — 23/12/2026

*Branche `tableau-de-valeurs`, partie de `main` à `62a163a` (PR #107 et #108 fusionnées). Brief de
claude.ai du 23/12 (`PROCHAINE-TRANCHE.md`), deux parties indépendantes, validées par Jérôme le même
jour. Rien en ligne.*

## A. Le tableau de valeurs du monde des fonctions

### Où il s'accroche : un affichage de plus du portrait, pas un sous-mode

Le tableau vit dans le mode **`portrait`** tel quel : toutes les étapes portrait de « La boîte noire »
l'ont désormais (boite2, boite5, boite6 et leurs gestes), sans réglage à ajouter ni étape à toucher.
J'ai choisi le plus simple : un sous-mode aurait demandé de changer des fiches validées pour en
profiter, et le portrait n'a rien à cacher que le tableau gênerait. Rien des autres modes ne bouge.

Le monde (`src/ateliers/mondes/fonctions.js`) dit ce qu'il y a dans le tableau ; l'atelier
(`Atelier.svelte`) l'écrit, à côté du canevas, comme il le fait déjà pour la molécule en 3D :

- `avecTableau(mode)` : vrai pour le portrait seul ;
- `tableau(r, mode, s, etat)` (`tableauDeValeurs`) : une ligne par x lâché, rangées par x ; chaque ligne
  dit son x, son f(x) (texte et LaTeX), si elle est allumée, la position du curseur qui montre ce x, et
  sa lecture à voix haute ;
- `garder(etat, r, mode)` : voir plus bas, « changer de fonction ».

Le tableau est fait de `<button>` dans un vrai `<table>` (en-têtes x et f(x), une légende « Le tableau
de valeurs de f(x) = 1/x »). Un lecteur d'écran lit chaque ligne « x = 3, f(x) = 1/3 », ou « x = 0,
pas d'image : on ne divise pas par 0 ». Vide, il dit « Lâche le curseur : chaque x s'inscrit ici, avec
son image ».

**La place.** Sur un téléphone, il se met sous le repère (une boîte qui défile au-delà de huit lignes
environ). Il passe à côté du repère, à sa hauteur, **quand l'atelier a 600 px** : c'est une requête sur
le conteneur, pas sur l'écran. Raison, vue au banc : sur un ordinateur, la colonne d'une étape ne fait
qu'environ 430 px. Un tableau mis à côté écrasait le repère à 188 px de haut. Aujourd'hui, aucune page
ne donne 600 px à un atelier : **le tableau est donc dessous partout**, et passera à côté le jour où une
page élargira l'atelier (question 3).

### Le double sens graphe ↔ tableau

Un seul « point allumé » des deux côtés : **celui du curseur**.

- **Du graphe vers le tableau** : lâcher le curseur sur un x inscrit l'essai (comme avant : le point
  reste), et sa ligne s'allume (fond teinté, trait de la couleur de l'action, gras). Le dernier posé est
  donc mis en avant des deux côtés : le gros point et ses pointillés dans le repère, la ligne dans le
  tableau, qui défile pour la garder en vue (sans faire défiler la page).
- **Du tableau vers le graphe** : toucher une ligne y ramène le curseur ; le point s'allume dans le
  repère avec ses deux pointillés, le compteur écrit « x = 3 : f(x) = 0,33 », et la ligne s'allume. Une
  ligne sans image (1/x en 0) ramène le curseur en 0, où le compteur dit « on ne divise pas par 0 ».

Ramener le curseur est le geste le plus simple qui tienne la promesse « toucher ici éclaire là » : il
n'y a pas de deuxième sorte de point à dessiner, et le compteur suit.

### Giac donne les valeurs exactes

La colonne f(x) est **exacte**, la courbe reste tracée en nombres à virgule. Chaque machine à recette
porte sa recette pour Giac (`giac: "sqrt(x)"`, ajout dans `MACHINES`). Pour un x lâché, le monde
demande `simplify(subst(sqrt(x),x=1/2))` (le x du curseur écrit en fraction exacte), garde la réponse le
temps de la page, et ne demande jamais deux fois la même chose. `normal` ne suffisait pas : il laisse
« 1/-4 » ; l'essai exhaustif l'a trouvé. La réponse de Giac (« sqrt(2)/2=0.707… ») est mise en forme :

- entiers, fractions (« 1/3 », « 4/3 », « 1/64 »), racines (« √2 », « √2/2 », « 3√2/2 », « 2√2 »), à
  l'écran en KaTeX (une vraie fraction, une vraie racine) ;
- une fraction qui tombe juste en quatre décimales au plus s'écrit en décimal (« 2,5 », « −0,4 »,
  « 0,0625 ») : c'est la même valeur exacte, écrite comme le curseur l'écrit ;
- ce qui n'a pas cette forme (« infinity », « i/2 », une erreur de Giac) n'est **jamais** écrit comme
  exact.

Le domaine est décidé avant Giac : une entrée sans image (1/x en 0, √x en négatif) laisse **« — »**,
sans question à Giac (qui répondrait « infinity » ou « i »). Tant que Giac n'a pas répondu (il se charge
à la première valeur demandée, pas avant : les autres modes n'en ont jamais besoin), la case écrit
« … » ; si Giac échouait, « ≈ 1,41 », en gris : on ne fait jamais passer une valeur approchée pour
exacte. La machine sans recette n'a pas besoin de Giac : son tableau est fait d'entiers.

Un essai charge le vrai Giac et vérifie, **sur chacun des crans des cinq machines à recette**, que la
valeur exacte mise en forme existe et vaut celle de la courbe.

### Changer de fonction

Changer de machine **recalcule** le tableau au lieu de l'effacer (`garder`) : les x lâchés qui tombent
encore dans la fenêtre de la nouvelle machine, sur un de ses crans, restent, avec l'image de la nouvelle
fonction (et « — » si elle n'en a pas) ; les autres s'en vont. Hors du portrait, rien ne change : les
essais s'effacent comme avant.

**Mais aucune étape d'aujourd'hui n'offre ce réglage dans le portrait.** Le monde le permet (`machine`
est un réglage du portrait, une fiche peut nommer les machines « x² », « 1/x », « √x »…), mais les
fiches de « La boîte noire » fixent toutes leur machine. Le recalcul est donc vérifié en Node seulement.
Comme le brief le demandait, je n'ai pas inventé d'étape en dur : c'est la question 1.

### La vérification

- `src/ateliers/mondes/fonctions-tableau.test.js`, 15 essais (dont le vrai Giac).
- Banc neuf `essais/tableau_de_valeurs.py`, **19/19**, sur le jeu compilé, Chrome 390 × 844, les vraies
  étapes :
  - **boite5** (1/x) : le tableau sous le repère ; lâcher en 3 allume la ligne et le point ; « 1/3 » ;
    « — » en 0, lu « pas d'image » ; lignes dans l'ordre ; toucher une ligne ramène le curseur ;
  - **boite6**, geste « Une racine qui part de zéro » : « √2 », « √2/2 », « — » en −1, en KaTeX ;
  - **écran large** : dessous dans la colonne d'une étape, à côté dans un atelier de 820 px.
- Captures `essais/captures/tableau-de-valeurs-*.png`.

## B. Les finitions de l'arcade

### 1. Les vecteurs nourrissent l'arcade

Le crochet `morceaux(c, reponse)` est donné à **six gabarits de vecteurs**, ceux dont la réponse est un
couple d'entiers : `vec-coordonnees`, `vec-somme`, `vec-difference`, `vec-produit`, `vec-point`,
`vec-parallelogramme`. Le milieu et le centre de gravité (des demis, des tiers) et la distance (une
racine) ne l'ont pas : un astéroïde n'écrit que des entiers. Aucun attendu, aucune erreur n'a changé ;
un essai vérifie sur 300 exercices de chacun que les morceaux redonnent l'attendu.

**Le format `{ coef, lettre }` rendait mal « x / y »** : deux nombres seuls auraient eu la même lettre
« », et le trou de y aurait pris les pièges du trou de x. J'ai fait un ajout, sans rien casser : un
morceau peut porter **`coordonnee: "x"` ou `"y"`** (documenté dans `gabarits.js`). Pour l'arcade, cela
veut dire :

- un tel morceau est un nombre à sa place, écrit sans « + » (« 6 », « −6 », « 0 », une coordonnée nulle
  étant un trou comme un autre) ;
- le trou de l'abscisse ne prend comme pièges que les **abscisses** des erreurs connues, celui de
  l'ordonnée que leurs ordonnées ;
- la manche dit sa forme (`forme: "couple"`), et la réponse à trous s'écrit **« AB(□ ; □) »** : l'objet
  vient de l'énoncé (« AB », « u + v », « 2u », « D »), et chaque trou porte sa lettre x ou y dessous.
  Après la bonne abscisse : « Oui ! Maintenant l'ordonnée, y. » ; un lecteur d'écran lit chaque trou
  « l'abscisse, à trouver ».

Côme (2nde) a donc les vecteurs **et** le calcul littéral de 4e ; Saul (4e) garde le calcul littéral.
Les pièges sont les erreurs du gabarit avec leur message (pour A(−1 ; −5), B(5 ; 3) : abscisse 6, et
les pièges −6 « A − B », 8 « x et y échangés », 4 « la somme des points »).

### 2. Le message « 1x » de `lit-reduire`

Le message de l'erreur `SIGNE` écrit maintenant ses termes avec la même mise en forme que l'énoncé
(`terme()` de `quatrieme.js`) : « Le signe devant $x$ va avec lui : $2x - x = x$ », et « $2x - 3x = -x$ ».
Il disait « $1x$ » et « $-1x$ ». **Seul le texte a changé** : ni le code ni la valeur de l'erreur. « Ma
séance » lit ce même message (`messageDe(item, code)`), l'arcade aussi : un essai le vérifie des deux
côtés, et le banc de l'arcade l'a vu à l'écran (« 2x − x = x »).

### 3. La calculatrice cachée dans la salle ouverte depuis l'invitation

La salle dit elle-même qu'elle est ouverte (`arcade/salle-ouverte.svelte.js`, un compte mis à jour à
son ouverture et à sa fermeture). `App.svelte` cache la pastille de la calculatrice tant qu'une salle
est ouverte, d'où qu'on y soit entré. Au retour dans la séance, la calculatrice revient.

### La vérification

- `arcade.test.js` passe de 22 à 36 essais : les vecteurs (morceaux, pièges à leur place, 400 manches,
  l'objet de l'énoncé, une partie), le message « 1x » (dans la séance et dans l'arcade), et l'essai de
  la progression gelée, désormais joué avec les gabarits de la 2nde (les vecteurs compris).
- Le banc `salle_d_arcade.py` passe de 36 à **45/45** :
  - nouvelle section 8, « les vecteurs de Côme » (zoe, 2nde) : « AB(□ ; □) » ; le piège « x et y
    échangés » coûte une vie et se nomme ; l'abscisse puis l'ordonnée ; sa progression inchangée, octet
    pour octet ;
  - section 5 : la calculatrice est absente de la salle ouverte depuis la séance, et revient avec la
    séance.

## Les chiffres

`npm test` à la racine : vert. `commun` 58, appli 835, jeu **4 656** (165 fichiers). Bancs :
`tableau_de_valeurs.py` 19/19, `salle_d_arcade.py` 45/45.

À côté : la fusion des PR #107 et #108 (`ee8714f`) avait perdu la ligne du 23/12 de l'index du journal
et la ligne `salle-d-arcade` d'`ETAT-DE-LA-PLATEFORME.md` § 5. Je les ai remises, marquées fusionnées.

## Les questions

1. **Une étape « fonctions de référence » pour la 2nde ?** Le tableau est la vedette naturelle d'une
   étape où l'on change de fonction (x², 1/x, √x, x³, l'affine) et où le tableau se recalcule. Aucune
   étape d'aujourd'hui n'offre ce réglage dans le portrait : **il en manque une**, ou un geste de boite5
   ou boite6 qui l'offre. Je ne l'ai pas inventée. — claude.ai et Jérôme.
2. **Le tableau partout dans le portrait** (boite2, boite5, boite6, leurs gestes et leurs défis) : il est
   aussi dans les défis portrait (boite2 « trouve l'antécédent de 3 », boite5 « l'image 4 »…). Il ne
   donne pas la réponse (une ligne n'apparaît qu'après avoir lâché le curseur sur son x), mais le
   cacher dans les défis serait un réglage de plus. — Jérôme.
3. **À côté du repère sur un ordinateur ?** Aujourd'hui, la colonne d'une étape fait 430 px environ sur un
   ordinateur, et le tableau y reste dessous. Élargir l'atelier du portrait sur grand écran le mettrait
   à côté : à décider avec la mise en page des étapes. — Jérôme.
4. **Décimal ou fraction ?** « 5/2 » s'écrit « 2,5 », « 1/16 » s'écrit « 0,0625 », mais « 1/64 » reste
   une fraction (six décimales). Le seuil de quatre décimales est un choix : à voir avec Côme. — Jérôme.
5. **Les autres vecteurs dans l'arcade ?** Le milieu et le centre de gravité donneraient des morceaux
   fractionnaires (« 1/2 ») ; l'astéroïde ne les écrit pas aujourd'hui. — claude.ai.
6. Celles du 23/12 qui restent : le record de l'ancienne appli, les parties d'arcade sur la page du
   parent, la place de la pastille sur le téléphone des garçons, et la physique dans l'arcade (avis
   inchangé : pas « valeur + unité », plutôt la démarche en morceaux, plus tard).
