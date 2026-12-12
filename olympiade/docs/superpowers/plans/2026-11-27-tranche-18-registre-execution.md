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

---

# Tranche 18, livraison 2 — registre d'exécution (l'île sur la carte, la sixième île nommée, la note effacée)

> Exécution du 28/11/2026, tâches 6 à 12 du plan. Les tâches 6 à 11 sont dans le dépôt du
> jeu (`APK_math_physique`, branche `ile-des-parentheses`, fusion `07d5129`, en ligne le
> 28/11 sur accord de Jérôme). La tâche 12 est dans ce dépôt, branche
> `tranche-18-l2-ile-nommee`. Le registre détaillé du jeu est dans son dépôt :
> `CARTE-MAQUETTE.md`, section 11. Ce qui suit en garde l'essentiel, et tout ce qui
> concerne l'appli.

## Dans le jeu (tâches 6 à 11)

- L'île est dessinée, sixième de la carte. Ses onze étapes ne se jouent pas dans le jeu :
  « Jouer » ouvre la porte de l'appli (`/?geste=…&retour=…`), l'appli ramène à la carte.
- La carte ne tient pas de second compte. Elle lit `validees` et les dix dernières
  réponses dans `GET /api/progression`, chaque fois qu'elle s'affiche.
- Sans l'appli autour (l'APK, le jeu ouvert seul), l'île est dessinée et ses fiches disent
  qu'elle se joue dans l'appli. Les cinq autres îles marchent comme avant.
- Tests du jeu : 1287 au départ, **1340** à la fin. Essai de bout en bout avec une fausse
  appli, téléphone et écran large : 68 contrôles.

**Réponse à la question laissée par la livraison 1, « retour à deux étages »** : le jeu
n'accepte comme `retour` qu'un chemin du même site (`src/lib/retour.js`,
`estUnCheminDuSite`). Un second `retour=https://…` est refusé : le jeu se comporte alors
comme s'il n'y avait pas d'appli autour. Pas de lien « ← Exercices », pas de demande au
compte, pas de bouton « Jouer » sur l'île. Rien ne sort du site.

**Relecture neuve du jeu** : neuf constats. Huit corrigés, chacun reproduit par un test
avant sa correction, dont trois sur l'adresse de retour (un chemin comme `/.//autre-site/`
passait le contrôle). Le neuvième, l'appareil partagé, était une limite à trancher : voir
la tâche 12. Sept points mineurs sont consignés dans le dépôt du jeu, non corrigés.

## Dans l'appli (tâche 12)

- **L'écran « Jeu de sciences » nomme la sixième île.** Sa dernière phrase distingue les
  cinq premières îles, qui restent sur l'appareil, et les parenthèses, qui sont dans le
  compte.
- **La note du jeu est effacée quand le compte change** (`client/js/note-du-jeu.js`) :
  remède à l'appareil partagé, accordé par Jérôme le 28/11 (« oui pour effacer la note »).
  Trois endroits : la page de connexion, la déconnexion de l'élève, celle du parent.
- **Une page, un compte** (`client/js/compte-de-la-page.js`) : ajouté après la relecture,
  voir plus bas.

TDD : 589 tests au départ, **601** à la fin du premier commit (`43b9b83`), **619** après
la relecture. Banc Playwright sur un dossier de données
jetable, branché sur le vrai `dist/` du jeu : 18 contrôles bons. Le même banc, lancé sur
le code d'avant, en rate huit : la note survit à chaque connexion et à chaque
déconnexion, et la carte de Saul garde celle de Côme quand le compte ne répond plus.
Cinq captures lues : l'écran à 390 px et à 1280 px, clair et sombre, et la carte du vrai
jeu. Aucune donnée d'enfant touchée, rien en ligne.

## Choisi sans demander (tâche 12)

- **On efface par préfixe**, `jeu-physique:hote:`, et non la seule clé `…:v1` annoncée.
  Si le jeu renomme un jour sa note, une clé exacte recopiée ici cesserait d'effacer sans
  que rien ne le signale. Les autres clés du jeu ne commencent pas ainsi ; un test le garde.
