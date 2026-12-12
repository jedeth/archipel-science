# Tranche E2 bis — Le clavier mathématique

> Écrite le 10/12/2026, après l'essai de « Ma séance » par Jérôme : il a dû taper `sqrt` pour
> une racine. Sa demande : « un clavier ou des tuiles pour les touches qui ne sont pas les quatre
> opérations, une calculatrice scientifique facilement manipulable à l'écran, au doigt ou à la
> souris, nécessaire dans à peu près toute la plateforme », compatible LaTeX / KaTeX.
> Branche `clavier-mathematique`, dossier de travail `/home/molina/archipel-clavier`. Elle passe
> **avant E3** (toute compétence commence en trous : c'est là que Côme tape).
> **Rien en ligne** sans l'accord de Jérôme.

## 0. En deux phrases

Les cases où l'on tape une valeur exacte (une fraction, une racine) deviennent des champs où la
formule s'écrit comme dans le cahier, avec un pavé de touches dessous : 7, a/b, 2 donne une vraie
fraction 7 sur 2. L'outil est **MathLive**, embarqué dans le jeu ; les touches sont les nôtres.

## 1. L'essai de faisabilité (fait le 10/12)

Une page seule (`essai-clavier.html`, hors du jeu, pas livrée) : le milieu de [AB] en deux champs,
la distance en un champ, nos touches dessous. Assemblée par Vite avec le jeu, servie en local,
passée au banc Playwright à 390 px (écran tactile simulé), à la souris sur un écran d'ordinateur,
puis avec un téléphone réglé en thème sombre. Cinq captures, toutes lues.

| Question | Réponse |
|---|---|
| MathLive est-il vivant ? | version 0.111.4 du 31/10/2026, licence MIT, aucune dépendance |
| Combien pèse-t-il ? | 224 Ko compressés (Giac : 19 Mo). Aucune police en plus : il prend celles de KaTeX que le jeu déclare déjà |
| Charge-t-il quelque chose d'Internet ? | non : zéro requête hors de la page, zéro erreur, zéro avertissement (sons coupés, dossier de polices coupé) |
| Le clavier du téléphone s'ouvre-t-il ? | non : le champ caché de MathLive porte `inputmode=none` ; son propre clavier reste fermé (`mathVirtualKeyboardPolicy = "manual"`) |
| Toucher une touche fait-il perdre le curseur ? | non : le curseur reste dans le champ (vérifié après chaque touche) |
| Les touches écrivent-elles juste ? | oui : 7, a/b, 2 → `\frac72` ; −, 3, a/b, 2 → `-\frac32` ; √, 3, 4 → `\sqrt{34}` ; 3, √, 2 → `3\sqrt2` ; 2, puissance, 3, →, +, 1 → `2^3+1` ; ( ), 1, +, 2, →, ×, 5 → `\left(1+2\right)\times5` ; 1, virgule, 5 → `1{,}5` |
| Une case laissée vide se voit-elle ? | oui : un petit carré, que l'on retrouve dans le LaTeX (`\placeholder{}`) |
| Le clavier de l'ordinateur marche-t-il ? | oui : `7/2` fait une fraction, `sqrt34` et `sqrt(34)` une racine, `3sqrt2` donne 3√2, `^` une puissance, `1,5` une virgule. Les premières lettres ne se perdent que si l'on tape dans la même milliseconde que le clic ; à 50 ms, plus rien ne se perd |
| La page défile-t-elle de côté ? | non (390 px) |
| Téléphone en thème sombre ? | le champ reste clair comme le jeu ; seule la couleur de la case sélectionnée change (bleu vif au lieu de bleu pâle) : à fixer (§ 4) |
| Le LaTeX se traduit-il pour Giac ? | oui, par un petit traducteur écrit pour l'essai : `\frac72` → `(7)/(2)`, `3\sqrt2` → `3*sqrt(2)`, `1{,}5` → `1.5` ; une lettre ou une case vide → rien (illisible). La sortie « ascii-math » de MathLive ne convient pas : elle écrit `3sqrt(2)` et `1,5`, que Giac lirait mal |

**Pas vérifié** : un vrai téléphone (iPhone, Android, l'application Android). Le banc simule le
toucher, pas le clavier du système. Le mécanisme (`inputmode=none`) est le mécanisme standard.

## 2. Ce que voit Côme

- **Le champ** : à la place des cases de texte de la séance et de l'Olympiade. Les deux champs
  `( … ; … )` d'un couple, ou un seul pour un nombre. La formule s'écrit en vraie écriture
  mathématique, avec les polices de KaTeX (celles des énoncés).
- **Le pavé**, toujours visible sous le champ, jamais par-dessus l'énoncé ni la figure :

  ```
  [ 7 ][ 8 ][ 9 ][ ÷ ][ a/b ]
  [ 4 ][ 5 ][ 6 ][ × ][  √  ]
  [ 1 ][ 2 ][ 3 ][ − ][ aⁿ  ]
  [    0   ][ , ][ + ][ ( ) ]
  [ ← ][ → ][ ⌫ ][  Valider ]
  ```

  **a/b** prend le nombre qui précède comme numérateur et place le curseur au dénominateur (comme
  une calculatrice) ; au début d'une case, il pose une fraction à deux cases vides. **√** pose une
  racine et place le curseur dedans. **aⁿ** pose une puissance du nombre qui précède. **( )**
  pose deux parenthèses. **→** sort d'une fraction ou d'une racine ; au bout de la case x, il
  passe à la case y. **Valider** est dans le pavé : le pouce ne quitte pas le pavé.
- **Au clavier de l'ordinateur**, tout marche aussi : la ligne d'aide devient « Les touches, ou
  ton clavier : / fait une fraction, sqrt une racine, ^ une puissance. » Entrée valide.
- **Après la correction**, le champ reste affiché tel qu'il l'a écrit, en lecture seule.
- **Une réponse illisible** est nommée : « Une case est restée vide. » (une fraction sans
  dénominateur) ; « Écris un nombre : pas de lettre ici. » (une lettre tapée au clavier) ; sinon
  le message d'aujourd'hui (« Je n'ai pas su lire ta réponse. Écris-la autrement. »).

## 3. Les approches

1. **MathLive pour le champ, nos touches dessous (retenue).** Le seul éditeur de formules du web
   qui soit tenu à jour et fait pour le doigt ; l'essai (§ 1) lève les doutes techniques. Nos
   touches plutôt que le clavier intégré de MathLive : elles restent dans la page au lieu de
   glisser par-dessus le bas de l'écran, elles ont l'allure du jeu, et chaque exercice choisit
   les siennes.
2. **MathLive avec son propre clavier**, réglé à nos touches. Moins de code, mais un panneau qui
   recouvre la moitié basse de l'écran (là où sont la figure et le bouton), d'une autre allure que
   le jeu, et des réglages plus difficiles à tenir.
3. **Un pavé maison sur une case de texte ordinaire**, avec un aperçu KaTeX dessous. Léger, mais
   l'écriture reste en ligne (des parenthèses à gérer, une fraction de fraction pénible), l'aperçu
   est à côté de ce qu'on écrit, et les soucis de curseur au doigt seraient tous à notre charge.

(Les formules à trous dessinées de l'appli restent ce qu'elles sont : un mode guidé, pas une
calculatrice.)

## 4. Le composant

- **Chargé à la demande** : MathLive n'est chargé qu'à l'ouverture d'un exercice qui en a besoin
  (`import()` dynamique). Le premier chargement du jeu ne grossit pas.
- **Réglé une fois pour toutes** : son propre clavier jamais ouvert, pas de menu, pas de sons, pas
  de dossier de polices (celles de KaTeX), virgule décimale, parenthèses intelligentes, les deux
  petits boutons du champ masqués, **les couleurs du jeu quel que soit le thème du téléphone**
  (dont la case sélectionnée).
- **Une version figée** : `mathlive` 0.111.4, version exacte dans `package.json` ; sa licence MIT
  rangée dans `jeu-physique/LICENCES/`, à côté de celle de KaTeX.
- **Les jeux de touches** : le pavé du § 2 est le jeu « nombres exacts ». π et ×10ⁿ n'y sont
  pas : ils viendront, en rangée de plus, avec le premier exercice qui en a besoin (la physique,
  les puissances de 10 de Saul), et la garde de saisie apprendra alors `pi`.
- **La traduction LaTeX → Giac** : une fonction pure, testée, pour la seule partie du LaTeX que
  nos touches écrivent (chiffres, virgule, quatre opérations, fractions, racines, puissances,
  parenthèses). Elle accepte les deux écritures de MathLive (`\frac72` et `\frac{7}{2}`), écrit
  les multiplications sous-entendues (`3\sqrt2` → `3*sqrt(2)`), et rend « case vide » ou
  « lettre » au lieu d'une écriture quand il le faut. Ce qu'elle rend passe ensuite par la garde
  d'E2 (`estUneEcritureDeNombre`), puis par Giac : **la correction ne change pas**.

## 5. Où il va

| Où | Dans cette tranche |
|---|---|
| « Ma séance » (mode trous) | oui |
| L'Olympiade (« S'entraîner », en saisie) | oui (les mêmes cases, le même code) |
| Le Repère (f(x) = … tapé) | plus tard : il demande une touche x et une formule avec une lettre, une autre décision |
| Les épisodes (des mesures : 6,5 cm) | non : le pavé numérique du téléphone suffit pour un nombre décimal |
| L'appli (ses trous dessinés en CSS) | non : décidé le 05/11 ; à revoir si l'appli va vers l'analyse |

## 6. Les données

Rien ne change : une réponse est enregistrée par son verdict, son code d'erreur, son temps et sa
façon de répondre, jamais par ce qui a été tapé. L'appli ne change pas.

## 7. Les fichiers

| Fichier | Rôle |
|---|---|
| `jeu-physique/src/clavier/latex-vers-giac.js` | **nouveau**, pur : la traduction (§ 4) |
| `jeu-physique/src/clavier/touches.js` | **nouveau**, pur : les jeux de touches, et ce que fait chaque touche (une frappe, un morceau de LaTeX à poser, une commande) |
| `jeu-physique/src/clavier/ChampMath.svelte` | **nouveau** : un champ MathLive réglé (§ 4), chargé à la demande |
| `jeu-physique/src/clavier/Pave.svelte` | **nouveau** : le pavé, qui écrit dans le champ actif |
| `jeu-physique/src/seance/Seance.svelte`, `src/olympiade/Olympiade.svelte` | les cases deviennent des champs ; Valider passe dans le pavé |
| `jeu-physique/src/olympiade/gabarits.js` | les messages d'une réponse illisible (case vide, lettre) |
| `jeu-physique/package.json`, `LICENCES/MathLive-MIT.txt` | la dépendance, figée ; sa licence |
| essais | `latex-vers-giac.test.js`, `touches.test.js` (nouveaux), `gabarits.test.js` |

La page d'essai du § 1 n'est pas livrée : elle est retirée avant le premier commit de code.

## 8. Les essais et les vérifications

- **En TDD** : la traduction, sur une table de cas (les formes courtes et longues de MathLive,
  la virgule, les parenthèses, une fraction dans une fraction, un nombre négatif, une puissance ;
  case vide, lettre, racine cubique, texte vide → pas d'écriture) ; **chaque réponse attendue des
  neuf gabarits, sur cent tirages, écrite en LaTeX comme MathLive l'écrirait, se traduit en une
  valeur égale** ; les jeux de touches et ce que fait chaque touche ; les messages d'une réponse
  illisible.
- **Mutants** à la main, comme en E2.
- **Au banc**, avec le jeu assemblé dans le dossier de travail et le vrai serveur sur des données
  jetables (le banc d'E2) : une séance entière répondue au doigt par les touches, une à la souris
  et au clavier de l'ordinateur ; aucune requête hors de la page ; MathLive pas chargé tant
  qu'aucun exercice n'est ouvert. Captures à 390 px (téléphone clair, téléphone sombre,
  ordinateur), chacune lue.
- La relecture neuve, puis les correctifs.

## 9. La mise en ligne

Avec ton accord, après la fusion : `npm run build` dans `jeu-physique/` du clone servi. L'appli ne
change pas : pas de conteneur à reconstruire.

## 10. Validé par Jérôme le 10/12/2026

Les quatre points ci-dessous, tels qu'écrits. Le point 4 laisse une décision à prendre ensemble
avant la fusion : comment rendre la page joignable depuis son téléphone.

1. **MathLive pour le champ, nos touches dessous** (§ 3), embarqué dans le jeu, chargé à la demande.
2. **Le pavé** du § 2 : ses touches (sans π ni ×10ⁿ pour l'instant), leur place, **Valider dans le
   pavé**, et → qui passe de la case x à la case y.
3. **La portée** (§ 5) : la séance et l'Olympiade maintenant ; le Repère plus tard ; les épisodes
   gardent le pavé du téléphone ; l'appli garde ses trous.
4. **Un essai sur ton téléphone** avant la fusion : le banc ne remplace pas un vrai doigt sur un
   vrai écran. Il demande de rendre la page joignable depuis ton téléphone : à décider ensemble.
