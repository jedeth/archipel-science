# La séance commune aux trois garçons

*20 décembre 2026. Branche `seance-commune`, partie de `main` à `73df1e7` (la pré-version V2, en ligne
depuis 13 h). Sans brief de claude.ai : demande directe de Jérôme, conçue et construite **sur le
serveur** (sa décision). Pas en ligne.*

## La demande

Le 20/12, après la remise à zéro de Côme, Saul et Lélio (faite par Claude Code à sa demande), Jérôme :

> « l'interface pour les 3 enfants je préfère que ça soit la même, plus facile à gérer pour moi ; donc
> ils doivent avoir accès à une séance prédéfinie ou préparée par la plateforme. S'il n'y a rien de
> prévu, un accès à tout l'archipel, enfin à tout l'océan, en liberté, pour pouvoir découvrir par
> eux-mêmes. Et la séance doit tenir compte du niveau. »

## Ce qui n'allait pas (constaté dans `main` à `73df1e7`)

- **L'écran « Aujourd'hui » changeait selon la classe.** En 2nde, « Lancer ma séance » (dix exercices de
  vecteurs) ; avant la 2nde, « Choisir une série », qui mène aux chapitres, où il n'y a d'exercices
  qu'en seconde : rien pour Saul ni pour Lélio.
- **La découverte d'un enfant du primaire n'était pas à son niveau.** Sans parcours, il suit la suite
  de la carte, qui ne regarde pas le cycle. Un compte de CM2 recevait, dans l'ordre : « Le lustre de
  Pise » (2de), « L'ombre de la pyramide » (C4), « Deux horloges qui s'accordent » (supérieur), « La
  file de ressorts » (2de), « Le son a besoin d'air » (Tle).
- **L'appli ne connaît pas le CE2** : ses classes commencent au CM1 (`olympiade/client/js/classes.js`).
  Lélio, en CE2, était posé en CM2.

## Ce que Jérôme a décidé (20/12)

1. **La plateforme seule** prépare la séance (pas de séance composée par le parent).
2. **L'écran : trois étapes numérotées, la suivante en avant.** Découvrir, s'entraîner, revoir. Seule la
   prochaine étape porte le grand bouton ; les autres s'ouvrent quand même. Une étape faite le dit. Quand
   tout est fait, ou qu'il n'y a rien de prévu : « L'océan est à toi », tout l'océan en liberté.
3. **Lélio en CE2** : CP, CE1 et CE2 entrent dans l'appli et dans le jeu ; Lélio passe en CE2 à la mise
   en ligne.
4. **Créer du contenu d'entraînement** (et pas seulement reprendre l'algèbre de l'appli) :
   - Saul (4e) : **les puissances ; les équations et le calcul littéral ; Pythagore et les proportions** ;
   - Lélio (primaire) : **les tables et le calcul mental ; les opérations ; la numération ; les petits
     problèmes**.

Proposé par Claude Code et non contesté : la découverte suit le parcours de la classe, et le primaire
celui de 6e, sans les étapes au-dessus du cycle 3 ; les exercices nouveaux marchent comme les vecteurs
(la réponse tapée au clavier de l'écran, Giac qui juge exactement, l'erreur nommée) ; trois morceaux.

## La conception

### Un programme d'exercices par classe (`jeu-physique/src/seance/programmes.js`)

