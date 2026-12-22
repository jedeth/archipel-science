# L'entraînement de physique dans la séance (V2-E·a, la seconde)

*22 décembre 2026, branche `entrainement-physique`, depuis `main` à `fea8967`. Brief de claude.ai du 22/12 (`PROCHAINE-TRANCHE.md`). La réflexion d'ensemble, écrite par claude.ai le même jour et posée par Jérôme dans le clone : `V2E-OLYMPIADE-REFLEXION.md` (versée au dépôt avec cette branche). Rien en ligne.*

## Ce que demandait le brief

V2-E dissout l'ancienne appli `olympiade/client/`. On commence par son vrai manque côté jeu : **l'entraînement de physique**, pour la **seconde** (Côme). « Ma séance » ne savait entraîner que les maths ; les Problèmes et les Gestes de physique ne vivaient que dans l'ancienne appli. Il fallait cinq choses : des gabarits de physique de seconde au moule du jeu, accrochés aux notions du parcours, puis plusieurs programmes par classe, le pont découverte → entraînement, et les modes trous et tuiles. L'arcade, le dragon et l'ancienne appli ne bougent pas (E-b, E-c).

## 1. Onze gabarits de physique de seconde

Ils sont dans `jeu-physique/src/olympiade/physique-seconde.js`, au moule de `gabarits.js` : `tirer` → `construire` → `{ enonce, attendu, erreurs }`, avec `demarches` (la chasse à l'erreur), `libelles` (la page du parent) et un message de chasse pour chaque erreur. Ils sont rangés dans l'ordre des chapitres du parcours de physique-chimie de seconde :

| Gabarit | Ce qu'on calcule | Notion (étape du parcours) | Erreurs connues |
|---|---|---|---|
| `phy-fusion` | l'énergie pour fondre un glaçon, Q = m × L, en kJ | `energie-changement-d-etat` (chaud13) | grammes gardés ; L ÷ m ; m ÷ L |
| `phy-vitesse-moyenne` | la vitesse entre deux images d'une chronophotographie, en m/s | `vitesse-positions` (chute2, chute11) | centimètres gardés ; d × Δt ; Δt ÷ d |
| `phy-kmh-ms` | des km/h aux m/s, et retour | `vitesse-positions` | × 3,6 et ÷ 3,6 inversés ; 36 au lieu de 3,6 |
| `phy-poids` | le poids P = m × g, sur la Terre, la Lune ou Mars, en N | `poids-masse` (pousser3) | grammes gardés ; la masse prise pour le poids ; m ÷ g ; le g de la Terre ailleurs |
| `phy-chute-hauteur` | z = ½ g t², en m | `chute-carre-du-temps` (chute4) | le ½ oublié ; t au lieu de t² ; (g t)² ; (½ g)² |
| `phy-frequence` | f = 1/T (T en ms), ou T = 1/f (en ms) | `signal-periodique` (tambour2) | ms prises pour des s ; conversion à l'envers ; l'inverse oublié |
| `phy-echo` | la distance d'une falaise par l'écho, d = v t ÷ 2, en m | `echo-sonar` (tambour6) | l'aller-retour oublié ; v ÷ t ; × 2 au lieu de ÷ 2 |
| `phy-snell` | sin i₂ par n₁ sin i₁ = n₂ sin i₂ | `loi-de-snell-descartes` (rayon9) | × n₂ au lieu de ÷ n₂ ; l'indice oublié |
| `phy-noeuds` | I₂ = I − I₁, en mA | `loi-des-noeuds-mailles` (circuit12) | I + I₁ ; I₂ = I ; la moitié |
| `phy-mailles` | U₂ = U_G − U₁ en série, en V | `loi-des-noeuds-mailles` (circuit12) | U_G + U₁ ; U₂ = U_G ; la moitié |
| `phy-ohm` | U = R × I (I en mA), ou I = U ÷ R (en mA) | `loi-d-ohm` (circuit6) | mA gardés, ou A laissés ; quotient au lieu de produit, ou l'inverse ; division à l'envers |

**Les notions visées.** Chaque gabarit s'accroche à une notion touchée par une étape du parcours de seconde, et un essai le vérifie. Les notions de 2de sont la fusion, le signal périodique, Snell-Descartes et les lois des nœuds et des mailles. Les autres (la vitesse, le poids, la chute, l'écho, Ohm) sont des notions du collège que le parcours de seconde reprend.

