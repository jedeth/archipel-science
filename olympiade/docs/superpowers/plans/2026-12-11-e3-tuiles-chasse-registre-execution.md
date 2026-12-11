# Tranche E3 — les tuiles et la chasse à l'erreur dans « Ma séance » — registre d'exécution

> Exécution du 11/12/2026, d'après la conception
> `docs/superpowers/specs/2026-12-10-e3-tuiles-chasse-design.md` (validée par Jérôme le 11/12) et le
> plan `2026-12-11-e3-tuiles-chasse-plan.md`.
> Branche `e3-tuiles-chasse` (depuis `main` `c5ab6b6`), dossier de travail `/home/molina/archipel-e3`.
> TDD, mutants, banc dans le navigateur avec le vrai serveur et le vrai Giac, puis relecture neuve.
> **Seul le jeu change** : l'appli et `commun/` ne bougent pas, pas de conteneur à reconstruire.
> Les documents de la mise en ligne d'E2 ter partent avec cette branche (`9dd93f5`) : pas de
> branche pour des documents seuls (Jérôme, le 11/12).

## Les chiffres

| | Au départ (`main`) | Après le code | Après la relecture |
|---|---|---|---|
| Essais de `commun/` | 42 | 42 | 42 |
| Essais de l'appli | 727 | 727 | 727 |
| Essais du jeu | 3 360 | 3 409 (9 pour les démarches, 12 pour celles des gabarits, 20 pour les façons, 5 pour la séance, 3 pour la réponse gardée) | 3 410 (le signe moins des phrases) |
| Fichiers neufs | — | `olympiade/demarches.js` 181 lignes, `seance/modes.js` 264, `Tuiles.svelte` 101, `Chasse.svelte` 72 | 195, 272, 119, 146 (en-têtes ajoutés, la taille des calculs) |

## Ce qui a été fait

- **Tâche 1, les démarches** (`0be04fd`, `src/olympiade/demarches.js`) : un calcul est un petit
  arbre (`nb`, `plus`, `moins`, `fois`, `sur`, `racine`, `carre`, `absolu`). Le même arbre donne
  son LaTeX (`latexDUneExpression` : un négatif après un signe entre parenthèses, une somme sous un
  moins ou un produit entre parenthèses, `\frac`, `\sqrt`, `(…)^{2}` pour un carré négatif, la
  valeur absolue) et sa valeur exacte (`valeurDUneExpression` : fractions exactes, une racine
  rendue « sqrt(m) », une erreur pour tout le reste : non-entier, division par 0, racine négative
  ou fractionnaire, racine dans un calcul). `latexDUneDemarche` et `valeurDUneDemarche` font le
  couple ( x ; y ) ou le nombre.
