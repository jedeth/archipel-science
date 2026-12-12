# Tranche E2 — « Ma séance » : une séance de vecteurs dans le jeu

> Écrite le 10/12/2026, d'après le recadrage `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` (§ 4.1,
> § 4.3, ligne E2) et la décision de Jérôme du même jour : **on part des vecteurs** (§ 8,
> question 3). Elle s'appuie sur la tranche E1, en ligne depuis le 10/12 : le cœur de l'engin
> adaptatif est dans `commun/adaptatif.js`, et le jeu peut l'importer.
> Branche `e2-seance-vecteurs`, dossier de travail `/home/molina/archipel-e2`.
> **Arrêt pour Jérôme à la fin de la tranche** : il essaie la séance avant qu'elle aille plus loin.
> **Rien en ligne** sans son accord : pour le jeu, c'est le build dans le clone servi qui met en ligne.
> **Validée par Jérôme le 10/12/2026**, les cinq points du § 10 compris (« oui, valide les cinq
> points, commite et exécute »).
> **Après la relecture (même jour)**, deux décisions de Jérôme changent les § 5, 6 et 8 : l'appli
> réunit les réponses de deux copies qui ont divergé (son code change, son conteneur est à
> reconstruire), et « Ma séance » n'apparaît pas avant la 2nde. Voir le § 11.

## 1. Ce que voit Côme