**Une réponse de physique est un nombre avec son unité.** L'énoncé impose l'unité (« en m/s ») et la séance l'écrit autour de la case : « P = ☐ N ». Giac vérifie la valeur **exactement** dans cette unité, avec la règle des maths : 17,15 est juste pour 1,75 kg sur Terre, et une valeur approchée d'une fraction se réécrit en valeur exacte. L'élève **ne tape pas** l'unité. Le clavier refuse les lettres, et une unité mal convertie donne de toute façon un autre nombre. Ces erreurs d'unité (des grammes gardés, des millisecondes, 3,6 à l'envers) sont des **erreurs connues, nommées** comme les autres : ce sont les plus fréquentes en physique.

**D'où viennent les tables d'erreurs.** Elles viennent de l'ancienne appli quand elles collent, avec leurs codes :
- la chute libre (`GH_CHUTE_Z`) : DEMI_OUBLIE, CARRE_OUBLIE, CARRE_SUR_PRODUIT, CARRE_DU_DEMI, avec ses messages ;
- les unités (`GN_KMH_MS`, `GN_MS_KMH`, `MESSAGES_UNITES`) : KMH_MS_INVERSE, PUISSANCE_DIX, MS_S ;
- le produit et le quotient : QUOTIENT_INVERSE, PRODUIT_AU_LIEU_QUOTIENT, QUOTIENT_AU_LIEU_PRODUIT.

Les autres erreurs sont neuves (GRAMMES, ALLER_RETOUR, SOMME, MILLIAMPERES…). Un essai vérifie que les codes repris de la chute et des km/h sont bien ceux des gestes G_CARRE et G_UNITES du registre de l'appli (`olympiade/client/donnees/gestes.js`).

**Les identifiants de compétence de l'appli.** La règle du jeu veut qu'une compétence de la séance porte le nom de son gabarit (`phy-…`). Deux gabarits continuent directement un gabarit de l'ancienne appli : la hauteur de chute (geste **G_CARRE**) et les km/h (geste **G_UNITES**). Pour eux, la réponse est rangée **aussi** sous le code du geste de l'appli, en forme « habillée » (le champ `gestes` du gabarit, `ranger` dans `seance.js`). La progression de Côme se continue ainsi d'un côté à l'autre. Je n'ai pas repris les identifiants de gabarit de l'appli (`GH_CHUTE_Z`…) comme noms de compétence : ce ne sont pas des compétences chez elle, et la page du parent du jeu groupe par nom de gabarit.

**La brique décimale des démarches.** La chasse montre des calculs écrits avec les nombres de l'énoncé, comme 0,12 ÷ 0,04 ou ½ × 9,8 × 3². Les démarches ne savaient écrire que des entiers. J'ai ajouté `dec(n, p)` dans `demarches.js` : il s'écrit à la française (« 9,8 ») et sa valeur reste une fraction exacte. Tous les coefficients tirés sont des entiers (une durée de 0,04 s est tirée « 4 », en centièmes). La recopie de la chasse (un nombre décalé de 1) reste donc un nombre de même sorte.

## 2. Les modes : les cases et la chasse, pas de tuiles

C'est un **écart avec le brief**, qui demandait « trous et tuiles ». Une réponse de physique est **un seul nombre**, et les tuiles de la séance servent à poser un couple. Choisir un nombre parmi six tuiles serait un QCM, que la séance réserve à la chasse : c'est la même règle que pour la distance des vecteurs (`FACONS_RESTREINTES`, dans `modes.js`). Les onze gabarits se répondent donc aux **cases** quand la compétence est fragile, et par la **chasse à l'erreur** quand elle approche de la maîtrise. Chacun a ses démarches, et un essai vérifie sur deux cents exercices par gabarit que chaque calcul montré vaut ce qu'il prétend.

## 3. Plusieurs programmes par classe

`programmes.js` ajoute `PHYSIQUE_SECONDE = programme("physique-2nde", "la physique de 2nde", ["2nde"], [11 gabarits])`. Une classe peut maintenant être servie par plusieurs programmes, dans l'ordre de `PROGRAMMES` : la 2nde a les vecteurs, puis la physique. Les fonctions neuves sont :
- `programmesDeLaClasse` ;
- `programmeParCle` ;
- `melangeDesProgrammes` : plusieurs programmes en une seule séance ;
- `programmesDuFait` : relit le journal.

