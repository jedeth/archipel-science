# La salle d'arcade (V2-E·b·1)

*23 décembre 2026. Branche `salle-d-arcade`, partie de `main` à `b42fb2a`. Brief : `PROCHAINE-TRANCHE.md` de claude.ai du 23/12 (posé dans le clone par Jérôme). Rien en ligne.*

## Ce qui est fait

La partie bonus des astéroïdes de l'ancienne appli (`olympiade/client/js/asteroides.js`, décidée par Jérôme le 16/11) vit maintenant dans le jeu, dans **une salle d'arcade**. Elle ne dépend plus d'`olympiade/client/` : elle est nourrie par les gabarits du jeu et par leurs tables d'erreurs. Le dragon ne revient pas, aucun compagnon n'est ajouté (E·b·2).

### Le moteur porté : ce qui est pur, ce qui touche l'écran

Trois fichiers dans `jeu-physique/src/arcade/` :

- **`arcade.js`, les règles, pures et testées en Node** (`arcade.test.js`, 22 essais) : les gabarits de la salle, l'invitation (`bonusPropose`), l'écriture d'un morceau (« +6x », « −15 », le vrai signe moins), la préparation d'une manche (les trous, les pièges), la partie (`creerPartie`, `attraper`, `vitesse`, `modeDeJeu`), le vaisseau (`tirTouche`, `atteignable`, `bornerVaisseau`), le record (`surDUnePartie`, `recordDansLeJournal`). Les réglages d'`adaptatif.js` (15 de série, 3 vies, 4 astéroïdes par trou, 45 px/s, +15 % par niveau, le vaisseau après 2 calculs…) sont recopiés dans `REGLAGES`.
- **`Asteroides.svelte`, la seule couche qui touche l'écran** : les astéroïdes sont des boutons posés dans le ciel par `transform` (on les touche du doigt, un lecteur d'écran les lit), l'animation par `requestAnimationFrame`, les commandes du vaisseau (glisser dans la bande du bas, les flèches ; tirer en touchant le ciel, « Feu », la barre d'espace). Les corrections que l'appli avait apprises aux captures sont gardées : un couloir par astéroïde, des hauteurs de départ tirées, les tirs effacés avec leur vague, un astéroïde caché ne se prend pas. L'onglet caché suspend la partie.
- **`SalleDArcade.svelte`, le lieu** : l'accueil (la règle, « rien ne se perd », le record, « Jouer »), la partie, la fin (le score, « Nouveau record ! », « Rejouer »).

Pas de canvas : comme dans l'appli, des boutons dans le DOM, plus simples à toucher et à vérifier.

Le second palier (le vaisseau, tranche 14 de l'appli) est porté aussi : le brief ne le nommait pas, mais il fait partie de la mécanique d'`asteroides.js`.

### Comment l'arcade lit un gabarit

Le moule de `gabarits.js` a un **crochet facultatif** : `morceaux(c, reponse)`. Il découpe une réponse du gabarit en termes, `[{ coef: 6, lettre: "x" }, { coef: -15, lettre: "" }]` pour 6x − 15 ; sans `reponse`, celle de l'attendu, avec, la valeur d'une erreur connue. Le brief disait `morceaux(c)` : l'argument de plus sert à découper aussi les erreurs, sans que l'arcade ait à connaître la forme d'une réponse.

Une manche (`preparerManche`) :

- **les bons morceaux** = `morceaux(c)`, un trou par terme, dans l'ordre (un terme nul n'a pas de trou : « 5x + 0 » n'en a qu'un) ;
- **les pièges** d'un trou, jusqu'à quatre choix : d'abord **les erreurs connues du gabarit** (son champ `erreurs`), chacune découpée par le même crochet, son terme de même lettre s'il diffère du bon, avec son code et **son message** ; puis le bon terme au signe inversé (« Attention au signe… ») ; puis un de plus, un de moins, deux de plus (« refais le calcul de ce morceau »). Jamais « 0x », jamais deux fois le même.