- **Un fichier à part**, `note-du-jeu.js`, plutôt qu'une fonction dans `porte.js` : la
  porte ne fait que lire une adresse, et le parent, qui n'a pas de porte, efface aussi.
- **Le parent efface aussi**, à la connexion comme à la déconnexion. Jérôme avait dit
  oui pour « chaque connexion et chaque déconnexion » ; le parent en fait partie.
- **La page de connexion recopie le préfixe** plutôt que de charger le module. C'est un
  choix : il épargne un aller-retour au serveur au moment où la page s'en va. Un test
  exécute le script de la page et tient les deux copies ensemble.
- **La phrase de l'île** : « Un champ coupé en deux, un carré qui grandit, des poupées
  russes : onze étapes de calcul, qui s'ouvrent ici, dans tes exercices. » Elle reprend
  trois titres d'étapes.
- **La dernière phrase de l'écran est réécrite**, deux fois. « Ce que tu y gagnes est
  gardé sur cet appareil » était devenu faux pour la sixième île. La première réécriture
  disait « suivent ton compte », que le relecteur a jugé obscur pour un enfant. Texte
  retenu : « Ce que tu gagnes sur les cinq premières îles reste sur cet appareil : tu ne
  le retrouves pas sur un autre. Les étapes des parenthèses, elles, sont dans ton
  compte : elles te suivent partout. »
- **Une espace insécable autour de la flèche** de « ← Exercices » : sur écran large, la
  flèche restait seule en bout de ligne. Le défaut datait de la tranche 17.
- **Pour « une page, un compte »** : le refus est un 403 avec `{erreur: 'autre-compte'}` ;
  l'en-tête est facultatif côté serveur, pour ne pas casser une page chargée avant la
  mise à jour ; la page périmée se recharge sur le compte connecté, plutôt que d'aller à
  la page de connexion ; sa dernière réponse reste sur l'appareil, sous la clé de son
  propre compte, comme lors d'une session expirée. Et ce correctif est dans cette branche,
  qui n'est donc plus tout à fait la « petite branche » du plan.

## Relecture neuve de la tâche 12

Un relecteur sans contexte a relu `43b9b83` et rejoué ses propres bancs. Quatre constats
« Important », neuf mineurs.

| Constat | Sort |
|---|---|
| **I1.** L'écran d'un enfant resté affiché enregistre dans le compte d'un autre. Deux chemins : deux onglets, ou la « page précédente ». Le conflit réunissait alors les étapes dorées du premier dans le fichier du second ; sans fichier, toute la progression y passait. Défaut de la livraison 1 (`reunirValidees`), sans rapport avec la note. | **Corrigé.** Chaque envoi annonce son compte, le serveur refuse celui d'un autre avant toute autre vérification, la page se recharge. Reproduit d'abord : tests rouges, puis banc à seize contrôles, dont huit ratés sur le code d'avant. |
| **I2.** Un onglet du jeu resté ouvert garde en mémoire les étapes du premier enfant après la connexion du second dans un autre onglet. Le jeu ne relit le compte qu'à l'affichage de sa carte. Recharger corrige. | **Non corrigé ici** : c'est le dépôt du jeu. Proposé à Jérôme comme petite branche du jeu : relire le compte quand l'onglet redevient visible. |
| **I3.** Les tests de la note lisaient le texte du code : onze défauts glissés exprès, plusieurs passaient. | **Corrigé.** Les tests exécutent le vrai script de `connexion.html` et les vrais gestes de déconnexion (`node:vm`), avec un faux carnet. Les onze défauts du relecteur, et dix autres sur le nouveau code, font tous tomber un test. |
| **I4.** Ce registre disait : « Entre-temps personne ne peut ouvrir le jeu : il est derrière la garde. » Faux tant que la session dure. | **Corrigé** dans les limites ci-dessous. |
| M1. Une réponse du compte encore en route au moment de la déconnexion peut réécrire la note juste après l'effacement. | Consigné. Fenêtre de quelques millisecondes ; la connexion suivante efface. |
| M2. Se déconnecter sans réseau : la note est effacée, la requête échoue, la session reste ouverte. | Consigné. Défaut d'avant, à traiter avec la déconnexion. |
| M3. « Une session expirée est couverte par le jeu » : trop large. | Corrigé dans les textes. |
| M4. « La page de connexion ne peut charger aucun module » : c'est un choix, pas une impossibilité. | Corrigé dans les textes. |
| M5. README : ce n'est pas « toucher une étape » qui ouvre la porte, c'est le bouton de sa fiche. | Corrigé. |
| M6. README : une ligne vide manquait avant « L'onglet Problèmes ». | Corrigé. |
| M7. `REPRISE.md` périmé (date, nombre de tests, état des livraisons). | Corrigé. |
| M8. Le préfixe effacé est plus large que la clé du jeu. | Consigné : voulu, voir « Choisi sans demander ». |
| M9. « Suivent ton compte » : obscur pour un enfant. | Corrigé : phrase réécrite. |

