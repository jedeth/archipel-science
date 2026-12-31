# La visite guidée — 30 décembre 2026

Conception : `olympiade/docs/superpowers/specs/2026-12-27-visite-guidee-design.md`.
Plan : `olympiade/docs/superpowers/plans/2026-12-30-visite-guidee-plan.md`.
Branche `visite-guidee`. **En ligne le 30/12 au soir (`0768197`)**, à la demande de Jérôme, qui a préféré l'essayer sur le vrai site plutôt que par une préprod ou un tunnel. La production tourne donc sur le commit de la branche, pas sur `main` ; le retour arrière est dans `olympiade/REPRISE.md`.

## Ce que c'est

Deux choses, qui partagent tout leur mécanisme :

1. **Un avis sur la page du parent** — ce qui a changé dans le jeu depuis la dernière fois que
   Jérôme a dit « vu » : des nombres par sorte, quelques noms, et les fonctionnalités neuves.
2. **Une visite guidée dans le jeu** — un bandeau en bas qui conduit le vrai écran, arrêt par
   arrêt. Le tour du propriétaire pour montrer Archipel à quelqu'un ; la visite des nouveautés,
   fabriquée, pour voir ce qui vient d'arriver.

Ce qui la distingue du conférencier, et qui explique la moitié du code : **le conférencier se pose
par-dessus le jeu et montre des copies ; la visite CONDUIT le jeu et montre le vrai écran.** C'est
la demande de Jérôme : « voir les différences en live dans le site ».

## Ce qui manquait au jeu, et qu'on a dû construire d'abord

**Le jeu ne lisait son adresse qu'une fois**, au chargement : rien n'écoutait `hashchange`. Et une
adresse inconnue retombait **en silence** sur l'océan entier — un arrêt mort serait passé pour un
arrêt qui marche, ce qui est pire qu'une PR, puisqu'on croirait avoir regardé.

`jeu-physique/src/visite/adresses.js` reconnaît **dix** formes de navigation, et refuse tout le
reste. Le démarrage et la conduite passent par **la même fonction** : si chacun calculait son état
de son côté, ce que la visite montre ne serait plus ce que Jérôme montre.

Deux adresses sont dehors **par décision**, pas par oubli : `#chercher` n'ouvre son panneau que par
une constante lue au démarrage — un arrêt qui le viserait changerait l'adresse sans rien montrer,
l'anti-but atteint par la porte de derrière ; `#liste` est une adresse de mise au point.

## Les décisions qui se lisent dans le code

- **La porte « une visite au choix » s'ouvre sur la FAMILLE, pas sur le rôle.** Le compte `test`
  est un élève, du même rôle que Côme, Saul et Lélio : une garde posée sur le rôle montrerait la
  porte aux enfants. Le serveur tranche (`olympiade/outils/visite.js`), le jeu obéit ; le champ est
  **absent** quand la porte est fermée, jamais `false`.
- **Le repère garde des CLÉS, pas des dates** (`data/parents/<identifiant>.json`). Une branche
  poussée le 27 et fusionnée le 2 janvier, alors qu'une mise en ligne a eu lieu le 28, naîtrait
  « déjà vue » si l'on comparait des dates — et ne s'afficherait jamais.
- **Une seule route avance le repère**, celle du bouton « vu ». Règle du 25/12. Un essai le prouve
  à l'envers : lire n'avance rien, déposer une progression n'avance rien.
- **Mieux muet que menteur.** Sans index, sur un repère introuvable, ou sur une copie hors ligne en
  écart, la planche **se tait** et dit pourquoi. Une planche fausse est pire qu'une planche
  absente : elle se croit. Les nouveautés, elles, restent : elles ne se comptent pas, elles se
  nomment.
- **Les étapes se comptent dans leur île, jamais à part** : c'est ce qui empêche la planche de
  redevenir l'inventaire que les non-buts interdisent.
- **Chaque nom mène à l'île qui le porte, jamais à la chose.** Une notion que nulle île ne porte
  est nommée sans être cliquable — et c'est le cas le plus fréquent : 835 notions, 26 cartes.

## Un arbitrage pris sans la conception