Exemple vérifié : pour 3(x − 5), le trou « −15 » a pour pièges −5 (OUBLI, « Tu n'as multiplié que x par 3… »), +15 (SIGNE) et −2 (ADDITION).

C'est additif : aucun attendu, aucune erreur, aucun identifiant n'a changé (un essai vérifie sur 600 tirages que les morceaux redonnent l'attendu).

### Les gabarits qui nourrissent l'arcade aujourd'hui

Deux, ceux du calcul littéral de 4e : **`lit-developper`** (k(x + a)) et **`lit-reduire`** (px + q + rx + s). Aucun autre n'a le crochet, et un essai le vérifie.

Pour qui : un gabarit se joue dans la classe de son programme **et dans les suivantes** (`gabaritsDeLArcade`). Saul (4e) et Côme (2nde) ont donc les deux. Lélio (CE2) n'en a pas encore : la salle le lui dit, et « Aujourd'hui » ne montre pas sa ligne. Une classe inconnue a tout (on ne devine pas).

### Où la salle s'accroche, et l'invitation

- **Dans le monde** : une pastille « Salle d'arcade » (une étoile). De près, elle flotte juste au-dessus de la fiche de l'étape (`Carte.svelte`) ; à la première capture, posée en bas à droite de l'écran, elle cachait « Jouer ». De loin (l'océan), elle est en bas à droite, avec une marge en bas pour que rien ne reste dessous au bout du défilement. En paysage, elle va au bas de la fiche.
- **Dans « Aujourd'hui »** : une ligne discrète sous les trois lieux, « Envie d'une pause ? La salle d'arcade ». Ce n'est pas un quatrième lieu ni une étape de la journée.
- **À l'adresse `#arcade`** ; `#arcade-<graine>` rejoue un tirage (pour les bancs). La salle compte comme un outil : le pion de la carte ne bouge pas. Pas de calculatrice dans la salle : on y attrape des morceaux, rien à calculer à la machine.
- **L'invitation dans « Ma séance »** : la séance lit la série de la progression avant et après chaque réponse rangée (la réponse entre tout de suite dans la vue de la séance, même hors ligne). Quand une bonne réponse la porte à 15, 30, 45…, une invitation s'affiche sous la correction : « 15 bonnes réponses d'affilée ! Une partie bonus d'astéroïdes ? » avec **« Jouer »** et **« Plus tard »**. « Jouer » ouvre la salle par-dessus la séance, qui reste où elle était (cachée, pas défaite), et la partie commence tout de suite ; « Revenir à ma séance » la retrouve sur sa correction. « Plus tard » ferme l'invitation ; la suivante viendra à 30. Elle ne s'affiche pas au milieu d'une découverte (elle n'existe que dans la séance), ni pour une classe dont la salle n'a pas de partie.

### La preuve que rien ne touche les fenêtres de maîtrise

- **Par construction** : les règles ne reçoivent jamais la progression. La salle n'écrit qu'**un fait du journal du jeu**, `partie-arcade`, avec `sur` = « score:calculs » (« 40:1 »). Le record se relit dans ces faits, ceux du joueur, toutes les parties comptées (un « Tout effacer » remet la carte à zéro, pas le record). Le serveur garde ce fait comme les autres (`commun/journal.js` accepte toute sorte bien écrite).
- **En Node** (`arcade.test.js`) : une partie entière se joue à côté d'une progression gelée (`Object.freeze`), qui ressort identique ; et aucun fichier de la salle n'importe l'engin commun, la séance chez l'hôte ou le rangement, ni ne nomme `competences` ou `tentatives`.
- **Sur le vrai serveur** (`salle_d_arcade.py`) : le fichier de progression de leo est **le même, octet pour octet**, avant et après deux parties ; celui de zoe ne bouge pas pendant la partie qu'elle joue depuis l'invitation.

## La vérification

- `npm test` à la racine, vert : `commun` 58, appli 835, jeu 4 627 (dont les 22 essais de l'arcade).
- Banc neuf `jeu-physique/essais/salle_d_arcade.py`, **36/36**, sur le vrai serveur de l'appli (données jetables, comptes d'essai), le jeu compilé, Chrome à 390 × 844 : la pastille sur la carte et sur l'océan, la ligne d'« Aujourd'hui » ; une partie regardée (un calcul littéral, la réponse à trous « A = □ □ », les morceaux qui descendent, une vague du premier trou faite seulement de termes en x, un piège qui coûte une vie et nomme l'erreur, le bon morceau qui remplit le premier trou, trois pièges qui finissent la partie, le fait `partie-arcade` noté puis arrivé au serveur, le record relu) ; le vaisseau qui arrive après deux calculs, glissé sous le bon morceau au clavier, qui le prend d'un tir ; les deux progressions intactes ; l'invitation de zoe à sa 15e bonne réponse, « Jouer », la partie par-dessus la séance, le retour sur la correction, « Suivant » ; « Plus tard » chez lou, pas de nouvelle invitation à la 16e ; noe (CE2) sans ligne ni partie.
- Captures : `jeu-physique/essais/captures/salle-d-arcade-1-monde.png` à `-9-plus-tard.png`.