« Ma séance » ne connaissait que les neuf gabarits de vecteurs. Elle reçoit maintenant un **programme** :
une clé, un nom, les classes qu'il sert et ses gabarits, dans l'ordre. Le moteur ne change pas (l'engin
de `commun/adaptatif.js` : la compétence fragile pèse lourd, le rappel espacé, la façon de répondre
choisie d'après la réussite).

| Programme | Classes | Gabarits |
|---|---|---|
| `vecteurs` | 2nde, 1re, Tle, et une classe inconnue (comme avant : on ne devine pas) | les neuf de la séance |
| `quatrieme` (morceau 2) | 4e, 3e | puissances ; équations et calcul littéral ; Pythagore et proportions |
| `ce2` (morceau 3) | CE2 | tables et calcul mental ; opérations ; numération ; petits problèmes |

Une classe connue sans programme (CP, CE1, CM1, CM2, 6e, 5e) n'a pas d'étape « s'entraîner » : la séance
se fait sans elle. Les compétences gardent le nom de leur gabarit, pour toujours, et vivent dans la même
progression que celles de l'appli (la page du parent les lit).

### La découverte à la hauteur de l'enfant

- 6e à 2nde : le parcours de sa classe, maths et physique-chimie un jour sur deux (inchangé).
- **CP à CM2 : les deux parcours de 6e, sans les étapes dont une notion dépasse le cycle 3.**
- 1re, Tle : la suite de la carte (inchangé ; leurs étapes sont cachées aux enfants).

### L'écran « Ta séance » (`jeu-physique/src/accueil/Aujourd-hui.svelte`)

- En haut, la date et « Ta séance ».
- Trois étapes numérotées, dans cet ordre :
  1. **Découvrir** : l'étape du jour. Faite quand elle est traversée ; elle reste celle du jour jusqu'au
     lendemain (retenue dans le carnet du navigateur, avec la discipline).
  2. **S'entraîner** : « Ma séance », dix exercices de son programme. Faite quand une séance est allée
     jusqu'au bilan aujourd'hui (fait neuf du journal : `seance-finie`, `sur` = « programme:justes/total »).
  3. **Revoir** : les cartes dues, trois au plus. Faite quand une carte a été revue aujourd'hui et qu'il
     n'en reste plus de due.
- Une étape sans rien à proposer (pas de programme, pas de carte due, parcours fini) le dit en une ligne
  et ne compte pas.
- La première étape à faire porte le bouton plein ; les autres, un bouton discret.
- **Quand il ne reste rien à faire : « L'océan est à toi »**, et « Explorer l'océan » ouvre l'océan, où
  tout est ouvert. En bas, toujours : Aujourd'hui, Le monde, Mon album.
- Ni score, ni verrou, ni chrono : « fait » n'est pas une note, et rien n'empêche d'ouvrir une étape.

### Les trois morceaux

1. **Les classes, le programme, l'écran, la découverte à niveau** (ce document, d'abord).
2. **Les exercices de 4e** : puissances, équations et calcul littéral, Pythagore et proportions.
3. **Les exercices du CE2** : tables et calcul mental, opérations, numération, petits problèmes.

Chaque morceau : TDD, essais dans le navigateur, puis une ligne ici. Une PR à la fin, rien en ligne sans
la demande de Jérôme ; Lélio passe en CE2 à la mise en ligne.

## Où on en est

- **Morceau 1, fait** (`51e2f65`). En plus du prévu : après « Repartir de zéro » dans la journée, une
  révision faite le matin comptait encore pour « faite » ; la journée ne lit plus que les faits d'après
  le dernier effacement. « L'océan est à toi » est monté sous le titre : sur un téléphone, il faut le
  voir sans faire défiler. Essais : jeu 4318, appli 17/17 sur les comptes ; navigateur : pré-version
  62/62, installer 22/22, hors ligne 57/57, révision 23/23, album.
- **Morceau 2, les exercices de 4e** (`jeu-physique/src/olympiade/quatrieme.js`) : quatorze gabarits,
  tous tapés, aucun QCM.
  - Puissances : la valeur d'une puissance ; 10 d'exposant négatif ; produit et quotient de puissances
    de 10 ; l'écriture scientifique.
  - Calcul littéral et équations : la valeur d'une expression pour un x négatif ; réduire ;
    développer k(x + a) ; ax + b = c ; ax + b = cx + d.
  - Pythagore et proportions : l'hypoténuse ; un côté de l'angle droit, en valeur exacte (√ au
    clavier) ; la quatrième proportionnelle ; appliquer un pourcentage.

  Chaque gabarit a ses erreurs nommées, celles d'un élève de 4e : exposants multipliés, exposant
  négatif lu comme un nombre négatif, carré d'un négatif pris négatif, terme changé de membre sans
  changer de signe, racine oubliée, division par 100 oubliée… Onze gabarits ont aussi leurs démarches
  pour la chasse à l'erreur. Les trois autres (écriture scientifique, réduire, développer) se
  répondent aux cases seulement.

  Pour réduire et développer, la réponse s'écrit « ☐ x + ☐ » (un couple écrit `affine`). Les
  décimaux s'affichent à la française (« 0,001 »), et Giac accepte aussi « 0,001 » tapé.

  La page du parent montre « Ma séance » par programme : un titre par programme commencé.

  Le § 7 de `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` disait : pour Saul, les niveaux 1 à 3 du brief
  existent déjà. C'est vrai, mais dans l'ancienne page « Exercices », sans Giac. Jérôme a choisi
  de créer le contenu dans la séance du jeu, et les thèmes qui vont avec. Les deux coexistent.