Sur l'écran d'accueil du jeu, une **quatrième porte, « Ma séance »**, en premier. Les trois autres
(Explorer, S'entraîner, Réviser) ne changent pas : le recadrage les fond plus tard (§ 6), pas ici.

Une séance, c'est **dix exercices de vecteurs**, choisis par l'engin selon ce que Côme sait déjà.
Pour chacun : l'énoncé et la figure dans le petit repère, comme dans l'Olympiade, et **des cases
à remplir** : deux pour un couple (x ; y), une pour un nombre. On tape 7/2, √2, 3√2 ou 2,5 :
Giac lit tout (4,24 aussi, mais une valeur approchée n'est pas la valeur exacte : elle est
fausse). Pas de QCM dans la séance. Pas de chronomètre visible.

Après « Valider » : « Juste. », ou la bonne réponse et, quand l'erreur est connue, **son nom en
une phrase** (« Tu as calculé A − B… »). À la fin, le bilan : le nombre de justes, et le geste à
retravailler la prochaine fois. « Encore une séance » en relance une.

Un message dit quand rien n'est enregistré :
- **sans hôte** (l'APK, ou le jeu ouvert seul) : « Hors de l'appli de la famille, la séance se joue,
  mais rien n'est enregistré. » ;
- **connecté en parent** : « Tu es connecté en parent : la séance se joue, rien n'est enregistré. » ;
- **personne de connecté**, ou session expirée en cours de route : le même message, avec « Se
  reconnecter ».

## 2. Les compétences : une par geste, au nom du gabarit

Les neuf gabarits de vecteurs qui admettent la saisie entrent dans la séance. Chacun est **une
compétence**, et son nom est celui du gabarit :

`vec-coordonnees`, `vec-somme`, `vec-difference`, `vec-produit`, `vec-milieu`, `vec-distance`,
`vec-gravite`, `vec-point`, `vec-parallelogramme`.

Pourquoi ce nom :
- le fichier `vecteurs.js` dit déjà « un gabarit par geste du chapitre » : un geste, une compétence,
  comme dans l'appli ;
- les noms de l'appli sont en majuscules (`DIST`, `FACT_COMMUN`) : aucun risque de collision ;
- un nom par **notion** (six notions) mêlerait des gestes différents : une erreur sur le milieu
  empêcherait la maîtrise de la distance.

**On ajoute, on ne renomme jamais** : ces neuf noms sont posés une fois pour toutes. Les trois
gabarits en QCM seul (deux vecteurs égaux, colinéaires, points alignés) viendront avec la chasse à
l'erreur, en E3, sous leur propre nom.

## 3. Le tirage d'une séance

Le cœur commun fait le travail. La séance ne lui ajoute que ce qui est propre aux vecteurs.

1. **La compétence**, au poids (`poidsCompetence`) : fragile, elle revient souvent ; maîtrisée,
   elle revient peu, puis de plus en plus avec les jours sans pratique (le rappel espacé). On écarte
   d'abord les compétences jouées dans les cinq derniers items (`CONFIG.ESPACEMENT_GABARIT`), s'il
   en reste : une séance **mélange** les gestes au lieu d'en répéter un. Le tirage lui-même est
   `tirerPondere`.
2. **L'exercice** : le gabarit de cette compétence, avec des nombres qu'on n'a pas eus dans les
   vingt derniers items (`dejaTire`, jusqu'à trente essais).
3. **Le mode** : toujours la saisie en E2. Le cœur parle de « trous » : c'est le nom qui sera écrit
   dans la progression, comme dans l'appli. Les tuiles et la chasse viennent en E3.
4. **La longueur** : `CONFIG.ITEMS_PAR_SESSION`, dix.

Le hasard est celui du jeu (`jeu-physique/src/olympiade/hasard.js`), qui offre déjà `entier` et
`choisir`, ce que le cœur attend.

Une seule retouche au moule de l'Olympiade : `fabriquerItem` garde, en plus, **les nombres tirés**
(`coefficients`), dont `dejaTire` a besoin. C'est un champ de plus, l'Olympiade ne s'en sert pas.

## 4. La correction

La correction de l'Olympiade (Giac compare la réponse à l'attendu, puis à chaque erreur connue)
est aujourd'hui écrite dans l'écran `Olympiade.svelte`. Elle en sort, dans `olympiade/gabarits.js`,
sous la forme d'une fonction qui reçoit la façon d'interroger Giac. Les deux écrans s'en servent ;
l'Olympiade ne change pas de comportement.

Trois cas, et ce qu'on enregistre :

| Cas | Ce que voit Côme | Enregistré |
|---|---|---|
| juste | « Juste. » | une réussite |
| faux, erreur connue | la bonne réponse et le nom de l'erreur | un échec avec son code (`SIGNE`, `ECHANGE`…) |
| faux, erreur inconnue | la bonne réponse | un échec avec le code `CALCUL`, comme dans l'appli : il compte dans le taux, mais n'empêche pas la maîtrise (seules les erreurs nommées l'empêchent) |
| **illisible** (Giac ne rend pas un nombre : « abc », une parenthèse oubliée) | « Je n'ai pas su lire ta réponse. Écris-la autrement. » ; on peut corriger et revalider | **rien** |
| **Giac en panne** | « Je n'arrive pas à corriger pour l'instant. » | **rien** |

Rien ne se perd, et on ne compte pas contre Côme une faute qui est la nôtre.

## 5. L'enregistrement : la même progression que l'appli

**C'est le point qui demande le plus de soin.** Le recadrage (§ 4.2) veut que le jeu lise et écrive
la progression de l'appli, par ses routes (`GET` et `PUT /api/progression`), sans route nouvelle,
avec la même structure `competences`. Une compétence travaillée d'un côté compte ainsi de l'autre.

### Trois façons possibles

| | Comment | Avis |
|---|---|---|
| **A** | le jeu lit la progression entière, y range ses réponses avec le cœur, et la renvoie entière, comme le fait l'appli, avec les mêmes gardes | **proposée** : aucune route nouvelle, le serveur reste aveugle au contenu |
| B | une route nouvelle qui reçoit les réponses une à une, et que le serveur range lui-même avec le cœur | écartée pour l'instant : le serveur devrait lire la progression, ce que la décision « le serveur traite la progression comme opaque » refuse |
| C | un fichier à part pour le jeu | écartée : une compétence ne compterait plus des deux côtés |

### A, en détail

Au début de la séance, le jeu demande qui est connecté (`api/compte`, comme le dépôt du journal).
Si c'est un élève, il lit sa progression (`api/progression`).

- **Une progression que le jeu sait lire** : `version: 2`, `competences` un objet, `historique` une
  liste. Il n'en touche que quatre champs, par le cœur : la fenêtre des compétences de vecteurs,
  l'historique, la série, et `modifieLe`. Tout le reste (le dragon, les niveaux, les étapes dorées,
  les défis…) repart tel qu'il est arrivé.
- **Pas de progression du tout** (le serveur répond `{}`) : le jeu en écrit une minimale
  (`version: 2`, `modifieLe`, `competences`, `historique`, `serie`). L'appli complète les champs
  manquants à sa prochaine ouverture, comme pour un vieux profil (`migration.js`). Un essai de
  l'appli le vérifie.
- **Une autre version**, ou une forme inconnue : le jeu n'écrit rien, la séance se joue, et le
  message le dit. Mieux vaut perdre une séance qu'abîmer une progression.

Après **chaque réponse**, le jeu range la réponse et renvoie la progression, avec les deux en-têtes
de l'appli : `X-Progression-Compte` (le compte pour qui il écrit) et `X-Progression-Base` (le
`modifieLe` qu'il a lu). Ce que répond le serveur :

| Réponse | Ce que fait le jeu |
|---|---|
| 200 | la base devient le `modifieLe` envoyé |
| **409** (la progression a changé ailleurs : l'appli ouverte dans un autre onglet, un autre appareil) | il reprend la version du serveur, **y range de nouveau ses réponses pas encore acceptées**, et renvoie. Rien n'est perdu, ni d'un côté ni de l'autre. Trois essais au plus, puis les réponses attendent (ligne suivante) |
| pas de réseau, panne | les réponses non acceptées sont gardées sur l'appareil, au nom du compte (`jeu-physique:seance:v1:<compte>`), et renvoyées à la réponse suivante ou à la prochaine séance |
| 403 « autre-compte » | un autre enfant s'est connecté entre-temps : on n'écrit plus, les réponses restent gardées au nom du premier, le message le dit |
| 401 | session expirée : idem, avec « Se reconnecter » |

**Ce qui est partagé avec l'appli, et ce que ça change.** L'historique (deux cents items au plus)
et la série (les justes d'affilée) sont communs. Les items de vecteurs prennent donc de la place
dans l'historique, et une bonne séance allonge la série que l'appli affiche. C'est voulu : c'est
le même élève. Ni le dragon ni les niveaux de l'appli ne comptent les vecteurs : ils ne lisent que
les compétences de l'appli.

Le fichier `jeu-physique/src/lib/hote.js` dit aujourd'hui : « Le jeu n'écrit jamais chez l'hôte. »
Ce n'est plus vrai pour la progression : son en-tête sera mis à jour.

## 6. Les fichiers

| Fichier | Rôle |
|---|---|
| `jeu-physique/src/seance/seance.js` | **nouveau**, logique pure : les compétences de la séance, le tirage d'un item, l'enregistrement d'une réponse, le bilan. Importe le cœur (`../../../commun/adaptatif.js`, résolu par Vite comme `commun/journal.js`) |
| `jeu-physique/src/seance/chez-l-hote.js` | **nouveau**, logique pure, réseau et stockage passés en argument : qui est connecté, lire la progression, la renvoyer, les 409, les réponses en attente |
| `jeu-physique/src/seance/Seance.svelte` | **nouveau**, l'écran ; il reprend le petit repère, `Formule` et les cases de saisie de l'Olympiade |
| `seance.test.js`, `chez-l-hote.test.js` | **nouveaux**, les essais (vitest), avec un faux serveur pour chaque réponse du tableau du § 5 |
| `jeu-physique/src/olympiade/gabarits.js` | `fabriquerItem` garde `coefficients` ; la correction par Giac sort de l'écran (§ 4) |
| `jeu-physique/src/olympiade/Olympiade.svelte` | se sert de la correction sortie ; rien ne change à l'écran |
| `jeu-physique/src/portes/Portes.svelte`, `App.svelte` | la porte « Ma séance », l'écran `#seance` |
| `jeu-physique/src/lib/hote.js` | l'en-tête seulement (§ 5) |
| `olympiade/test/…` | **un essai de l'appli** : une progression écrite par le jeu (minimale, ou avec des compétences `vec-…`) s'ouvre sans erreur, et le suivi du parent l'ignore proprement |

Côté appli, aucun code ne change : le conteneur n'est pas à reconstruire. **Changé après la
relecture** : voir le § 11.

## 7. Les essais et les vérifications

- **En TDD** : `seance.test.js` (le tirage mélange les gestes, respecte le poids et le rappel
  espacé, n'utilise que les neuf compétences, enregistre au format de l'appli ; une graine donne
  toujours la même séance), `chez-l-hote.test.js` (chaque ligne du tableau du § 5, et surtout le
  409 qui ne perd rien), la correction sortie (les trois cas et l'illisible), l'essai de l'appli.
- **Dans le navigateur**, avec Playwright à 390 px, clair et sombre, chaque capture lue : le vrai
  serveur de l'appli (`creerApplication`, données jetables) devant le jeu **assemblé dans le
  dossier de travail**, jamais dans le clone servi. Côme joue une séance entière ; la progression
  rangée sur le serveur contient les compétences `vec-…` ; puis l'appli et la page du parent
  s'ouvrent sur cette progression sans erreur. Une séance jouée pendant que l'appli est ouverte
  dans un autre onglet (le 409) ; une séance en parent ; une séance sans hôte.
- La relecture neuve, puis les correctifs, comme d'habitude.

## 8. La mise en ligne, et l'arrêt pour Jérôme

Avec ton accord : fusion de la branche, puis `npm run build` dans `jeu-physique/` du clone servi,
ce qui met le jeu en ligne aussitôt. L'appli ne change pas (**changé après la relecture** : `git
pull` dans `/opt/algebre` et reconstruction du conteneur, voir le § 11). Ensuite, **tu essaies la séance**
(recadrage, arrêt de E2) ; Côme commence quand tu le dis.

## 9. Ce que E2 ne fait pas

- les tuiles et la chasse à l'erreur, les trois gabarits en QCM (E3) ;
- la page du parent qui montre l'état de chaque compétence de vecteurs (E4) ;
- le calcul littéral ou un autre chapitre dans la séance (après le pilote) ;
- le choix du chapitre par le parent (phase 3) ;
- un fait du journal pour une séance : la progression sur le serveur suffit au parent (E4).

## 10. À valider par Jérôme

1. La porte « Ma séance » en plus des trois autres, et la séance de dix exercices en saisie, sans
   QCM ni chronomètre (§ 1, § 3).
2. Les neuf compétences au nom du gabarit, posées une fois pour toutes (§ 2).
3. La correction : `CALCUL` pour une erreur inconnue ; une réponse illisible ou une panne de Giac
   ne sont pas enregistrées (§ 4).
4. L'enregistrement par la voie A : la progression entière, comme l'appli, avec la reprise sans
   perte sur un 409 et les réponses gardées sur l'appareil en cas de panne (§ 5).
5. L'historique et la série partagés avec l'appli (§ 5, dernier paragraphe).

## 11. Après la relecture (10/12/2026)

La relecture neuve a trouvé deux défauts « Important », tous deux dans le code d'enregistrement
de l'appli, antérieur à E2, mais que E2 rend courants : quand la copie de l'appli et celle du
serveur divergeaient, la plus récente gagnait tout. Trois pertes reproduites : l'onglet de l'appli
qui a reçu un conflit, fermé puis rouvert, effaçait « Ma séance » ; un conflit que personne ne
traite (au retour du réseau) laissait l'envoi suivant l'effacer ; l'appli jouée hors ligne perdait
ses réponses si la séance avait écrit entre-temps.

**Décision de Jérôme : réunir les réponses.** Comme pour les étapes dorées (`reunirValidees`),
chaque copie reçoit les réponses de l'autre (`reunirReponses`, `client/js/adaptatif.js`) : au
chargement, sur un conflit, et avant chaque envoi (`stockage.js`). Ce qui n'est pas une réponse
(sessions, défis, physique, dragon) garde la règle d'avant. Pour qu'une vieille copie ne ramène
pas ce que le parent a effacé, la réinitialisation laisse une marque datée dans la progression
(`effacements`, `serveur.js`) ; la séance du jeu la respecte aussi. Effet de bord heureux : sur
un conflit, l'appli ne perd plus la réponse qu'on vient de donner (« au pire une réponse est
perdue » ne vaut plus). **L'appli change : son conteneur est à reconstruire à la mise en ligne.**

**Décision de Jérôme : pas de séance avant la 2nde.** La classe que l'appli donne passe par le
dépôt du jeu ; la porte « Ma séance » n'apparaît pas du CM1 à la 3e (Saul, en 4e ; Lélio, en
CM2). Sans classe connue, elle reste.

Les points mineurs corrigés (la saisie vérifiée avant Giac, Giac qui réessaie, la date qui ne
recule pas, l'hôte injoignable qu'on redemande, deux séances sur un appareil, des messages
exacts) et ceux qui restent sont dans le registre d'exécution.
