# Tranche E3 — les tuiles et la chasse à l'erreur dans « Ma séance » — plan

> D'après la conception `docs/superpowers/specs/2026-12-10-e3-tuiles-chasse-design.md`, validée
> par Jérôme le 11/12/2026. Branche `e3-tuiles-chasse` (depuis `main` `c5ab6b6`), dossier de
> travail `/home/molina/archipel-e3`. Chaque tâche en TDD : l'essai d'abord, vu en échec, puis le
> code ; un commit par tâche. **Rien en ligne** sans l'accord de Jérôme ; le jeu ne s'assemble
> que dans le dossier de travail.

## Deux précisions de mise en œuvre

- **Les démarches sont des expressions, pas du texte.** Chaque démarche de la chasse est écrite
  une seule fois, comme un petit arbre de calcul (`plus`, `moins`, `fois`, `sur`, `racine`,
  `carre`, `absolu`, des nombres). Le même arbre donne le LaTeX montré à l'écran ET la valeur
  exacte calculée. L'essai vérifie sur cent graines que la valeur de la démarche juste est
  l'attendu, et que celle de chaque démarche fausse est la valeur de son erreur. Ce que Côme voit
  ne peut donc pas mentir : c'est ce que demandait la conception (§ 4, « écrite deux fois »),
  en plus sûr. Nouveau fichier `jeu-physique/src/olympiade/demarches.js`.
- **La façon de répondre s'appelle `facon`** sur l'exercice (`trous`, `tuiles`, `chasse`), et
  non `mode` comme le disait la conception (§ 5) : `item.mode` vaut déjà « saisie » ou « qcm »
  pour l'Olympiade, deux sens dans un même champ seraient un piège. Dans la progression, la
  réponse s'écrit toujours avec le champ `mode` de l'appli.

## Tâche 1 — les expressions (`olympiade/demarches.js`)

- Constructeurs : `nb(n)`, `plus(a, b)`, `moins(a, b)`, `fois(a, b)`, `sur(a, b)`, `racine(a)`,
  `carre(a)`, `absolu(a)`.
- `latexDUneExpression(e)` : un nombre négatif entre parenthèses quand il suit une opération
  (`1 - (-3)`, `2 \times (-3)`), pas en tête ; une fraction `\frac{…}{…}` ; un carré d'une somme
  entre parenthèses ; `\sqrt{…}` ; `\lvert … \rvert`.
- `valeurDUneExpression(e)` : la valeur exacte, écrite comme les gabarits l'écrivent (`fraction`
  pour un rationnel : « 7/2 », « −1 », « 3 » ; `sqrt(n)` pour une racine qui ne tombe pas juste,
  l'entier sinon). Calcul en fractions d'entiers, jamais en nombres à virgule.
- Essais : chaque règle d'écriture, chaque calcul, et les valeurs des exemples de la conception.

## Tâche 2 — les démarches des neuf gabarits (`olympiade/vecteurs.js`)

- Chaque gabarit de la séance reçoit `demarches(c)` : `{ juste: { expression, pourquoi },
  CODE: { expression, nom }, … }`, une démarche par erreur nommée. Une expression de couple est
  `{ sorte: "couple", x, y }`, une de nombre `{ sorte: "nombre", valeur }`.
- `pourquoi` dit la règle en quelques mots (« arrivée moins départ ») ; `nom` dit l'erreur de
  la démarche fausse, à la troisième personne (« A − B au lieu de B − A »). Le message de
  l'erreur, à la deuxième personne, reste celui du gabarit (il s'affiche pour le choix de
  l'élève).
- Essai : cent graines × neuf gabarits, la démarche juste vaut l'attendu, chaque démarche fausse
  vaut sa valeur d'erreur, et chaque erreur du gabarit a sa démarche. L'Olympiade ne lit pas ce
  champ : ses essais ne changent pas.

## Tâche 3 — la logique des façons de répondre (`seance/modes.js`, nouveau)

