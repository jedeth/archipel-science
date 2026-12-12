# La tranche E4 : la page du parent — 11/12/2026

**Statut :** réalisé (fusionné par Jérôme, PR #57, commit `deb30ef` ; en ligne le 12/12)
**Participants :** Jérôme (décisions), Claude Code (conception, exécution)

## Le besoin

E4 est la dernière tranche du pilote d'entraînement (`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` § 4.3).
La page du parent doit montrer, pour chaque compétence de Côme, où il en est. Elle sert à lire le
critère de réussite du pilote : une compétence acquise est encore réussie, sur un exercice neuf,
plusieurs jours plus tard.

## Ce qui est décidé

Jérôme a répondu « 1 à 7 ok » aux sept questions, puis a validé la conception section par section.

- **Quatre états** : jamais vue, en cours, acquise (la règle de l'engin : au moins 8 justes sur les
  10 dernières, aucune erreur nommée dans les 5 dernières), à revoir (acquise puis 3 jours sans
  pratique, ou maîtrise perdue ; la page dit laquelle). **Pourquoi** : ce sont les mots du critère
  du pilote.
- **Un rappel réussi** = une réponse juste, au moins 3 jours après la précédente, sur une compétence
  acquise juste avant. La page écrit « réussi le 10/12, après 6 jours sans la pratiquer ».
- **Les données existantes seulement** : la fenêtre de 10 réponses et l'historique de 200 exercices,
  sans champ nouveau. **Pourquoi** : ne rien changer à ce que l'engin enregistre.
- **Partout** : les compétences d'algèbre (le Suivi) et les neuf compétences de vecteurs (une
  section « Ma séance — les vecteurs »).
- **Les noms des vecteurs dans `commun/`** : libellés écrits dans le jeu (`vecteurs.js`), recopiés
  dans `commun/titres-du-jeu.js` par `npm run titres`. Un même code d'erreur n'a pas le même sens
  d'un gabarit à l'autre, d'où un libellé par gabarit et par code.
- **La page montre aussi** les erreurs nommées et la façon de répondre visée par l'engin.
- **Approche A** : le calcul dans l'appli (`olympiade/client/js/suivi.js`), qui rejoue l'historique
  avec la règle de l'engin (`commun/adaptatif.js`).
- **M4 dans E4** : dans la chasse à l'erreur, le verdict dit « Ce calcul… », plus « Tu as calculé »
  (le calcul choisi n'est pas celui de l'enfant). Les cases et les tuiles gardent « Tu as calculé ».

Après la relecture neuve (réalisé, dans la PR fusionnée par Jérôme) :
- **Une acquisition plus ancienne que l'historique n'a pas de date** (la page dit « acquise », sans
  date), plutôt qu'une date fausse. **Pourquoi** : au-delà de 200 exercices, le rejeu redatait
  l'acquisition à chaque séance.
- **Quand l'historique ne raconte pas la fenêtre, on n'en tire rien** (ni date, ni rappel, ni
  « maîtrise perdue »). **Pourquoi** : un exercice joué « hors du sentier » ne compte que pour le
  geste choisi, et une réinitialisation retire des lignes partagées ; le rejeu inventait alors des
  états.

## Ce qui a été écarté

- **Approche B, le calcul dans `commun/`**. **Pourquoi** : utile seulement si le jeu doit un jour
  afficher les états ; ce besoin est futur.
- **Approche C, la fenêtre seule, sans rejouer l'historique**. **Pourquoi** : « maîtrise perdue » et
  le rappel n'y seraient qu'approximatifs.

## Questions ouvertes

- **Noter dans chaque ligne de l'historique les compétences qu'elle a créditées ?** En algèbre, pour
  une réponse plus ancienne que les 10 dernières, la page ne peut pas savoir si elle a compté. Le signe
  peut encore s'afficher « à revoir » à tort après des doubles distributivités jouées hors du sentier
  (Saul y est plus exposé que Côme ; les vecteurs ne sont pas touchés). Le remède est un champ ajouté, qui change
  l'engin commun et contredit « données existantes ». — **Jérôme**. Détail : registre d'E4, point
  consigné 1.

## Suite

- Le pilote : Côme joue une semaine « Ma séance » (voir l'entrée du 12/12).

Références : conception `olympiade/docs/superpowers/specs/2026-12-11-e4-page-parent-design.md`,
plan et registre dans `olympiade/docs/superpowers/plans/2026-12-11-e4-page-parent-*.md`.
