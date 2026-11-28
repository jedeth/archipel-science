# Tranche 18, livraison 1 — registre d'exécution (la porte de la carte, le verrou levé, les étapes dorées)

> Exécution du 27/11/2026 sur la branche `tranche-18-ile-des-parentheses`, d'après le plan
> `2026-11-27-tranche-18-ile-des-parentheses.md` (livraison 1, tâches 1 à 5). TDD, puis
> relecture neuve du code (`a9c6cd8..97be7cd`, hors docs). 551 tests au départ, 578 à la
> fin du code, **589** après la relecture. Banc d'essai Playwright sur un dossier de
> données jetable : 53 contrôles, tous bons ; 17 captures à 390 px, clair et sombre,
> toutes lues. Aucune donnée d'enfant touchée, rien en ligne.

## Les « Important »

Chacun a d'abord été reproduit par un test qui échouait, puis corrigé.

1. **Une étape dorée pouvait se perdre entre deux copies de la progression.** Trois
   chemins : un conflit (deux onglets, ou le téléphone et l'ordinateur) où l'appli adopte
   la copie du serveur et jette la sienne, donc l'étape tout juste validée ; un chargement
   où la copie locale, plus récente, écrase celle du serveur et ses étapes ; une étape
   validée hors connexion puis abandonnée parce que le serveur est plus récent. La règle
   « une étape dorée le reste pour toujours » (choix 4) n'était donc pas tenue.
   Correction : `reunirValidees(progression, autre)` dans `adaptatif.js`, pure, qui met en
   commun les étapes des deux copies et garde la date la plus ancienne. `stockage.js`
   l'appelle au chargement dans les deux sens et à chaque conflit (`ConflitProgression`
   porte `valideesRendues`) ; `interface.js` renvoie alors la progression réunie au
   serveur. Quatre tests dans `stockage.test.js`, un dans `adaptatif.test.js`, un contrôle
   statique, et le scénario 9 du banc (conflit au moment de la validation : la fausse
   carte relit bien l'étape sur le serveur).
2. **Une étape hors sentier abîmait le suivi d'une autre compétence.** Le seul gabarit de
   la double distributivité entraîne aussi le signe. Avec le verrou levé, un élève de
   niveau 1 qui essayait « Les quatre parcelles » et se trompait inscrivait ses échecs
   dans la fenêtre du signe, qu'il est en train d'apprendre. Correction : quand la série
   sort des niveaux ouverts, l'item tiré ne porte que la compétence de l'étape
   (`choisirItemGeste` remplace la liste de l'item, jamais celle du gabarit). Un test.

## Trouvé par le banc d'essai, antérieur à la tranche

**Réseau lent : deux enregistrements rapprochés se prenaient pour un conflit.** `envoyer`
retenait comme base la date de la progression *au retour* du serveur, alors qu'une
réponse donnée pendant l'envoi l'avait déjà changée. L'envoi suivant était refusé (409)
sans raison. Le défaut date du 09/10 (`430b177`) ; la porte le rendait visible, puisque
le retour vers la carte attend la sauvegarde. Reproduit par un test (« réseau lent… »),
corrigé en retenant la date réellement envoyée. Scénario 11 du banc (envoi retardé de
1,5 s).

## Mineurs corrigés

- Le bouton de retour pouvait être touché deux fois pendant l'attente : il dit « Retour à
  la carte… », ne répond plus, et se remet d'aplomb si le navigateur ressert la page
  (`pageshow`).
- Les deux actions du bandeau faisaient moins de 44 px de haut au doigt.
- L'adresse gardait `?geste=…` après qu'on avait quitté l'étape : recharger la page la
  rouvrait. `oublierLaPorte` nettoie l'adresse à la sortie (scénario 10 du banc).
- Un commentaire de `demarrer()` décrivait mal la sauvegarde du rattrapage.

## Mineurs consignés

- **Session expirée** : le passage par l'écran de connexion perd la porte. L'élève arrive
  sur l'écran ordinaire. À reprendre si cela gêne à l'usage.
- **La ligne du bilan** « Cette étape est dorée sur la carte » se lit sur la progression en
  mémoire : elle s'affiche avant que la sauvegarde soit confirmée.
- **Le libellé** est « Revenir à la carte », pas « ← La carte » comme dans la conception :
  plus clair pour un bouton qui attend.
- **Le rattrapage** des anciennes progressions note les compétences des niveaux déjà
  franchis. Celles du niveau en cours ne sont notées que si elles sont maîtrisées au
  moment du chargement. Une réinitialisation complète faite avant le premier chargement
  d'après la tranche les aurait perdues : l'étape se redore en rejouant.
- **`ecran-porte.test.js`** vérifie le texte du code, pas son comportement : `interface.js`
  n'a pas de banc de test unitaire. Le comportement est prouvé par le banc Playwright,
  qui n'est pas dans le dépôt.
- **La porte ouvre les vingt gestes**, quelle que soit la classe, comme l'onglet Gestes.
- **Retour à deux étages** : la porte accepte `/jeu-physique/?retour=https://…`, qui reste
  sur ce site. Ce que le jeu fait de ce second `retour` dépend de son `src/lib/retour.js` :
  **à vérifier en livraison 2**.
- **Lors d'un conflit**, la réponse qui validait est perdue (règle d'avant : « au pire une
  réponse est perdue »). L'étape, elle, reste dorée.
- **Réseau très lent** : le retour part au bout de quatre secondes même si un envoi
  attend encore. La copie locale est poussée au chargement suivant ; la carte peut
  montrer l'étape grise jusque-là.
- **Dix bonnes réponses en distributivité** peuvent valider aussi le signe : plusieurs
  gabarits entraînent les deux. C'est le suivi d'avant, pas un effet de la tranche.

## Écarts au plan

- Le rattrapage vit dans `noterValidees`, au chargement, et non dans `migration.js` : il a
  besoin de l'engin (les niveaux franchis), que la migration ne connaît pas. Une
  sauvegarde part au chargement quand il a noté quelque chose.
- Les retours sont des boutons, pas des liens : ils attendent la sauvegarde.
- Le message de validation s'affiche tout de suite, à la réponse qui valide.
- Le bandeau garde « Quitter l'atelier » à côté de « Revenir à la carte ».
- Au bilan, le bouton mis en avant reste « Encore une série ».
- La réinitialisation complète du parent garde `validees` ; **un import aussi**, par
  réunion avec la progression en place (choisi sans demander, dans l'esprit du choix 4).
- La classe CSS de la Carte s'appelle `plus-loin` (elle s'appelait `verrouillee`).
- Le brief (§8) dit encore « verrouillé » : il n'est pas modifié, la décision du 27/11 le
  remplace sur ce point.
- En livraison 1, la porte ne s'ouvre que par une adresse tapée : l'île arrive avec la
  livraison 2.