- `FACONS_ADMISES` : les trois façons pour les huit gabarits à couple, pas les tuiles pour
  `vec-distance`.
- `hasardDeLExercice(item)` : un hasard tiré de la graine de l'exercice (décorrélé de son tirage).
- `preparerTuiles(item)` : les deux bonnes, puis au plus quatre distracteurs sans doublon (les
  coordonnées des erreurs, puis les opposées des bonnes), mélangées. `jugerTuiles(item, posees)` :
  juste, l'erreur connue, ou faux sans erreur (enregistré `CALCUL`).
- `preparerChasse(item)` : la juste, les démarches des erreurs de CET exercice (celles que
  `fabriquerItem` a gardées), puis une recopie fausse si besoin (un nombre de l'énoncé décalé de
  ±1, la valeur différente de toutes les autres) ; quatre propositions mélangées, chacune
  `{ latex, juste, code, note }`. `jugerChasse(item, indice)`.
- `chasseEligible(item)` : au moins `CHASSE_MIN_ERREURS_NOMMEES` démarches nommées, et quatre
  propositions.
- `choisirLaFacon(p, item, hasard)` : `modeSouhaite` puis `modeAdmis` (cœur commun), puis la
  garde de la chasse. Le hasard n'est appelé que pour une compétence maîtrisée.
- `MESSAGE_RECOPIE` : « Un nombre a été mal recopié : compare chaque nombre avec l'énoncé. »

## Tâche 4 — le tirage et l'enregistrement

- `seance.js` : `tirerUnItem` pose `item.facon`, et `item.tuiles` ou `item.propositions` ;
  `ranger` écrit `item.facon` (et `trous` quand il manque). `MODE_ENREGISTRE` devient le mode par
  défaut.
- `chez-l-hote.js` : la réponse gardée retient `facon` ; une réponse gardée par E2 (sans `facon`)
  se range en `trous`.
- Essais : les seuils de `CONFIG` (trous, tuiles, chasse, au hasard une fois maîtrisée), la
  distance qui descend aux trous, la chasse refusée faute de deux erreurs, le mode écrit, la
  réponse gardée d'E2.

## Tâche 5 — les écrans

- `seance/Tuiles.svelte` : les cases en lecture seule (le dessin de celles du clavier), les
  tuiles à la place du pavé (formules), un toucher pose la tuile dans la case libre suivante,
  toucher une case la vide ; « Valider ».
- `seance/Chasse.svelte` : quatre démarches en boutons pleine largeur, toucher choisit
  (`aria-pressed`), « Valider » confirme ; après le verdict, chacune nommée sur place (« Le bon
  calcul : … », le nom de l'erreur, « Ton choix »).
- `seance/Seance.svelte` : la ligne de consigne, l'écran de réponse selon `item.facon`, la
  correction sans Giac pour les tuiles et la chasse, le message de la recopie.

## Tâche 6 — le banc dans le navigateur

Le banc d'E2 ter repris : le vrai serveur (données jetables), le jeu assemblé dans le dossier
de travail, une progression préparée pour que la séance montre les trois façons (une compétence
à 60 %, une à 90 % non maîtrisée). Des tuiles posées et jugées, une chasse avant et après la
réponse, une recopie, une erreur nommée, le bilan ; les tentatives enregistrées avec leur mode.
Captures à 390 px, chacune lue.

## Tâche 7 — relecture, registre, documents

Relecteur neuf sur le diff ; chaque Important reproduit par un essai avant d'être corrigé,
chaque Minor consigné. Registre `2026-12-11-e3-tuiles-chasse-registre-execution.md`. Le
recadrage (ligne E3), l'état de la plateforme, la reprise.

## Tâche 8 — arrêt

Compte rendu à Jérôme. Poussée et demande de fusion sur sa demande ; mise en ligne avec son
accord (`npm run build` dans `jeu-physique/` du clone servi ; l'appli ne change pas).
