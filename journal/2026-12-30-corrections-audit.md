# Les trois corrections de l'audit du 30/12 — 30/12/2026

claude.ai a audité le rail de « commenter en jouant » à `e4e121a`, quelques heures après sa mise
en ligne, et a signalé trois défauts. Les trois tiennent. Cette entrée dit ce qu'ils étaient
vraiment, parce que deux d'entre eux étaient un peu autre chose que ce que l'audit décrivait.

## 1. Une page pouvait écrire les mots de Claude Code

**Le signalement.** `POST /api/commentaires` acceptait les sortes `lu` et `change`, réservées à
l'outil de session. Rejoué sur un vrai serveur : `recus = 1`.

**Ce que c'était vraiment.** La porte des pages, `raisonDuRefus`
(`olympiade/outils/fichier-des-commentaires.js`), vérifiait la forme, l'auteur, les champs et le
poids — mais pas le DROIT d'écrire cette sorte-là. Elle s'appuie sur `aLaFormeDUnCommentaire`,
qui accepte les cinq sortes, et c'est normal : ce prédicat relit aussi les lignes de l'outil de
session. Personne ne distinguait « les sortes qu'une ligne peut porter » de « les sortes qu'une
page a le droit d'écrire ».

**La conséquence que l'audit ne chiffrait pas, et qui est la pire des deux.** Un `change` fait
passer un fil à `attend-jerome`, donc le SORT de `commentaires.js lister --ouverts`. Mesuré par
un essai avant correction : le fil `ouvert1` passe bien à `attend-jerome`. **Un vrai commentaire
pouvait donc disparaître de la liste sans que personne l'ait traité.** La fabrication d'une
fausse réponse signée Claude Code n'était que la moitié du problème.

**À sa juste mesure, tout de même** : la page livrée ne fait pas cela. `depot-de-relecture.svelte.js`
n'envoie que `SORTES_DE_JEROME = [REGLE, TOUJOURS_PAS]`. Il fallait une requête fabriquée à la
main, depuis un compte qui porte le droit `relecteur` — c'est-à-dire `test`, celui des
démonstrations. Le trou était réel, pas exploité.

**La correction.** `SORTES_D_UNE_PAGE = [commentaire, regle, toujours-pas]` dans
`commun/commentaires.js`. `raisonDuRefus` et `deposer` prennent les sortes permises en dernier
argument, **par défaut celles d'une page** : le défaut ferme, jamais l'inverse. Une route qu'on
ajouterait demain sans y penser refuserait quand même les mots de Claude Code. Nouveau motif de
refus : `'sorte'`, dans le même vocabulaire que les quatre autres. La ligne est refusée SEULE,
comme toute ligne refusée — un envoi honnête garde ses autres lignes.

**Le piège de cette correction** : l'outil de session passe par le même `deposer`. Il annonce
donc ses sortes (`SORTES_D_UNE_LIGNE`) explicitement. Sans cette ligne, la garde l'aurait
bâillonné lui aussi, et la boucle de relecture serait devenue muette.

## 2. L'avertissement de version mentait dès la mise en ligne suivante

**Le signalement.** `phraseDeLaVersion` (`jeu-physique/src/relecture/mobilier.js`) comparait les
commits par égalité : en jouant une version PLUS RÉCENTE que celle du changement, elle disait
encore « pas encore celle-là ».

**Ce que c'était vraiment.** Pas un oubli de comparaison, mais une donnée manquante : **deux
commits ne s'ordonnent pas**. Un sha n'a pas d'ordre, et l'autre champ de la version s'écrit
`30/12` — ni année, ni heure. Nos trois mises en ligne du 30/12 (`b95c8e6`, `e14b52e`, `3a89ce1`)
tombent toutes le même jour : avec ce qu'on avait en main, l'ordre était hors de portée.

**La correction.** La version porte un troisième champ, `instant` : la date du commit à la
seconde, en temps universel (`%ct` de git, pas `%cI` — il rend exactement la forme
qu'`estUnInstant` attend). Les deux fabricants de version l'écrivent : `jeu-physique/vite.config.js`
(`__VERSION_DU_JEU__` et `dist/version.json`) et `versionDuDepot` (`olympiade/outils/commentaires.js`).
`phraseDeLaVersion` compare ces deux instants : le jeu assemblé APRÈS le changement l'a dedans,
donc rien à dire.

**Le champ est facultatif, et c'est voulu** : les lignes déjà rangées dans `data/commentaires/`
n'en ont pas. Elles restent des lignes valides, et l'avertissement **se tait** pour elles — on ne
sait pas les ordonner. Se taire est la règle de cette fonction depuis le premier jour : un
avertissement faux est pire que pas d'avertissement, puisqu'il envoie chercher un défaut réparé.

**CE QUI LIE LES DEUX MOITIÉS, et qu'il ne faut pas réapprendre** : `estUneVersion`
(`commun/commentaires.js`) exigeait EXACTEMENT deux champs. Livrer le jeu avec son instant sans
relâcher ce prédicat aurait fait refuser **tous** les commentaires — côté serveur
(`raisonDuRefus` → `'forme'`) et côté jeu (`relecture.js:65` filtre sa propre file par le même
prédicat). Les deux changements ne se séparent pas. L'image Docker se construisant depuis la
racine, une mise en ligne les emporte ensemble ; mais un `npm run build` du jeu seul, sans le
serveur à jour, casserait la boucle.

## 3. Un rapport de Vitest commité par mégarde

`jeu-physique/.vitest/json/output.json`, entré avec `b12381d` : le compte rendu d'une exécution où
un essai échouait encore (`numFailedTests: 1`), figé dans l'histoire. Rien de secret, rien
d'utile. Retiré du suivi, et `.vitest/` est désormais ignoré.

## Essais

Chaque défaut a été **reproduit par un essai qui échoue avant d'être corrigé**, y compris la
relâche d'`estUneVersion` (vérifiée en remettant l'ancien prédicat le temps de voir le rouge).
Dix essais neufs : quatre sur la garde des sortes (`test/fichier-des-commentaires.test.js`),
trois sur la version instantée, trois sur les routes (`test/commentaires-routes.test.js`), dont
celui qui mesure qu'un fil ne sort plus de `lister --ouverts`. Les essais de version de
`mobilier.test.js` ont été récrits autour de l'instant.