Les fichiers de Côme et de Saul, lus sans y toucher le 28/11, ne portent aucune trace du
défaut I1 : aucune étape dorée, aucune réponse commune, dernières écritures le 9 et le
16 novembre, avant la livraison 1.

## Limites connues

- La note n'est effacée que par ces trois gestes. Un enfant qui ferme l'onglet sans se
  déconnecter laisse sa note sur l'appareil, jusqu'à la connexion suivante, qui l'efface
  avant d'entrer. Tant que sa session dure, une heure après son dernier geste, un nouvel
  onglet ouvre le jeu sous son compte : la note est alors la bonne. Une fois la session
  expirée, le jeu est derrière la garde et la connexion efface la note.
- Un onglet du jeu resté ouvert pendant qu'un autre enfant se connecte ailleurs montre
  encore les étapes du premier, jusqu'au rechargement (constat I2, dépôt du jeu).
- Une page de l'appli chargée avant cette mise à jour n'annonce pas son compte : le
  serveur l'accepte comme avant. La garde ne vaut qu'une fois les pages rechargées.
- Le parcours des cinq premières îles et les cartes du Chimiodex restent communs à tous
  ceux qui jouent sur le même appareil. Le jeu n'a pas de comptes ; ce n'est pas nouveau.
- La clé de la note est écrite dans deux dépôts. Le préfixe couvre un changement de
  version, pas un changement de nom complet.
- Non vérifié par moi : l'île derrière la connexion, avec la vraie appli en ligne et un
  vrai compte. Les mots de passe des enfants ne sont pas utilisés. Le banc joue sur des
  comptes jetables.

## Livraison 3 : les cartes et le dragon au nid (tâches 14 et 15)

Tout est dans le dépôt du jeu, branche `cartes-des-parentheses`, quatre commits sur
`91b08a1` : `11ed53d`, `95d2b52`, `a9a7afd`, puis `d23d95c` pour les corrections de la
relecture. L'appli n'est pas modifiée : elle donnait déjà `creature` dans la réponse du
compte. Le détail est dans `CARTE-MAQUETTE.md` du jeu, « Les cartes et le dragon au nid ».

| Mesure | Avant | Après |
|---|---|---|
| Tests du jeu | 1351 | 1403 |
| Vérifications de `essais/jouer_parentheses.py` | non relevé | 134 |
| Vérifications de `essais/jouer_carte.py` | 62 | 62 |
| Tests de l'appli | 619 | 619 |

## Choisi sans demander (tâche 14)

Jérôme a validé l'ébauche le 29/11 sans répondre à ses cinq questions. Les propositions
de l'ébauche ont été retenues :

