# Tranche E4 — la page du parent : registre d'exécution

Conception : `../specs/2026-12-11-e4-page-parent-design.md` ; plan : `2026-12-11-e4-page-parent-plan.md`.
Branche `e4-page-parent`, dossier de travail `/home/molina/archipel-e4`, au-dessus de `9ddbbab`
(la fusion de la carte des notions, PR #56). Exécutée le 11/12/2026, en TDD : chaque essai vu en
échec avant le code, des mutants faits à la main, un relecteur neuf.

## Les décisions de Jérôme (11/12), dans l'ordre

1. « 1 à 7 ok » sur les sept questions : quatre états (jamais vue, en cours, acquise, à revoir) ;
   un rappel = une réponse après au moins 3 jours sans pratique, la compétence acquise juste avant ;
   les données existantes (la fenêtre de 10, l'historique de 200), sans rien enregistrer de plus ;
   partout (les vecteurs de « Ma séance » et l'algèbre) ; les noms des vecteurs dans `commun/` ; les
   erreurs nommées et la façon de répondre visée ; M4.
2. L'approche A : le calcul dans l'appli (`suivi.js`), qui rejoue l'historique avec la règle de l'engin.
3. M4 dans E4 : le verdict de la chasse ne dit plus « Tu as calculé ».
4. Les sections 1 à 4 de la conception, validées une à une, textes compris (13 messages de chasse,
   21 libellés).
5. « Écris la conception et lance l'exécution ».

## Les chiffres

| | Au départ (`9ddbbab`) | Après le code | Après la relecture |
|---|---|---|---|
| Essais de `commun/` | 42 | 42 | 42 |
| Essais de l'appli | 727 | 758 | 771 |
| Essais du jeu | 3 434 | 3 453 | 3 453 |
| `suivi.js` | 165 lignes | 437 | 534 |
| Fichiers d'essai neufs | — | `suivi-etats.test.js`, `parent-seance.test.js`, `vecteurs-libelles.test.js` | 478, 75 et 100 lignes |

## Ce qui a été fait

| Commit | Contenu |
|---|---|
| `8c3f76c` | Documents d'état (la carte des notions fusionnée), conception et plan |
| `6277d5a` | Tâche 1 : `libelles` sur les douze gabarits de vecteurs, `chasse` sur les treize erreurs dont le message dit « tu » ; `−` (le vrai signe) dans le produit |
| `910c9b2` | Tâche 2 : `jugerChasse` rend le message de chasse ; les cases et les tuiles gardent « Tu as calculé » |
| `6c4e6c3` | Tâche 3 : `seanceDuJeu`, la partie `seance` de `commun/titres-du-jeu.js` (refait par `npm run titres` : 540 étapes, 49 cartes, 9 compétences) |
| `c98af19` | Tâche 4 : `suiviDUneCompetence` (les quatre états, la date d'acquisition, le dernier rappel), `faconVisee` |
| `b735887` | Tâche 5 : `phrasesDuSuivi`, `bilanDesEtats`, `jourEtMois` (heure de Paris), `htmlDUneCompetence`, `libelleDansLesTables` |
| `15af053` | Tâche 6 : la section « Ma séance — les vecteurs » de la page du parent ; le Suivi passe par le même HTML ; le style des quatre états |
| `add3368` | Retouches du banc : pas de courbe vide ; les vecteurs dans une carte |
| `18fbeb0` | Correctifs de la relecture (deux Important, huit mineurs) |
| `e9f61d6` | Correctif du correctif : seule une réinitialisation voisine retire une date |
| (ce commit) | Ce registre ; l'état de la plateforme, le recadrage, la reprise de l'appli |

## Écarts au plan et à la conception

1. **La liste des vecteurs est dans une carte** (`.niveau`, comme les niveaux du Suivi) : sans elle, au
   banc, la liste flottait sur le fond de la page.
2. **Pas de courbe pour une compétence sans exercice dans l'historique** (acquise, mais tout est sorti
   des 200) : le banc montrait un blanc. Essai d'abord.
3. **`libelleDansLesTables`**, une petite fonction de plus : `parent.js` cherche le libellé d'une
   erreur dans celles de la séance, puis dans `LIBELLES_ERREURS`, sans lire une propriété héritée
   (`Object.hasOwn`), et retombe sur le code.
4. **Le rejeu reçoit la vraie fenêtre** (relecture, I1 et I2) : trois fonctions de plus dans `suivi.js`,
   `historiqueComplet`, `partagentUnExercice` et `progressionLisible`.
5. **La note du Suivi dit aussi « Une compétence réinitialisée repart de zéro »**, et celle de la
   séance, « « Tout réinitialiser » les remet à zéro » : un vecteur ne se réinitialise pas seul (M6).

## Les mutants

| Où | Mutants | Tués |
|---|---|---|
| Tâche 1, libellés et chasse | 5 | 5 |
| Tâche 2, `jugerChasse` | 3 | 3 |
| Tâche 3, la séance dans `titres-du-jeu.js` | 3 | 3 |
| Tâche 4, les états | 16 | 16 ; trois d'abord survivants (le rappel « acquise juste avant », le `>=` des 3 jours, la garde `finitAcquise`), tués par trois essais ajoutés |
| Tâche 5, phrases et HTML | 8 | 8 ; le tri des erreurs d'abord survivant, tué en donnant les erreurs dans le désordre |
| Tâche 6, la page | 3 | 3 |
| Correctifs de la relecture | 17 | 16 ; six d'abord survivants, tués par des essais ajoutés ; un **équivalent** : retirer le raccourci de `progressionLisible` (une fenêtre propre rend une copie identique au lieu de la même progression) |
| Le relecteur, dans sa copie | 19 | 16 ; les deux de M1 et un sans effet. Le mutant du détail est tué depuis l'essai de M1 ; celui du nom survit (le nom vient d'un fichier fabriqué, sûr) |

## Les bancs (captures lues)

**L'appli** (`banc-e4/banc.mjs` dans le brouillon : serveur d'essai sur le port 3456, comptes jetables,
une progression fabriquée) : 390 px clair et sombre, 1 280 px, le Suivi du niveau 1, la séance vide
en sombre. Neuf compétences, bilan « 2 acquises · 3 en cours · 3 à revoir · 1 jamais vue », les quatre
couleurs, pas de défilement horizontal ; un compte sans vecteurs : « Pas encore de séance de
vecteurs. », carte cachée. Repassé après la relecture : mêmes états, mêmes dates, les nouvelles notes.
Seule erreur de la console : `/favicon.ico` en 404, antérieure à la tranche.

**Le jeu** (`banc-e4/jeu.mjs`, la séance d'E3) : dix exercices ; la chasse sur `vec-point`, la démarche
« coordonnées de u échangées » choisie : « Ce calcul échange les coordonnées du vecteur : xD = xA + x,
yD = yA + y. » ; dans les cases (parallélogramme) le message reste « … Le point que tu donnes ferait
ACBD. », voulu ; largeur 390, aucune requête vers l'extérieur. La capture « sombre » est identique à
la claire : le jeu n'a pas de thème sombre (aucune règle `prefers-color-scheme` dans `src/`).

## La relecture

Un relecteur neuf (Opus), sans mes conclusions : le diff `9ddbbab..add3368`, la conception, le plan.
Ses scripts dans une copie, 19 mutants. **Deux constats Important**, chacun reproduit par un essai vu
en échec avant d'être corrigé.

**I1 — l'historique tronqué à 200 redatait une acquisition, de séance en séance.** Le rejeu part d'une
fenêtre vide alors que la vraie ne l'était pas : au dixième exercice encore présent, il « découvrait »
une acquisition. Scénario mesuré : acquise le 01/12, pratiquée chaque jour ; la page disait « Acquise
le 13/12 » au 22e jour, « le 21/12 » au 30e. Correction : la première fois que la fenêtre du rejeu est
pleine, une acquisition n'est datée que si l'historique est sûrement complet (moins de 200 lignes, et
aucune compétence **voisine** réinitialisée). Les acquisitions suivantes gardent leur date.

**I2 — le rejeu comptait des réponses que la fenêtre n'avait jamais reçues.** (a) Joué « hors du
sentier » (porte de l'île, Gestes, niveau fermé), un exercice ne compte que pour le geste choisi
(`choisirItemGeste`), mais son gabarit en fait travailler deux : la double distributivité comptait
pour le signe dans le rejeu. Mesuré : le signe à 7 sur 10, jamais acquis, devenait « à revoir — la
maîtrise s'est perdue (acquise le 01/12) » ; ou un faux « Dernier rappel : réussi ». (b) Le parent
réinitialise DIST : le serveur retire de l'historique des lignes que la fenêtre du signe garde ; le
signe « en cours » devenait « à revoir ». Correction : depuis la plus ancienne réponse de la vraie
fenêtre, une ligne qui n'y est pas est écartée ; et si la fin du rejeu ne retrouve pas la vraie
fenêtre (dates et justesse), on n'en tire rien : ni date, ni rappel, ni « maîtrise perdue ».

Ses huit mineurs, et ce qui en a été fait :

| # | Constat | Suite |
|---|---|---|
| M1 | L'essai de l'échappement ne couvrait pas le détail (là où un code brut du fichier arrive) | **corrigé** : un essai ; le mutant tué |
| M2 | L'essai des imports de `parent.js` ne voyait pas un import sur plusieurs lignes (celui de `suivi.js`) | **corrigé** : l'expression voit les deux formes ; l'ancienne, en mutant, est tuée |
| M3 | « Deux cents fois chacune », mais l'essai vérifiait `> 13` | **corrigé** : les treize, chacune rencontrée |
| M4 | L'en-tête de `titresDuJeu` ignorait la séance | **corrigé** |
| M5 | `itemsDe` et `nombreEt` sans « Reçoit / Renvoie » | **corrigé** |
| M6 | Les notes : le Suivi ne disait pas la réinitialisation, la séance la disait à tort | **corrigé**, avec un essai |
| M7 | Un code « constructor » donnait un compte absurde dans `bilanCompetence` | **corrigé** : une `Map` ; essai d'abord |
| M8 | Une entrée `null` dans une fenêtre de vecteurs arrêtait toute la page | **corrigé** : `progressionLisible` ; les trois lectures (état, façon, chiffres) essayées |

Après les correctifs : 42, 771 et 3 453 essais, tous verts. En relisant mon correctif de I1, j'ai vu
qu'il allait trop loin : toute réinitialisation, même sans lien, retirait leur date aux premières
acquisitions des vecteurs. Corrigé (`e9f61d6`), essai d'abord, trois mutants (comptés plus haut).

## Points consignés

1. **Une limite qui reste, en algèbre seulement** : pour une réponse **plus ancienne que la fenêtre**,
   le rejeu ne peut pas savoir si elle a compté pour la compétence (l'historique ne note pas les
   compétences créditées). Des doubles distributivités jouées hors du sentier, puis dix réponses
   au signe, peuvent encore donner « à revoir » à un signe jamais acquis. Les vecteurs n'y sont pas
   exposés (un exercice, une compétence). Le remède sûr : que chaque ligne de l'historique note les
   compétences qu'elle a créditées (un champ ajouté, rien ne casse ; l'engin commun change). Contraire
   à la décision « données existantes » : **à décider par Jérôme**.
2. Les erreurs et la courbe du Suivi comptent aussi les exercices joués hors du sentier (même cause) :
   antérieur à E4.
3. Après une réinitialisation d'une compétence voisine, la première acquisition d'une compétence
   n'est plus datée (la page dit « acquise », sans date) : voulu, c'est le prix de I1.
4. `parent.js` reste sans `try/catch` autour de chaque section (déjà consigné) ; M8 retire le seul cas
   neuf qu'apportait la tranche.
5. Le mutant du relecteur sur `echapperHtml(nom)` survit : le nom vient de `commun/titres-du-jeu.js`
   ou du graphe, des fichiers fabriqués ou écrits à la main, jamais de la progression.
6. `/favicon.ico` en 404 sur la page du parent : antérieur, sans effet.
7. Le jeu n'a pas de thème sombre : la capture sombre du banc du jeu n'apprend rien.