## Les écarts au brief

- `morceaux(c, reponse)` plutôt que `morceaux(c)` : le second argument, facultatif, découpe les erreurs (voir plus haut).
- Le vaisseau est porté, bien que le brief ne le cite pas.
- Le record vit dans le journal du jeu, pas dans `progression.bonus` comme dans l'appli : la progression n'est pas touchée du tout, et le journal suit l'enfant d'un appareil à l'autre.

## Questions à Jérôme (et à claude.ai)

1. **Un attendu de physique (un seul nombre et son unité) pourra-t-il nourrir l'arcade ?** Mon avis : **pas en « valeur » + « unité »**. L'unité est donnée par l'énoncé (elle n'est jamais tapée, V2-E·a), donc un trou « unité » serait un trou qu'on reconnaît sans rien construire, et les erreurs connues de la physique sont presque toutes des erreurs d'unité qui changent **le nombre** (19 600 au lieu de 19,6), pas l'unité écrite. **Les chiffres à poser** (1, 9, virgule, 6) construiraient bien quelque chose, mais un piège n'y nommerait plus une erreur : « 9 » au lieu de « 1 » ne dit rien. Ce qui marcherait : découper **la démarche** plutôt que le résultat, pour les gabarits qui en ont une (la chasse à l'erreur a déjà leurs arbres de calcul, `demarches.js`) : « P = m × g », puis « m = 0,25 kg », puis « P = 2,45 N », où le piège « m = 250 kg » nomme bien l'erreur des grammes. C'est une autre forme de morceau, à concevoir. D'ici là, je laisserais l'arcade aux réponses **à plusieurs termes**.
2. **Côme n'a que du calcul de 4e dans la salle.** Les vecteurs (un couple (x ; y)) pourraient la nourrir en deux morceaux, « x = 3 » puis « y = −2 », les pièges tirés de leurs erreurs (x et y échangés, le signe…). Faut-il le faire, ou garder la salle à l'algèbre ?
3. **Le record de l'ancienne appli** (`progression.bonus.record` de Saul, s'il a joué) n'est pas repris : la salle part de zéro. Faut-il le relire une fois, comme premier record ?
4. **La page du parent** ne montre pas encore les parties de l'arcade (le fait `partie-arcade` y arrive). Faut-il une ligne au tableau de bord (« 3 parties d'arcade cette semaine »), ou laisser l'arcade hors de la vue du parent, puisque c'est un jeu ?
5. **Un message d'erreur de `lit-reduire` écrit « 1x »** (« Le signe devant 1x va avec lui : 2x − 1x = 1x » quand le terme est −x) : vu à la capture `salle-d-arcade-4-piege-nomme.png`, mais il vient du gabarit, pas de l'arcade, et la même phrase sort dans « Ma séance ». Je n'y ai pas touché (la tranche ne modifie aucune erreur) ; à corriger dans une petite tranche ?
6. **La calculatrice** est cachée dans la salle ouverte depuis le monde, mais sa pastille reste en bas à gauche quand la salle est ouverte depuis l'invitation (l'écran est encore celui de la séance). Elle ne gêne pas le ciel (capture 8) ; la cacher là aussi ?
7. **La place de la pastille** dans le monde (au-dessus de la fiche, une étoile jaune sur un fond de nuit) et le mot d'« Aujourd'hui » (« Envie d'une pause ? La salle d'arcade ») : à regarder sur le téléphone des garçons.

## Les fichiers

- neufs : `jeu-physique/src/arcade/arcade.js`, `arcade.test.js`, `Asteroides.svelte`, `SalleDArcade.svelte` ; `jeu-physique/essais/salle_d_arcade.py` ;
- touchés : `olympiade/gabarits.js` (le crochet décrit), `olympiade/quatrieme.js` (`termesDUnAffine`, le crochet de `lit-developper` et `lit-reduire`), `lib/journal.js` et `lib/journal.svelte.js` (le fait `partie-arcade`, `journal.joueur`), `App.svelte` (`#arcade`, la calculatrice), `monde/LeMonde.svelte` et `carte/Carte.svelte` (la pastille), `accueil/Aujourd-hui.svelte` (la ligne), `seance/Seance.svelte` (l'invitation) ;
- `olympiade/client/` n'est pas touchée (son retrait, c'est E·c).