La **décision 13** dit que la première ouverture ne doit pas annoncer 835 notions et toutes les
îles. Elle parle du **comptage**, qui part donc de la version servie. Elle ne dit rien des
**nouveautés**, que la **décision 9** règle à l'opposé : une entrée jamais marquée vue paraît
quelle que soit sa date, « parce que personne ne repassera derrière ». Les marquer vues d'office à
la première ouverture les perdrait toutes, définitivement.

**Tranché ainsi** : le comptage part de zéro, les nouveautés paraissent, et le plafond de quatre
empêche la liste interminable. Le raisonnement entier est dans l'essai qui le garde
(`olympiade/test/repere-routes.test.js`), pour qu'on le retrouve si Jérôme en décide autrement.

## L'index d'apparition

La pièce que la conception désignait comme **la plus risquée**. Elle n'a pas résisté : 923
versions, 1 852 clés, six secondes à l'assemblage. Le repli écrit d'avance n'a pas servi, et un
essai le garde quand même.

Le problème : **un sha n'a aucun ordre**, et rien dans le dépôt ne permet de déduire après coup ce
qui est né entre deux commits. On le calcule une fois, à l'assemblage, où l'histoire est encore là
— le conteneur, lui, ne reçoit jamais `.git`.

On relève **du texte, jamais un import** : une révision d'il y a six semaines n'a pas la même
forme, pas les mêmes imports, et n'aurait aucune raison de se charger dans le jeu d'aujourd'hui.

Le piège : **les étapes n'ont pas de clé à elles**, le jeu les désigne par leur position
(`parts1`, `parts2`). Compter par position ferait passer pour neuves toutes les étapes suivantes
dès qu'on en insère une au milieu. Elles se relèvent par `<île>/<titre>`. Le défaut qui reste est
écrit : un titre réécrit comptera une fois.

**Il n'entre pas dans la copie hors ligne** : 168 Ko que seul le serveur lit, pour une page
qu'aucun enfant ne verra.

## Ce que les captures ont corrigé, et qu'aucun essai n'aurait vu

- Le premier arrêt disait « les trois portes » devant un écran qui en montre **quatre** (la séance
  du jour en tête).
- Le message de porte fermée tombait en colonne de trois mots de large, coincé entre les boutons.
- **Le bandeau affichait « Y aller ▸ » vers nulle part sur chaque arrêt de la visite des
  nouveautés** : ces entrées n'avaient pas de champ `lien`, et `undefined` n'est pas `null`. Le
  champ est maintenant obligatoire, le bandeau s'en défend aussi, et le banc le surveille.

Et **deux collisions de nom** que le banc a tranchées : `poignee` appartient au rail de relecture,
`porte` aux trois portes de l'accueil. D'où `visite-au-choix`.

## Essais

Six tranches en TDD. `jeu-physique/essais/visite_guidee.py` : neuf pas, données jetables, **RATÉS :
aucun**, captures lues. Le banc **mesure** que le bandeau ne recouvre pas ce qu'il fait regarder
(148 px sur un téléphone), au lieu de le regarder.

## Ce que la mise en ligne change pour les enfants

**Rien au démarrage** : sans fragment dans l'adresse, les cinq états retombent sur le calcul d'avant,
et le seul écrit d'adresse du jeu passe par `replaceState`, qui ne déclenche pas `hashchange` — donc
aucune boucle. La porte de la visite ne s'ouvre que pour la famille `demo`. Le seul coût réel est
**une requête `/api/compte` de plus** à l'ouverture du jeu, celle du point mineur consigné plus bas.

## Ce qui attend Jérôme

- **Les mots des quatre arrêts du tour** sont écrits, mais la conception dit que c'est lui qui
  parlera par-dessus. À valider avant toute mise en ligne.
- L'arbitrage de la première ouverture, ci-dessus.

## Un point mineur, consigné

Le rail de relecture et la porte de la visite posent chacun la question « qui joue ? » à
`/api/compte`, au même moment, à l'ouverture du jeu. Deux requêtes là où une suffirait. Les réunir
demande un module « qui joue » partagé, et de remanier le rail qui vient d'être mis en ligne : à
faire à froid, pas dans la tranche qui construit la visite.
