# Tranche 11 — le détour par l'atelier et le retour — registre d'exécution

> Exécutée le 09/11/2026 sur la branche `tranche-11-routage`, d'après
> `2026-11-09-tranche-11-routage.md`. Conception :
> `../specs/2026-11-09-tranche-11-routage-design.md`.

## Ce qui a été fait

| Tâche | Commit | Tests |
|---|---|---|
| 1. `routage.js`, déroulé, `choisirItemGeste` | `4c16b34` | `routage.test.js` (14) |
| 2. Détours dans `enregistrerExercice` | `4c16b34` | dans `routage.test.js` |
| 3. `resumePhysique` | `44f6a30` | `suivi.test.js` (+1) |
| 4. L'écran | `d0d5f37` | captures lues |
| 5. Documentation et relecture | ce commit et les suivants | — |

`npm test` : 468 → **483** tests. Aucune assertion existante modifiée : `avancer`
garde le comportement de la tranche 10 par défaut (geste réputé maîtrisé).

## Les écarts avec le plan

- **Tâches 1 et 2 dans un commit** : le déroulé et la machine à états se testent ensemble.
- **Au retour, le compteur d'essais repart à zéro** : c'est la marque `detourFait`
  qui interdit un second détour ; sans cela, une valeur trop arrondie au retour
  perdait son second essai (test ajouté).
- **« Tu en étais à : … »** retiré de la phrase de reprise : la question de l'étape
  s'affiche juste en dessous (vu aux captures).
- **Un ARRONDI raté deux fois au retour** laisse le résultat du détour à `null` :
  ni réussi ni échoué (le geste était su, l'arrondi non).

## Vérification visuelle

Serveur de test (`/tmp/algebre-captures3`, comptes `cobaye…` et `papa`). Pour
répondre juste aux items de l'atelier, le script fait exposer l'état de la page
par une interception Playwright (`window.__etat`), dans le navigateur de test
seulement ; le code servi en production ne change pas. Scénario : un premier
échec (proposition, sans correction), « Je retente », second échec (détour
imposé), un item, **fermeture de la page**, réouverture (bandeau « Reprendre »
sur Jouer, carte « Reprendre le détour » dans Physique), critère atteint,
retour à la même étape avec la même situation, réussite ; un second détour
raté huit fois (« quand même », « Continuer à m'entraîner »), en sombre aussi ;
bilan ; page parent. Aucune erreur de console, aucun défilement horizontal.
Progression écrite contrôlée : `routage_en_cours` remis à `null`, détours
comptés par exercice (dont un partiel) et par geste.

Retouches vues aux captures : guillemets insécables autour des titres, « On
reprend : un galet… » sans majuscule, « Continuer à m'entraîner » au lieu de
« Suivant » après un détour partiel.

## La relecture

Relecteur neuf (modèle le plus capable), sur `git diff main...` hors docs, avec
deux sondes Node sur la vraie machine à états. Trois « Important », chacun
reproduit par un test (ou, pour l'écran, par une capture) avant correction :

1. **« pret » ne revenait jamais en arrière** : après une reprise, le bouton de
   retour manquait, et un échec affichait « Tu tiens le geste ». Le statut se
   recalcule à chaque item ; un détour repris déjà « pret » ou « partiel » montre
   tout de suite le bouton de retour ; un échec le retire. Vu aux captures.
2. **Jouer n'avait plus de sortie pendant un détour** : bouton « Quitter le
   détour » dans son bandeau ; le bandeau « Reprendre » prend le relais. Vu aux captures.
3. **Les détours n'étaient comptés qu'à la fin de l'exercice** : une fermeture
   après le retour les effaçait de la page parent. Ils sont inscrits au retour
   (`inscrireDetour`), leur résultat dès l'étape jugée (`inscrireResultatDetour`) ;
   `enregistrerExercice` ne les recompte plus.

Mineurs corrigés : l'arrondi a son propre compteur (« je retente » ne mange plus
son second essai, et un arrondi avant un échec laisse le choix du détour) ; un
détour qui atteint le critère après « continuer » n'est plus compté partiel ;
« 1 exercice faits » ; le focus après une évolution du dragon en détour.

`npm test` : **487** tests après la relecture.

## Points mineurs consignés, non corrigés

- Le second échec n'emmène pas de lui-même : il faut toucher « On y va ». Le
  détour reste imposé (aucun autre bouton), mais l'élève voit d'abord son erreur.
- **Conflit de sauvegarde au départ ou au retour d'un détour** : la version du
  serveur, sans `routage_en_cours`, peut remplacer la locale ; le détour reste
  ouvert à l'écran sans retour possible jusqu'au rechargement. Même famille que
  le conflit consigné en tranche 10 (deux appareils en même temps, ou une
  réinitialisation par le parent pendant que Côme joue).

- La ligne physique de la page parent est dense ; la page parent complète est l'étape 6.
- Le bilan de la session nomme le geste qui a coûté le plus d'échecs, pas « le
  plus de détours » (brief §9) : les deux coïncident presque toujours.
