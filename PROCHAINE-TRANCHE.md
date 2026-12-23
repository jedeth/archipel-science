# PROCHAINE TRANCHE — V2-E·b·1 : la salle d'arcade

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 23/12/2026. À lire à la racine du clone, puis « lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme.*

*(Posé dans le clone par Jérôme le 23/12, fait par Claude Code le même jour sur la branche `salle-d-arcade`. Le bilan, les écarts et les questions : `journal/2026-12-23-salle-d-arcade.md`. Écarts : le crochet s'écrit `morceaux(c, reponse)` (le second argument, facultatif, découpe les erreurs connues) ; le vaisseau de l'appli est porté aussi ; le record est un fait du journal du jeu, pas `progression.bonus`. La version précédente de ce fichier : `git show b42fb2a:PROCHAINE-TRANCHE.md`.)*

## Où on en est

`main` à `b42fb2a` (PR #106 : l'archipel du courant fusionné ; PR #105 : l'entraînement de physique de seconde, fait). Il reste à finir **V2-E, « une seule application »** — dissoudre l'ancienne appli `olympiade/client/`. La réflexion complète est dans `V2E-OLYMPIADE-REFLEXION.md` (§ 3).

**Décidé avec Jérôme (22/12)** : l'entraînement de physique (E·a) est fait. On garde **l'arcade**, qui revient en **salle d'arcade** (cette tranche). **Le dragon ne revient pas** : il sera remplacé par un repère plus neutre, esprit du challenge **sans sanction** — à concevoir **à la tranche suivante (E·b·2), pas ici**. Cette tranche ne fait **que la salle d'arcade**.

## Le constat

L'ancienne appli garde une pièce de **motivation** que le jeu n'a pas : **la partie bonus des astéroïdes** (`olympiade/client/js/asteroides.js`, 473 lignes). Son principe, décidé par Jérôme le 16/11 : après une série de bonnes réponses, on **propose** (jamais on n'impose) une partie ; la réponse d'un développement est à trous (« 3(2x − 5) = □ □ ») ; des astéroïdes descendent, chacun porte un **morceau** de réponse (un terme : « 6x », « −15 ») ; on touche le bon pour chaque trou, dans l'ordre ; les autres sont des **pièges tirés des erreurs connues du gabarit** (le signe mangé, la distributivité partielle…) ; toucher un piège coûte une vie et **nomme l'erreur** ; trois pièges finissent la partie ; ça accélère à chaque question réussie. **Règle d'or : c'est un bonus — rien ne se perd, seul un record monte, et la partie ne touche pas aux fenêtres de maîtrise des compétences** (la vitesse n'y entre jamais).

Le « Jeu de sciences » du menu de l'ancienne appli n'était que le **lanceur** du jeu : il n'y a rien à rapatrier de ce côté. Le seul vrai morceau d'arcade, ce sont les astéroïdes.

## Ce qu'on vise

**Une salle d'arcade dans le jeu**, où Côme (et ses frères) peut jouer la partie bonus des astéroïdes, **nourrie par les gabarits du jeu** (maths et physique) et par leurs **tables d'erreurs** déjà écrites. Après cette tranche, la motivation de l'ancienne appli vit dans le jeu, et il ne lui reste plus rien d'unique (ce qui ouvrira E·c, le retrait de la coquille).

## Le travail

**1. Porter le moteur des astéroïdes dans le jeu.**
Recrée la partie bonus dans `jeu-physique/src/` (au propre, en Svelte + un module de logique pure), en reprenant la mécanique d'`asteroides.js` : les morceaux qui descendent, les trous à remplir dans l'ordre, les pièges qui coûtent une vie et nomment l'erreur, l'accélération, les trois vies. **La logique (tirer les morceaux, les pièges, l'état de la partie, le record) se teste en Node** ; une seule couche touche le canvas / le DOM. Garde les décisions du 16/11 : **des morceaux, pas des réponses entières** (on construit, on ne reconnaît pas — le QCM reste interdit hors chasse à l'erreur).

**2. La nourrir avec les gabarits, pas avec l'ancienne appli.**
L'arcade ne doit **pas** dépendre d'`olympiade/client/`. Elle lit un **gabarit du jeu** (au moule de `gabarits.js`) : les **pièges viennent du champ `erreurs`** du gabarit (déjà là, maths comme physique) ; les **bons morceaux** viennent d'une décomposition de l'attendu. Comme tous les attendus ne se découpent pas en morceaux (une réponse de physique est souvent **un seul nombre avec son unité**), ajoute un **crochet optionnel** au moule : un gabarit qui sait nourrir l'arcade expose `morceaux(c) → [bonnes pièces]`. **La salle ne propose que les gabarits qui définissent ce crochet.** Commence par les gabarits de **développement / calcul littéral** (ceux pour qui l'arcade a été pensée) ; n'en force aucun autre. C'est additif : aucun gabarit existant n'est renommé ni cassé.

**3. La salle, un lieu du jeu — et l'invitation après une série.**
Deux chemins vers l'arcade, aucun imposé :
- **un lieu** : une « salle d'arcade » accessible depuis le monde (ou depuis « Aujourd'hui »), où l'on choisit de jouer ;
- **l'invitation** : après une série de bonnes réponses dans « Ma séance » (le seuil d'`asteroides.js`, `CONFIG.BONUS_SERIE` = 15, puis 30, 45…), le jeu **propose** une partie, avec un **« Plus tard »** toujours disponible. Jamais de partie imposée, jamais au milieu d'une découverte.