`programmeDeLaClasse` rend le premier programme, pour ce qui n'en veut qu'un.

**« Ta séance » choisit le programme du jour** (`programmeDuJour`, dans `aujourdhui.js`) :
- Elle retient d'abord les programmes qui ont une compétence **fragile** : moins de 80 % sur les dix dernières réponses (la maîtrise de l'engin), une compétence jamais pratiquée comptant pour zéro.
- Parmi ceux-là, elle prend celui qu'on a travaillé **le moins récemment**, d'après les séances finies du journal. À égalité, c'est le premier de la classe.
- Si rien n'est fragile, elle prend aussi le moins récent : c'est le rappel.
- Une séance finie aujourd'hui fixe le programme du jour, qui passe à « fait ».

Une notion de physique fragile fait donc venir une séance de physique, et quand les deux programmes ont à travailler, les jours alternent : les maths et la physique se mêlent sur plusieurs jours. Le bouton « Lancer ma séance » ouvre la séance **dans ce programme** (`#seance-physique-2nde`). Ouverte depuis les portes, sans programme désigné, la séance **mêle** ceux de la classe : pour Côme, c'est un changement, elle ne donnait que des vecteurs. Au bilan, le journal note une clé jointe, « vecteurs+physique-2nde:8/10 », et cette séance compte pour ses deux programmes.

**Un défaut d'avant, corrigé en route** : « Ta séance » ne voyait pas les réponses de la séance. `lib/hote.js` ne lit que les noms de compétence en capitales (ceux de l'appli). Les comptes de `vec-somme`, et maintenant de `phy-poids`, étaient écartés, et « elle insiste sur… » nommait toujours la **première** compétence du programme, quelle que soit la réussite. Sans correction, une notion de physique fragile n'aurait jamais pu faire venir la physique. `hote.js` lit maintenant aussi les comptes des compétences de la séance, par leur **liste exacte** (`TOUTES_LES_COMPETENCES`) et jamais par un motif. Les `validees`, elles, ne lisent toujours que les gestes de l'appli.

## 4. Le pont découverte → entraînement

J'ai vérifié : pour les maths, ce n'était **pas branché**. La séance tirait dans tout le programme, quelles que soient les étapes traversées. Seule la carte d'une étape traversée entrait dans la boîte à réviser (`cartesGagnees`), et c'est toujours le cas.

Je l'ai branché pour la physique : un programme peut être `selonLesDecouvertes`, ce qui est le cas de la physique de 2nde seulement. Un de ses gabarits ne se propose que si sa notion est **acquise**, au sens que la découverte emploie déjà pour ses prérequis (`notionAcquise`, maintenant exportée) :
- une étape traversée touche la notion ;
- ou la notion est d'un cycle antérieur à la classe (le collège, pour un élève de 2nde) ;
- ou aucune étape jouable ne l'enseigne.

Sans rien avoir traversé, Côme a donc six gabarits de physique, ceux du collège. Quand il franchit tambour2 (le signal périodique), « Période et fréquence » entre dans la séance suivante (`gabaritsEntrainables`, `entrainablesDe`). Si aucun gabarit n'est acquis, le programme entier est proposé : une séance n'est jamais vide. La compétence sur laquelle « Ta séance » insiste est toujours une compétence qu'il peut travailler.

