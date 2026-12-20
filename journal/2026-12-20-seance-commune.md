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