- le dragon garde la règle de l'appli ; le jeu lit `creature`, rien de plus ;
- le nid se touche et montre le dragon en grand, son nom, « Stade 4 sur 6 » ;
- pas de classe écrite sur les cartes ;
- le dessin du dragon est recopié dans le jeu (`client/js/creature.js` de l'appli) ;
- aucune annonce au moment où une carte est gagnée.

Autres choix :

- **la fiche du nid ne dit pas ce qu'il manque au dragon pour grandir.** L'ébauche le
  montrait. Il aurait fallu recopier les seuils de l'appli dans le jeu ;
- **la figure de la carte 6 n'est plus celle de l'ébauche validée** : elle y était fausse
  (voir la relecture). À revoir par Jérôme ;
- la figure de la carte 2 est redessinée, a et b y gardent la même longueur ;
- toute la ligne « Tu as gagné sa carte. Voir la carte » est un seul bouton ;
- un bouton « Cartes 3 / 11 » près du nom de l'île ouvre l'album ;
- sans appli autour : ni bouton des cartes, ni nid à toucher, un œuf au nid ;
- la liste en colonne ne montre ni les cartes ni le nid ;
- le nid est un peu plus large sur la carte du jeu que dans l'ébauche ;
- un stade plus grand que 5 vaut 5, un stade illisible vaut 0 ;
- le nom du dragon est coupé à vingt-quatre signes, sans signe invisible ;
- pas de thème sombre : le jeu n'en a pas.

## Relecture neuve de la tâche 14

Un relecteur sans contexte a relu les trois premiers commits. Un constat « Important »,
des mineurs.

| Constat | Sort |
|---|---|
| **I1.** La figure de la carte 6, (a − b)², posait « ab » sur des morceaux qui mesurent b × (a − b). L'ébauche validée portait la même erreur. | **Corrigé**, test rouge d'abord. Deux bandes entières a × b, hachurées chacune dans son sens ; le coin b², hachuré deux fois, est celui qu'on rend. La petite figure de la carte 8 suit. |
| M1. Carte 2 : a et b changeaient de longueur d'une bande à l'autre. | Corrigé, test d'abord. |
| M2. Le foyer du clavier se perdait en passant de l'album à une carte, et au retour. | Corrigé, vérifié par l'essai. |
| M3. Un clic sur la bordure de la boîte, ou un doigt glissé de la boîte vers le fond, fermait la couche. | Corrigé, vérifié par l'essai. |
| M4. Fenêtre couchée et étroite : le bouton du nid recouvrait un morceau de l'étape « Le zéro caché ». | Corrigé : les étapes passent devant, l'empilement reste enfermé dans la carte. Vérifié par l'essai, fiche comprise. |
| M5. Un stade plus grand que 5 retombait à l'œuf, alors que l'appli le borne à 5. | Corrigé. |
| M6. Aucun test ne vérifiait que les formules écrites sont vraies, ni que les textes tiennent dans le cadre. | Ajoutés : les onze égalités sont calculées avec deux jeux de nombres. |
| M7. La doc du jeu disait « n'écrit rien de plus dans son carnet ». Le stade et le nom du dragon entrent dans la note existante. | Corrigé dans les textes. |
| M8. Un nom de dragon fait de signes de largeur nulle s'affiche vide. | Consigné. |
| M9. La coupe à vingt-quatre signes peut trancher un émoji. | Consigné. |
| M10. La figure de la carte 9 est un schéma, pas une aire à l'échelle. | Consigné. |
| M11. Carte 5 : la cote du bas frôle le cadre. | Consigné. |
| M12. Les trois composants nouveaux n'ont pas de test à eux. | Consigné : le jeu n'a aucun test de composant, l'essai dans un navigateur les couvre. |

## Limites connues de la livraison 3

- Le dessin du dragon existe en deux exemplaires, un par dépôt. Si l'appli le change, il
  faut le recopier dans le jeu.
- Le stade et le nom du dragon sont dans la note du jeu, avec les étapes dorées. Les
  limites de cette note, écrites plus haut, valent pour eux.
- Non vérifié : un vrai téléphone, la vraie appli en ligne, un vrai compte d'enfant.
  L'essai joue contre une fausse appli, sur des comptes inventés.
- La fusion de la branche et le build dans le clone servi attendent Jérôme.
