# PROCHAINE TRANCHE — V2-E·a : l'entraînement de physique dans la séance (seconde)

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 22/12/2026. À lire à la racine du clone, puis « lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme.*

*(Posé dans le clone par Jérôme le 22/12, fait par Claude Code le même jour sur la branche `entrainement-physique`. Le bilan, les écarts et les questions : `journal/2026-12-22-entrainement-physique.md`. Écarts : pas de tuiles pour la physique (une réponse d'un seul nombre : ce serait un QCM), les cases et la chasse à la place ; le pont découverte → entraînement n'existait pas pour les maths, il est branché pour la physique seulement. En route, « Ta séance » ne voyait pas les réponses de la séance (`lib/hote.js`) : corrigé. La version précédente de ce fichier : `git show fea8967:PROCHAINE-TRANCHE.md`.)*

## Où on en est

`main` à `fea8967` (PR #104 : la calculatrice partout + un seul monde, faits). On attaque le dernier gros morceau structurel de la V2 : **V2-E, « une seule application »** — dissoudre l'ancienne appli `olympiade/client/`. La réflexion complète est dans `V2E-OLYMPIADE-REFLEXION.md`.

**Décidé avec Jérôme (22/12)** : on commence par **l'entraînement de physique**, pour la **seconde** (Côme). L'arcade sera gardée **plus tard** ; le dragon sera **remplacé** par quelque chose de plus neutre (un sablier ou autre), esprit du challenge **sans sanction** — à concevoir en E-b, **pas dans cette tranche**.

## Le constat

Le moteur d'entraînement est **déjà dans le jeu** : `commun/adaptatif.js`, la séance (`seance/seance.js`, `programmes.js`), les modes (trous, tuiles, chasse), les gabarits **maths** (`olympiade/vecteurs.js`, `quatrieme.js`, `ce2.js`). Mais **la séance ne sait entraîner que les maths**. La physique (les **Problèmes**, les **Gestes**) vit encore seulement dans l'ancienne appli (`olympiade/client/js/gabarits-physique.js`, `donnees/chute_libre.js`, `donnees/gestes.js`). C'est le vrai manque.

## Ce qu'on vise

**Que « Aujourd'hui » puisse proposer un entraînement de physique** quand une notion de physique de Côme est fragile — dans le même moteur, le même écran, la même progression que les maths. Après cette tranche, l'entraînement de physique n'a plus besoin de l'ancienne appli.

## Le travail

**1. Des gabarits de physique de seconde, au moule du jeu.**
Créer des gabarits de physique dans `jeu-physique/src/olympiade/` (p. ex. `physique-seconde.js`), au **moule de `gabarits.js`** : `tirer(h) → construire(c) → { enonce, figure, attendu, erreurs }`, avec `demarches(c)`, `libelles` et `chasse` comme les vecteurs. **Giac vérifie l'attendu** (c'est la règle du jeu). Les **tables d'erreurs** sont le trésor : reprends celles des gabarits de physique de l'**ancienne appli** (`gabarits-physique.js`, `chute_libre.js`, `gestes.js`) là où elles collent, et complète. Les énoncés portent une unité : une réponse de physique est un nombre **avec son unité**, vérifié exactement.

**2. Les notions de la physique de seconde comme cible.**
Les gabarits couvrent les **notions du parcours de physique de seconde** (`src/parcours/seconde-physique.js` ou l'équivalent), pas un choix arbitraire : une compétence de gabarit s'accroche à une notion, comme les vecteurs s'accrochent à `seconde-maths`. Commence par un petit lot cohérent (quelques notions bien choisies), quitte à étendre ensuite.

**3. Le changement structurel : plusieurs programmes par classe.**
Aujourd'hui, `programmes.js` donne **un** programme par classe (Côme/2nde → les vecteurs). Pour que la 2nde s'entraîne en **maths ET en physique**, une classe doit pouvoir avoir **plusieurs programmes**. Ajoute un programme `PHYSIQUE_SECONDE = programme("physique-2nde", "la physique de 2nde", ["2nde", ...], [ … ])`, et **généralise la sélection** (dans `seance.js` / `aujourdhui.js`) pour que l'adaptatif tire « ce qui est fragile » **à travers tous les programmes de la classe**, maths et physique mêlés. C'est ce changement qui rend l'appli « moins éparpillée ».

**4. Le pont découverte → entraînement.**
Quand Côme franchit une **étape de découverte de physique**, les notions qu'elle établit (`src/notions/etapes.js`) entrent dans sa boîte à réviser, et la séance propose le gabarit correspondant s'il existe (c'est le § 6 de `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`). Vérifie si c'est déjà branché pour les maths ; si oui, étends-le à la physique ; sinon, branche-le.

**5. Les modes.** Saisie à **trous** et **tuiles**, vérifiées par Giac. **Le QCM reste réservé à la chasse à l'erreur** (règle du brief). Pas de nouveau mode.

## Ce qu'on NE fait PAS dans cette tranche

On **ne touche pas** à l'ancienne appli (`olympiade/client/` reste) : son retrait, c'est E-c, une fois la physique casée. On **ne porte ni l'arcade ni le dragon** : c'est E-b (avec le dragon remplacé par un élément neutre sans sanction). On reste sur la **seconde** : la première et les autres classes viendront après.

## La vérification

Un banc (le vrai serveur, des données jetables, un élève de 2nde) : la séance de Côme **propose une série de physique** quand une notion de physique est fragile ; une réponse de physique est **vérifiée par Giac avec son unité** ; une **erreur connue** de physique est nommée ; l'adaptatif **mélange maths et physique** sur plusieurs jours ; franchir une étape de découverte de physique rend sa notion **entraînable** à la séance suivante. Captures. `npm test` à la racine au vert (les essais des programmes et des gabarits compris).

## Les règles (rappel)

- **Rien en ligne sans l'accord de Jérôme.**
- **Clés et compétences : on ajoute, on ne renomme jamais.** Reprends les **identifiants de compétence** de la physique de l'ancienne appli là où ils existent, pour que la progression se continue d'un côté à l'autre (le plan du 09/12 garde la structure `competences` partagée).
- Pas de score, de verrou, de chrono. Giac vérifie, et ne juge que le fond. Le jeu marche hors ligne. Commentaires en français. Dater avec `git log`. Jamais les comptes des enfants. Testeur-élève au besoin. Une branche, un journal dans `journal/`, une PR.

## Le journal

Dans `journal/2026-12-??-entrainement-physique.md` : les gabarits de physique créés et les notions visées, d'où viennent les tables d'erreurs, le passage à **plusieurs programmes par classe**, le pont découverte→entraînement (branché ou étendu), et **tes questions** — notamment si une notion de physique de seconde se prête mal à une réponse exacte vérifiable par Giac (auquel cas, laquelle, et comment tu l'as traitée).
