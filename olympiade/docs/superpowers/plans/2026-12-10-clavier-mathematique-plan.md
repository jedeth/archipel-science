# Plan — tranche E2 bis, le clavier mathématique

> Conception : `../specs/2026-12-10-clavier-mathematique-design.md`, validée le 10/12/2026.
> Dossier de travail `/home/molina/archipel-clavier`, branche `clavier-mathematique`.
> Chaque tâche en TDD : l'essai d'abord, le voir échouer, puis le code. Commentaires en français,
> pour un débutant (en-tête de fichier, « Reçoit / Renvoie » pour chaque fonction). Un commit par
> tâche, en français (`git commit -F`). Quelques mutants à la main par tâche, comme en E2.
> Essais : `npm test` à la racine (commun, appli, jeu). Le jeu n'est assemblé que dans le dossier
> de travail, **jamais dans le clone servi**. Comptes d'essai du banc seulement, jamais ceux des
> enfants.

## Tâche 1 — Le ménage de l'essai, la dépendance

- La page d'essai sort : `jeu-physique/essai-clavier.html`, `src/essai-clavier/`, et l'entrée
  `essai` de `vite.config.js`. Le traducteur de l'essai est copié d'abord dans le dossier de
  brouillon : il sert de point de départ, pas de code livré (il est réécrit en TDD, tâche 2).
- `mathlive` reste dans `package.json` à la version exacte **0.111.4**, avec `package-lock.json`.
- `jeu-physique/LICENCES/MathLive-MIT.txt` (le `LICENSE.txt` du paquet) ; `jeu-physique/LISEZ-MOI.md`,
  section « Licences » : « MathLive : licence MIT, version épinglée 0.111.4 ».

Vérification : `npm test` passe ; `npm run build` dans le dossier de travail passe, sans morceau
`essai`.

## Tâche 2 — La traduction LaTeX → Giac

`jeu-physique/src/clavier/latex-vers-giac.js`, pur :
`latexVersGiac(latex)` → `{ ecriture }` ou `{ manque }`, où `manque` vaut `"case-vide"`,
`"lettre"` ou `"illisible"`.

- **Lu** : les chiffres ; la virgule décimale (`{,}`, `,`) et le point ; `+`, `-` ; `\times`,
  `\cdot` → `*` ; `\div`, `/` → `/` ; `\frac` (et `\dfrac`) → `((a)/(b))`, entourée de
  parenthèses pour qu'une puissance la prenne entière ; `\sqrt` → `sqrt(a)` ; `^` → `^(e)` ;
  `( )`, `\left( \right)`, `\mleft( \mright)`, les groupes `{…}`. Un argument est un groupe ou un
  seul chiffre (`\frac72`, `\sqrt2`, `2^3` : les formes courtes de MathLive). Deux valeurs côte à
  côte se multiplient (`3\sqrt2` → `3*sqrt(2)`).
- **Refusé** : texte vide, `\placeholder{}` ou groupe vide → `case-vide` ; une lettre (`x`, `3a`)
  → `lettre` ; tout le reste (`\sqrt[3]{…}`, `\pi`, `\text{…}`, une commande inconnue, une
  parenthèse seule) → `illisible`. `\pi` viendra avec la touche π (conception § 4).

Essais (`latex-vers-giac.test.js`) :
- une table de cas, chacun avec sa valeur : `\frac72`, `\frac{7}{2}`, `-\frac32`, `\frac{12}{5}`,
  `3\sqrt2`, `\sqrt{34}`, `\sqrt{\frac12}`, `\frac{\sqrt2}{2}`, `\frac{\frac12}{3}`, `2^3+1`,
  `2^{10}`, `\frac12^2` (vaut 1/4), `\left(1+2\right)\times5`, `1{,}5`, `1,5`, `-3`,
  `\left(-3\right)`, `2\left(3\right)` ; puis les refus de chaque sorte ;
- toute écriture rendue passe `estUneEcritureDeNombre` (la garde d'E2) ;
- **les neuf gabarits de la séance, cent graines chacun** : chaque valeur attendue, et chaque
  valeur d'erreur nommée, écrite en LaTeX sous les deux formes de MathLive (courte quand les
  nombres n'ont qu'un chiffre, longue sinon ; le signe moins devant la fraction, comme le donnent
  −, 7, a/b, 2), se traduit en une écriture de même valeur.
- Les valeurs sont calculées dans l'essai par un petit évaluateur (`sqrt` → `Math.sqrt`,
  `^` → `**`), sur des écritures déjà passées par la garde : il n'y a pas de Giac dans `npm test`.
  Le vrai Giac juge au banc (tâche 7).

## Tâche 3 — Les touches