**4. Sans sanction, et sans dragon.**
Rien ne se perd en jouant : pas de score qui verrouille, pas de chrono qui pénalise une compétence, **aucune touche aux fenêtres de maîtrise**. Le seul enjeu est un **record personnel** (le meilleur score de la salle). **Le dragon (`creature.js`) ne revient pas** et aucun compagnon n'est ajouté ici : le repère neutre qui remplacera le dragon est la tranche d'après.

## Ce qu'on NE fait PAS dans cette tranche

- On **ne retire pas** l'ancienne appli (`olympiade/client/` reste entière) : son retrait, c'est **E·c**, une fois l'arcade casée.
- On **ne ramène pas le dragon**, et on **ne conçoit pas** encore son remplaçant (le sablier / repère neutre) : c'est **E·b·2**, après la décision de Jérôme sur sa forme.
- On **ne touche pas** à l'archipel du courant ni à l'océan appliqué (déjà sur `main`), ni à la première, ni aux autres classes.

## La vérification

Un banc (logique en Node + une partie regardée en capture) : un gabarit de développement **nourrit l'arcade** ; les morceaux descendent ; toucher le bon **remplit un trou dans l'ordre** ; toucher un **piège** (une erreur connue du gabarit) **coûte une vie et nomme l'erreur** ; trois pièges **finissent la partie** ; la partie **ne change aucune fenêtre de maîtrise** (un essai le vérifie noir sur blanc) ; la **salle d'arcade est accessible** depuis le monde ; l'**invitation après une série** apparaît et le **« Plus tard »** marche. `npm test` à la racine au vert (les essais de la logique d'arcade compris).

## Les règles (rappel)

- **Rien en ligne sans l'accord de Jérôme.**
- **Clés et compétences : on ajoute, on ne renomme jamais.** Le crochet `morceaux(c)` est un ajout optionnel au moule ; aucun gabarit existant n'est modifié dans son attendu ni ses erreurs.
- Pas de score qui sanctionne, pas de verrou, pas de chrono pénalisant. Giac reste le juge du fond ailleurs ; l'arcade, elle, ne juge rien de la progression. Le jeu marche hors ligne. Commentaires en français. Dater avec `git log`. Jamais les comptes des enfants. Testeur-élève au besoin. Une branche, un journal dans `journal/`, une PR.

## Le journal

Dans `journal/2026-12-??-salle-d-arcade.md` : le moteur porté et ce qui est resté pur / ce qui touche le canvas ; comment l'arcade lit un gabarit (le crochet `morceaux(c)`, les pièges tirés d'`erreurs`) ; **quels gabarits la nourrissent** aujourd'hui ; où la salle s'accroche dans le monde et comment marche l'invitation après une série ; la preuve que **rien ne touche les fenêtres de maîtrise** ; et **tes questions** — en particulier : un attendu de **physique** (un seul nombre + unité) pourrait-il un jour nourrir l'arcade (par ex. en morceaux « valeur » + « unité », ou en chiffres à poser), ou vaut-il mieux la laisser aux réponses **à plusieurs termes** (l'algèbre) pour l'instant ?