- **Tâche 2, les démarches des neuf gabarits** (`0799e3c`, `src/olympiade/vecteurs.js`) : chacun
  a `demarches(c)`, la juste (et son « pourquoi ») et une fausse par erreur connue (et son nom).
  L'Olympiade ne les lit pas. Essais : cent graines par gabarit, chaque démarche vaut ce qu'elle
  doit (la juste l'attendu, chaque fausse la valeur de son erreur), et chaque erreur a sa démarche.
- **Tâche 3, les trois façons** (`e662ce6`, `src/seance/modes.js`) : `choisirLaFacon` (l'engin de
  `commun/adaptatif.js`, `modeSouhaite` puis `modeAdmis`, avec deux replis : chasse impossible →
  tuiles, tuiles pauvres → trous ; la distance n'a pas de tuiles) ; `preparerTuiles` et
  `jugerTuiles` (les deux bonnes, les valeurs des erreurs, puis des opposés, six au plus, mélangées
  par un hasard propre à l'exercice) ; `preparerChasse` et `jugerChasse` (la juste et trois
  fausses nommées, ou deux et une recopie fausse, mélangées ; la recopie se juge `CALCUL` avec son
  message).
- **Tâche 4, le tirage et l'enregistrement** (`8aca067`, `seance.js`, `chez-l-hote.js`) : chaque
  exercice tiré porte `facon` et, selon elle, `tuiles` ou `propositions` ; la réponse écrit la
  façon dans le champ `mode` de l'appli (`trous` quand elle manque : les réponses gardées par E2) ;
  une façon inconnue est refusée sans rien écrire ; la réponse gardée sur l'appareil retient la
  façon.
- **Tâche 5, les écrans** (`84fc5d3`) : `Tuiles.svelte` (les cases au dessin du clavier, les tuiles
  en formules, trois par rangée, à la place du pavé ; toucher une tuile la pose, toucher une case
  la vide) ; `Chasse.svelte` (quatre calculs en boutons pleine largeur, toucher choisit, Valider
  confirme ; après la correction, chacun nommé sur place) ; `Seance.svelte` (la ligne de consigne,
  l'écran selon la façon, la correction sans Giac des tuiles et de la chasse, le message de la
  recopie).
- **Tâche 6, le banc** (ci-dessous).
- **Tâche 7, la relecture** (ci-dessous), deux Important et cinq mineurs corrigés (`da757e2`).

## Écarts au plan et à la conception

1. **`item.facon`, pas `item.mode`** : `fabriquerItem` écrit déjà `mode` (« saisie » ou « qcm »),
   que lit l'Olympiade. La façon de répondre a son propre champ ; elle s'écrit dans le champ `mode`
   de la progression, comme dans l'appli.
2. **Chaque démarche écrite une seule fois**, en arbre (`demarches.js`), au lieu de deux (LaTeX et
   calcul, § 4 de la conception) : le LaTeX et la valeur viennent du même arbre, ils ne peuvent pas
   se contredire. Les essais des cent graines vérifient la valeur.
3. **Une garde sur les tuiles** (`TUILES_MIN_DISTRACTEURS = 2`) : avec A(0 ; 0) et B(2 ; 2), les
   erreurs et les opposés ne donnent que 2, 2, −2 ; deux tuiles pour deux cases, ce n'est plus un
   choix. Moins de deux nombres faux : l'exercice se joue en trous.
4. **Un mutant équivalent** (`modes.js`, « la chasse sans deux erreurs nommées ») : avec une seule
   recopie au plus, quatre propositions demandent déjà deux erreurs nommées. Il survit, à bon droit.
5. **Pas de thème sombre** à vérifier : le jeu n'en a pas (constaté en E2 bis, partie D du banc).

## Les mutants

Faits à la main, un fichier de mutants par tâche (hors du dépôt), sur les fonctions pures.

| Fichier | Mutants | Tués |
|---|---|---|
| `demarches.js` | 8 | 8, dont un survivant au premier passage (le signe du dénominateur oublié, que `fraction()` rattrapait en sortie) tué par deux cas ajoutés : \|1/(−2)\| et √(−4/−1) |
| `vecteurs.js` (démarches) | 7 | 7 |
| `modes.js` | 16 | 15 : le survivant est l'équivalent ci-dessus. Avant les mutants, un essai ajouté : le mélange (la juste occupe les quatre places sur quarante exercices) |
| `seance.js`, `chez-l-hote.js` | 6 | 6 |
| `vecteurs.js` (le signe moins, après la relecture) | 2 | 2 : l'état d'avant le correctif, essai vu en échec |

## Le banc dans le navigateur (hors du dépôt)

Script jamais commité, comme pour E2 et E2 bis. Le vrai serveur de la branche (`creerApplication`,
données jetables, comptes d'essai `banc` et `parent`, port 3456) devant le jeu assemblé **dans le
dossier de travail** ; Playwright, téléphone de 390 px, au doigt. L'élève du banc a une progression
préparée : trois compétences en progrès (60 %, les tuiles), quatre presque maîtrisées (80 %, la
chasse), deux neuves (les trous). La séance est rejouée en Node avec les vrais modules : le banc
connaît les tuiles, les démarches et la réponse attendue.

| Ce qui est joué | Résultat |
|---|---|
| Dix exercices : 3 en trous, 4 en tuiles, 3 en chasse ; la distance en chasse, puis, après la faute (4 sur 6 : la zone des tuiles, qu'elle n'a pas), en trous | chaque gabarit attendu, chaque consigne (« Touche les nombres de la réponse, dans l'ordre. », « Un seul de ces calculs est juste. Lequel ? », aucune en trous) |
| Tuiles : une tuile posée, la case touchée | la case se vide (« L'abscisse : vide »), la tuile redevient libre ; Valider grisé avec une seule case pleine |
| Tuiles : (3 ; 1) posé pour AB, A(1 ; −3), B(−2 ; −4) | « Non. La réponse : (−3 ; −1) », le message de `SIGNE` (A − B) |
| Chasse : D tel que AD = u, le calcul « u soustrait » choisi | « Non », le message de `SOUSTRAIT` ; sous chaque calcul : « Le bon calcul : … », « Ton choix : … », deux « Celui-ci : … » |
| Chasse : la distance, la recopie fausse choisie | « Non. La réponse : √117 », « Un nombre a été mal recopié : compare chaque nombre avec l'énoncé. » |
| Ce que le serveur a enregistré | identique, réponse par réponse, à la séance rejouée : `tuiles:SIGNE`, `chasse:SOUSTRAIT`, `chasse:CALCUL` (la recopie), le reste juste, chacun dans son mode |
| Largeur de la page | 390 px à chaque exercice, jamais de défilement horizontal |
| Réseau | aucune requête hors de 127.0.0.1 |

| Après la relecture : I1, chaque calcul de la chasse mesuré à 390 et 360 px, et la rotation | aucun calcul coupé ; voir « La relecture » |
| Après la relecture : M1, le double appui | la correction reste affichée ; voir « La relecture » |

Dix captures, lues une à une : les tuiles posées, une case vidée (la suivante en pointillés),
l'erreur aux tuiles (cases en pointillés, message nommé), la chasse avec un calcul choisi, la chasse
corrigée (chaque calcul nommé), la recopie, le bilan (7 sur 10, les trois fautes voulues), le
parallélogramme en chasse à 390 et à 360 px (avant, puis après le correctif), le double appui.

## La relecture

Un relecteur neuf (le modèle le plus capable), sur tout le diff du jeu, la conception et le plan.
Il a balayé **30 000 graines par gabarit** : chaque LaTeX retraduit en JavaScript par un évaluateur
indépendant, puis calculé. Aucun défaut de calcul : chaque calcul montré vaut sa valeur (le
parenthésage de `1 − (−3)`, `(−3)²`, des fractions, de `|…|` et `√` est juste) ; chaque chasse a
une seule juste, et aucun faux ne vaut l'attendu ; les tuiles n'ont jamais de doublon (sauf x = y,
voulu) et la réponse est toujours posable ; les cas limites sont gardés (zéros, deux erreurs de
même valeur, distance à abscisses égales). Il a aussi mesuré les calculs dans Chromium, avec KaTeX
et ses polices.

**I1 : à 390 px, des calculs de la chasse étaient coupés** (le parallélogramme, trois termes par
coordonnée : 41 % de ses chasses avaient un calcul coupé, le plus long 405 px pour 330 de place ;
dans 3 % d'entre elles, la juste et la recopie avaient la même partie visible, seul le dernier
nombre de y différant). Un bouton qu'on fait défiler n'a rien d'évident sur un téléphone.
**Reproduit au banc avant d'être corrigé** (partie I1 : une séance où le parallélogramme et la
distance sont en chasse, chaque bouton mesuré, à 390 et à 360 px) : 429 px pour 354 à 390 px, et
à 360 px une seconde chasse coupée aussi. Correctif (`da757e2`, `Chasse.svelte`) : les quatre calculs
restent sur une ligne et prennent ensemble la plus grande taille où le plus long tient (19 à
12 px). Premier essai, par règle de trois depuis la taille actuelle : **il oscillait** entre 13,5 et
14,5 px (une trace au banc l'a montré : la largeur d'une formule n'est pas proportionnelle à sa
taille, le navigateur arrondit chaque signe au pixel), et le banc tombait une fois sur deux sur
l'état coupé. Le correctif essaie donc les tailles de 19 à 12 px, par demi-pixel, en mesurant à
chaque fois ; on repart toujours de 19, et le résultat ne dépend que de la place. Après : 15 px à
390, 13,5 px à 360, identiques à 100 ms et à 1 s, sur trois passages ; le téléphone qu'on tourne
(360 → 390 → 360) donne 13,5 → 15 → 13,5 px, rien de coupé. Les calculs plus courts restent à 19 px.

**I2 (le M1 du relecteur, élevé) : le double appui aux tuiles passait la correction.** Le relecteur
l'estimait d'après le CSS ; **reproduit au banc** (partie M1 : réponse fausse aux tuiles, deux
touchers à 120 ms au même endroit) : « Suivant » arrive à 745 px, Valider était à 752 ; on passait
de 2/10 à 3/10 sans avoir vu « Tu as calculé A − B… ». Une explication perdue, d'où Important.
Correctif (`da757e2`, `Seance.svelte`, pour les trois façons) : « Suivant » ne répond qu'à 600 ms
du verdict. Après : le verdict reste affiché (2/10), et un toucher normal passe ensuite à 3/10.

**Mineurs corrigés** (`da757e2`) :
- M2, M7 : deux commentaires faux (`vecteurs.test.js` pour `vecteurs-demarches.test.js` ; la valeur
  d'une démarche « jamais montrée avant la réponse » : jamais montrée du tout).
- M3 : les en-têtes « Reçoit / Renvoie » manquants (`pgcd`, `rationnel`, `exigerUnRationnel`,
  `estUneSomme`, `nombresDeLEnonce`, `avecUnNombreDecale`, les aides de `Tuiles.svelte`, `noteDe`).
- M5 : « -2 ajouté au lieu d'être multiplié. » s'écrit « −2 » ; un essai sur les neuf gabarits et
  cent graines (aucune phrase avec un trait d'union devant un chiffre), deux mutants tués.
- M6, en partie : chaque note est reliée à son calcul (`aria-describedby`) ; la case qui recevra la
  prochaine tuile est en pointillés bleus, et un lecteur d'écran l'annonce.

## Points mineurs consignés

1. **M4 — le message du verdict dans la chasse** reprend celui du gabarit, qui parle comme si
   l'élève avait calculé (« Tu as calculé A − B »), alors qu'il a choisi un calcul. La conception
   (§ 4) prévoyait « Celui-ci a calculé… ». La note sous le calcul est juste, et la règle qui suit
   (« … : B − A ») reste utile. À trancher par Jérôme après l'essai : écrire pour chaque erreur un
   second message « ce calcul… », ou laisser tel quel.
2. **M6, le reste** : après la correction, les boutons des calculs sont désactivés et ne prennent
   plus le focus au clavier (un lecteur d'écran lit quand même les notes).
3. **D'avant E3 : la ponctuation qui suit une formule** passe seule à la ligne dans un énoncé
   (« … C(−1 ; −6) » puis « . Quelles… », ou « = u » puis « ? ») : vu aux captures du parallélogramme
   à 390 px et du point défini par un vecteur. La formule et le signe qui la suit devraient être
   insécables. Touche toutes les séances et l'Olympiade : une tranche de ménage.
4. **Le mutant équivalent** de `modes.js` (écart 4) : s'il y avait un jour deux recopies, la garde
   « au moins deux erreurs nommées » deviendrait utile, et le mutant cesserait d'être équivalent.
5. Les écrans ne sont pas couverts par les essais automatiques du jeu (vitest sans navigateur) :
   les reproductions d'I1 et d'I2 restent des parties du banc (hors du dépôt).