`jeu-physique/src/clavier/touches.js`, pur :
- `PAVE_NOMBRES_EXACTS` : les cinq rangées de la conception (§ 2), 23 touches. Chaque touche :
  `{ id, etiquette, nom, action }`. `nom` est lu par un lecteur d'écran (« fraction », « racine
  carrée », « puissance », « parenthèses », « reculer », « avancer », « effacer », « valider »).
  `action` vaut :
  - `{ sorte: "taper", texte }` : chiffres, virgule, `+`, `−` (frappés comme au clavier) ;
  - `{ sorte: "poser", latex }` : `\times`, `\div`, `\frac{#@}{#?}`, `\sqrt{#0}`, `#@^{#?}`,
    `\left(#0\right)` ;
  - `{ sorte: "commande", nom }` : `moveToPreviousChar`, `moveToNextChar`, `deleteBackward` ;
  - `{ sorte: "valider" }`.
- `ouVaLaFleche(sens, { position, dernier }, rang, nombreDeChamps)` → `{ sorte: "dans-le-champ" }`
  ou `{ sorte: "champ", rang, bout }` : → au bout d'une case qui n'est pas la dernière passe au
  début de la suivante (la case y) ; ← au début d'une case qui n'est pas la première revient au
  bout de la précédente (le pendant de →, ajouté ici).

Essais (`touches.test.js`) : la disposition ; des `id` tous différents ; ni π ni ×10ⁿ ; chaque
morceau posé a une place pour le curseur (`#0` ou `#?`) ; chaque cas de `ouVaLaFleche`.

## Tâche 4 — La correction des champs

`jeu-physique/src/olympiade/gabarits.js` :
- `jugerDesChamps(item, champs, interroger)` : `champs` = le LaTeX des cases, `{ x, y }` ou
  `{ n }`. Chaque case passe par `latexVersGiac`. Un manque → `{ verdict: "illisible",
  erreur: null, raison }` sans rien demander à Giac (s'il y en a plusieurs : case vide d'abord,
  puis lettre). Sinon `jugerUneSaisie` avec les écritures, **inchangée** ; un illisible venu de
  Giac reçoit la raison `"illisible"`.
- `messageDIllisible(raison)` : « Une case est restée vide. » ; « Écris un nombre : pas de lettre
  ici. » ; « Je n'ai pas su lire ta réponse. Écris-la autrement. »

Essais (`gabarits.test.js`, avec un faux Giac) : `\frac72` juste pour 7/2 ; une erreur nommée
tapée en LaTeX → faux avec son code ; une case vide → `case-vide`, et Giac n'est pas appelé ;
une lettre → `lettre` ; Giac qui répond par une erreur → `illisible` ; Giac qui lève → panne ;
les trois messages. Les essais de `jugerUneSaisie` ne bougent pas.

## Tâche 5 — Le champ et le pavé

Pas d'essai automatique : ce sont des vues (les essais du jeu tournent sans navigateur). Le banc
(tâche 7) les vérifie. Deux fichiers de plus que dans la conception, pour ne pas écrire deux fois
la même chose dans la séance et l'Olympiade : `mathlive.js` et `SaisieMath.svelte`.

- `src/clavier/mathlive.js` : `chargerMathLive()`, le `import("mathlive")` fait une seule fois
  (comme three.js dans `Paillasse3D.svelte`), avec les réglages communs : pas de dossier de
  polices, pas de sons, virgule décimale.
- `src/clavier/ChampMath.svelte` : un `<math-field>` réglé (son clavier jamais ouvert, pas de
  menu, parenthèses intelligentes, les deux petits boutons masqués), **aux couleurs du jeu
  quel que soit le thème du téléphone**, sélection comprise. Même taille que les cases d'avant
  (44 px de haut au moins, texte de 18 px). Il rend son LaTeX à l'écran qui l'utilise, dit quand il
  devient la case active, et Entrée valide. Il sait écrire une action du pavé, dire où est le curseur,
  prendre le curseur au début ou au bout. En lecture seule après la correction.
  Pendant le chargement : une case vide de même taille (rien ne saute). Si le chargement échoue
  (page restée ouverte pendant une mise à jour du jeu) : « Le clavier n'a pas pu se charger. »
  et un bouton « Recharger la page ».
- `src/clavier/Pave.svelte` : la grille de cinq colonnes (le 0 en prend deux), des boutons de
  44 px au moins, qui tiennent dans 390 px moins les marges. Un toucher n'enlève pas le curseur
  du champ (`pointerdown` et `mousedown` sans effet par défaut). Valider est grisé tant qu'une
  case est vide, et lit « Giac vérifie… » pendant la correction.