Les vecteurs, la 4e et le CE2 ne sont **pas** filtrés, pour ne rien changer à ce que les garçons jouent déjà (c'est une question plus bas).

## 5. Deux autres défauts trouvés au banc

- **Le message d'une erreur montrait son LaTeX brut** (« $1750$ g $= 1{,}75$ kg »). Le défaut datait d'avant cette tranche : les messages du calcul de 4e ont des formules entre « $ », et la séance de Saul les montrait déjà ainsi. Le message dessine maintenant ses formules comme l'énoncé (`Seance.svelte`).
- **L'adresse `#seance-…`** est découpée sur « - » par App, ce qui coupait la clé « physique-2nde » en deux. Pour la séance seulement, ce qui suit « seance » est recollé.

## 6. Le reste

- **La case de la séance** (`clavier/SaisieMath.svelte`) a deux props neuves, `grandeur` (« P = », écrit en LaTeX) et `unite` (« N »). Le nom de la case devient « La réponse, en N ».
- **La correction** écrit l'unité : « Non. La réponse : 17,15 N » (`latexDe`, `mesure` dans `gabarits.js`).
- **Les titres du jeu** ont été régénérés par leur outil (`npm run titres`) : la page du parent montre une section « La physique de 2nde » avec ses compétences, ses états et ses erreurs nommées.
- **Rien n'est touché dans `olympiade/client/`** : ni l'arcade, ni le dragon, ni l'ancienne appli.

## Vérification

- `npm test` à la racine passe : `commun` 58, appli 842 dont 835 réussis et 7 sautés sous Windows, jeu 4 562.
- Le **vrai Giac** juge trente exercices de chacun des onze gabarits : chaque réponse juste est juste, y compris tapée à la française avec sa virgule, et chaque erreur connue est reconnue par son code (`programmes-giac.test.js`).
- `physique-seconde.test.js` vérifie, sur deux cents exercices par gabarit, les notions du parcours, les unités, les démarches et les erreurs distinctes.
- Il y a aussi des essais du programme du jour (dont six jours qui alternent), du pont, du rangement sous G_CARRE et G_UNITES, et de la lecture des comptes de la séance.
- **Le banc `essais/entrainement_physique.py` passe 19/19.** Il tourne sur le vrai serveur, avec des données jetables, à 390 px :
  - zoe (2nde) a des vecteurs sûrs et le poids fragile : « Ta séance » propose la physique de 2nde et insiste sur le poids et la masse ;
  - les dix exercices de sa séance sont de physique, avec l'unité après la case ; aucune notion de 2de n'est encore proposée ;
  - la masse gardée en grammes est nommée (« Tu as gardé les grammes… ») ;
  - chaque bonne réponse tapée à la virgule est jugée juste ;
  - la séance finie, « S'entraîner » est fait ; la progression du serveur a ses dix réponses de physique, plus G_CARRE et G_UNITES ;
  - après tambour2, la séance suivante propose « Période et fréquence » ;
  - la page du parent montre « La physique de 2nde » ;
  - lou, sur trois jours, a enchaîné vecteurs, physique, vecteurs.
- Les captures sont dans `jeu-physique/essais/captures/entrainement-physique-*.png`.
- Les anciens bancs passent toujours : `pre-version.py` 72/72, `calculatrice_partout.py` 31/31, `lecture_a_voix_haute.py` 27/27, `jouer_hors_ligne.py` 57/57.
- Le testeur-élève n'a pas tourné : il joue en ligne, et rien de cette tranche n'y est.

## Questions pour Jérôme (et claude.ai)

1. **Les notions qui se prêtent mal à une réponse exacte.**
   - **Snell-Descartes** : l'angle réfracté ne tombe jamais juste (il faut un arcsinus). L'exercice s'arrête à son **sinus**, que Giac vérifie exactement (1/3, 3/4), et la correction ajoute que l'angle se trouve ensuite à la calculatrice. Est-ce assez, ou veux-tu aussi l'angle, en valeur approchée au degré ? Il faudrait alors une tolérance, une autre règle que celle de toute la séance.
   - **La gravitation universelle** (ciel6, F = G m m' / d²) n'a pas de gabarit : la réponse s'écrit en écriture scientifique (6,67 × 10⁻¹¹), que la case ne sait pas encore lire comme une réponse. Faut-il l'ajouter, et sous quelle forme (la mantisse et l'exposant dans deux cases, comme l'écriture scientifique de 4e) ?
   - **Les décibels** ont été écartés pour l'instant : + 3 dB pour une puissance doublée est une valeur approchée.
2. **Les tuiles** : je ne les ai pas données à la physique (une réponse d'un seul nombre, voir § 2). Le brief les citait : as-tu une forme en tête, par exemple poser l'unité avec des tuiles ?
3. **Le pont pour les maths** : faut-il filtrer aussi les vecteurs (et la 4e, le CE2) par les étapes découvertes ? Je ne l'ai pas fait : ce que les garçons jouent depuis le 10/12 aurait changé du jour au lendemain.
4. **Les portes** : « Ma séance » ouverte depuis les portes mêle maintenant les vecteurs et la physique pour la 2nde. Préfères-tu qu'elle suive le programme du jour, comme « Ta séance » ?
5. **La 1re et la Tle** n'ont toujours que les vecteurs. La physique de première viendra avec V2-I : faut-il un programme « physique-1re » dès que ses étapes sont jouables ?
6. **Le seuil de fragilité**, 80 % (la maîtrise de l'engin), décide quel programme vient. Te convient-il ?