- **Morceau 3, les exercices du CE2** (`jeu-physique/src/olympiade/ce2.js`) : douze gabarits, trois
  par thème.
  - Tables et calcul mental : les tables ; le double ; la moitié ; aller jusqu'à 100.
  - Opérations : additionner et soustraire avec une retenue ; multiplier par un chiffre.
  - Numération : écrire un nombre donné en centaines, dizaines et unités, dans le désordre ; le
    nombre de dizaines (ou de centaines).
  - Petits problèmes : des groupes égaux ; un partage ; « combien de plus ? ».

  Les erreurs nommées sont celles d'un CE2 : la retenue oubliée, le petit chiffre ôté du grand, la
  dizaine pas rendue, le chiffre des dizaines au lieu du nombre de dizaines, « de plus » lu comme
  une addition… On répond aux cases seulement, sans chasse ni tuiles, qui montrent des calculs en
  ligne. Le pavé est fait de chiffres seuls (`PAVE_CHIFFRES`), et les prénoms des problèmes sont
  inventés.
- **Défauts trouvés en route et corrigés :**
  - **Un calcul passait pour un résultat.** Giac calcule ce qu'on tape : « 6 × 7 » était juste à
    « Combien font 6 × 7 ? », et « 2^5 » à « Calcule 2⁵ ». Désormais, une réponse marquée
    `resultat(…)` n'accepte qu'un nombre écrit (entier, décimal ou fraction). Sinon : « Écris
    seulement le résultat : un nombre, sans opération. » La réponse ne compte pas, on reprend.
    C'est le cas de tout le CE2 et de toute la 4e, sauf Pythagore (une racine). Les vecteurs sont
    inchangés.
  - **La chasse à l'erreur pouvait casser.** Sa « recopie » décale un nombre de l'énoncé : dans
    ax + b = cx + d, a − c devenait nul, et la démarche divisait par zéro. Une telle recopie est
    maintenant écartée.
  - **« La réponse : 300,00 »** (vu sur la capture du banc) : le décimal est simplifié avant d'être
    écrit, on lit 300.

  Essais :
  - les gabarits, 300 tirages chacun, réponses recalculées ;
  - le vrai Giac juge les 35 gabarits des trois programmes, 30 tirages chacun : juste, décimal à la
    française, chaque erreur reconnue ;
  - jeu 4435, appli 836 ;
  - navigateur : leo (4e) et noe (CE2) lancent leur séance, avec le bon pavé, et leur réponse est
    rangée sous un exercice de leur programme.

## Ce qui reste à décider (Jérôme)

- ~~Essayer la branche, fusionner la PR #95 et mettre en ligne~~ : **fait le 20/12**. Jérôme a
  fusionné la PR ; Claude Code a mis en ligne à sa demande vers 15 h 15 (copie des données dans
  `/root/algebre-data-avant-seance-commune-2026-12-20-1513`, image d'avant
  `algebre-algebre:avant-seance-commune`) et passé Lélio en CE2.
- Le CE1, le CM1 et le CM2 n'ont pas encore d'exercices. Le 20/12, Jérôme a donné ceux du CE2 au
  CM1 et au CM2 (`2026-12-20-ce2-au-cm.md`) ; restent le CP, le CE1, la 6e et la 5e.
- Les thèmes non choisis pour Saul (les relatifs, les fractions) : plus tard ?