- `src/clavier/SaisieMath.svelte` : les cases d'une réponse (deux pour un couple, entre
  `( ; )`, une pour un nombre), la ligne d'aide et le pavé. Il tient la case active et applique
  `ouVaLaFleche`. Au début d'un exercice, la première case prend le curseur. Après la correction :
  cases en lecture seule, pavé retiré (le verdict et « Suivant » prennent sa place, comme le
  bouton Valider aujourd'hui).
  La ligne d'aide n'apparaît qu'avec une souris (`hover: hover` et `pointer: fine`) : sur un
  téléphone, « ou ton clavier » ferait chercher le clavier du téléphone, qui reste fermé.

## Tâche 6 — Les deux écrans

- `src/seance/Seance.svelte` : les cases de texte, leurs lignes d'aide et le bouton Valider
  deviennent `SaisieMath` ; `valider()` appelle `jugerDesChamps` ; l'avertissement d'une réponse
  illisible dit `messageDIllisible(raison)`. Le reste (temps de réponse, rangement, bilan) ne
  bouge pas.
- `src/olympiade/Olympiade.svelte` : de même pour les exercices en saisie ; le QCM et le oui/non
  gardent leurs boutons et leur Valider. Une réponse illisible compte toujours comme fausse sans
  erreur nommée (l'Olympiade ne change pas sa façon de compter), mais le verdict dit pourquoi
  sous « Non. » (case vide, lettre).

## Tâche 7 — Le banc dans le navigateur

Le banc d'E2 repris : le vrai serveur de l'appli (`creerApplication`, données jetables, comptes
d'essai à bcrypt coût 4) devant le jeu assemblé dans le dossier de travail.

- **Au doigt, à 390 px** (écran tactile simulé) : une séance entière répondue par les seules
  touches, chaque réponse attendue tapée touche par touche ; une erreur nommée ; une case vide ;
  puis le fichier de progression lu (dix réponses, `mode: "trous"`, comme en E2).
- **À la souris et au clavier de l'ordinateur** : la même séance (`7/2`, `sqrt34`, Entrée).
- **Les neuf gabarits jugés par le vrai Giac** : pour chacun, la réponse attendue tapée sur le pavé,
  puis le LaTeX que MathLive a vraiment écrit, est jugée juste. C'est l'essai des cent graines de
  la tâche 2, avec le vrai MathLive et le vrai Giac.
- **Les touches** : a/b au début d'une case pose deux cases vides, le curseur en haut ; → passe de
  x à y, ← revient ; ⌫ ; une lettre tapée au clavier donne son message.
- **L'Olympiade** « S'entraîner » : un couple et un nombre en saisie, un QCM qui n'a pas changé.
- **Le réseau** : aucune requête hors du serveur local ; le morceau MathLive n'est pas demandé sur
  la carte, il l'est une fois à l'ouverture de la séance ; son poids noté. Le morceau refusé par le
  banc → le message et le bouton.
- **Le téléphone** : la case cachée de MathLive porte `inputmode=none` (le banc ne voit pas le
  clavier du système) ; pas de défilement de côté.
- **Captures**, chacune lue : 390 px clair (couple vide, fraction en cours, racine, case vide,
  juste, erreur nommée, Olympiade), 390 px avec le téléphone en sombre (le champ et sa sélection
  aux couleurs du jeu), ordinateur.

## Tâche 8 — Relecture, registre, documents

Relecteur neuf (le modèle le plus capable), sur tout le diff ; chaque Important reproduit par un
essai avant d'être corrigé, chaque Minor consigné. Registre
`2026-12-10-clavier-mathematique-registre-execution.md`. Mise à jour de `jeu-physique/LISEZ-MOI.md`
(le clavier, chargé à la demande comme la paillasse 3D ; l'arbre des fichiers ; les licences),
`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` (une ligne E2 bis, avant E3), `ETAT-DE-LA-PLATEFORME.md`,
`REPRISE.md`.

## Tâche 9 — Arrêt : l'essai sur ton téléphone, puis la fusion

Avant la fusion (conception § 10, point 4), tu essaies le clavier sur ton téléphone. Comment
rendre la page joignable se décide à ce moment-là, avec toi. Deux pistes :
- un tunnel depuis ton ordinateur, le téléphone sur le même réseau : rien en ligne, mais un peu
  de réglage de ton côté ;
- l'assemblage de la branche servi à part par l'appli, derrière la connexion, à une adresse que
  personne d'autre ne connaît : c'est une mise en ligne, donc seulement avec ton accord.

Ensuite : branche poussée et demande de fusion (sur ta demande), fusion par toi, puis mise en
ligne avec ton accord (`npm run build` dans `jeu-physique/` du clone servi ; l'appli ne change
pas).
