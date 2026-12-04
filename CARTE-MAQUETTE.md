# La carte dessinée — maquette

Ce document complète `CARTE.md` (épisodes, jonctions, déblocage) et `CADRAGE.md`.
Version du 22 novembre 2026.
État : la maquette a été discutée le 22 novembre 2026 (« c'est un bon début »). **La carte est maintenant codée dans le jeu**, sur la branche `carte` : voir la section 10. Les sections 1 à 9 décrivent la maquette telle qu'elle était ; le programme qui la dessine est dans `maquette-carte/`.

---

## 1. La demande

Jérôme, le 22 novembre 2026 : l'accueil du jeu présente les épisodes en colonne. Il voudrait une présentation moins linéaire, une fausse carte de géographie comme dans un jeu vidéo, avec des chemins grisés, un relief en deux dimensions et un symbole par expérience. Il demande aussi comment profiter d'un grand écran, où le jeu garde aujourd'hui sa colonne de téléphone.

## 2. Ce que montre la maquette

Elle est publiée sur un canevas de design : https://claude.ai/artifact/Vbse3LdWk4EgMEehetdMuU

| Planche | Contenu |
|---|---|
| Téléphone, telle qu'elle s'ouvre | la carte défile dans l'écran ; toucher une étape change la fiche du bas |
| Téléphone, la carte entière | la même image, de haut en bas |
| Ordinateur, en largeur | les mêmes îles côte à côte, la fiche dans un volet à droite |
| Ordinateur, une activité en deux volets | schéma de mise en page, sur l'écran « mesures » de V3 |
| Les 25 pictogrammes | un par épisode, avec son titre |

Les trois dessins sont aussi dans `maquette-carte/sortie/`, lisibles dans un navigateur.

## 3. Comment la carte est construite

- **Une île par ligne** : le ressort (11 épisodes), l'eau (2), la mesure (6), la vague (6), et depuis le 25 novembre le laboratoire (18 étapes du Chimiodex, voir `ZONE-CHIMIODEX.md`), et depuis le 28 novembre les parenthèses (11 étapes de calcul algébrique, voir la section 11). Deux îlots dans la brume annoncent les lignes à venir.
- **Un sentier par île**, fait de cases vues de trois quarts. Il serpente d'une étape à l'autre.
- **Une étape par épisode**, signalée par un pictogramme. Le pictogramme montre l'objet de l'expérience (le lustre, la pyramide), pas la notion : il ne doit pas la révéler avant la trouvaille.
- **Trois états**, ceux de `CARTE.md` section 9 : traversé (cerne de la couleur de l'île, étoile, sentier doré), ouvert (cerne orange), en vue (gris).
- **Les liens entre les lignes** : une petite lanterne sous l'étape pour chaque jonction, éteinte tant que les deux épisodes ne sont pas traversés. Une fois allumée, un arc doré relie les deux étapes. La maquette porte les dix jonctions de `CARTE.md` qui relient des épisodes déjà codés.
- **Un pion** marque l'étape où le joueur s'est arrêté.

L'état montré est imaginé : six épisodes traversés, deux liens allumés.

## 4. Les choix faits sans validation

1. Les épisodes « suite » (3b, 5b, 6b, 7b) sont de courts embranchements du sentier du ressort. C'est ce qui rend ce sentier moins linéaire ; rien dans les scénarios ne l'impose.
2. Le premier épisode de chaque île est ouvert d'emblée.
3. Les îles s'appellent « Le ressort », « L'eau », « La mesure », « La vague ».
4. Le décor : une montagne enneigée pour le ressort, une pyramide et des colonnes pour la mesure, un phare et une plage pour la vague, un étang pour l'eau.
5. Sur téléphone, la carte se parcourt de haut en bas et s'ouvre à la hauteur du pion.

## 5. Ce qui n'est pas vérifié

- Les trois dessins ont été rendus en image et regardés. **Les planches du canevas n'ont pas été ouvertes** : la place des boutons sur les étapes et le défilement jusqu'au pion restent à constater.
- Les pictogrammes sont des premiers jets. « Le lustre de Pise » et « Le lanceur de billes » se lisent mal.
- La ligne de la vague n'a aucune lanterne : ses jonctions ne sont pas dans `CARTE.md`. **Erreur de ma part** : elles sont dans `LIGNE-ONDES.md`, section 8.1. Le jeu les porte (section 10).
- La carte n'a été essayée sur aucun téléphone.

## 6. Les activités sur grand écran

**Constat.** Depuis le 19 novembre 2026, sur un écran large, le jeu garde la mise en page du téléphone dans une colonne centrée. Les deux tiers de l'écran restent vides.

**Ce que le code permet.** Compté le 22 novembre 2026 sur la branche `ligne-vague` : sur 325 fichiers `.svelte` d'épisodes, 137 portent les trois mêmes blocs, dans les 25 épisodes. Un bloc `ecran` contient la consigne (`ecran-consigne`), le dessin, puis le panneau des réglages et des réponses (`ecran-panneau`). Ces trois classes sont définies une seule fois, dans `src/app.css`. L'ordre des blocs n'a été lu que dans une scène (`v3/SceneMesures.svelte`).

**Proposition.**

- Écrans d'expérience : deux volets à partir de 900 points de large environ. Le dessin à gauche, sur toute la hauteur. La consigne et le panneau à droite. Grâce au squelette commun, c'est d'abord une règle de style, pas une réécriture des scènes.
- Écrans de texte (accroche, trouvaille, carte souvenir, porte) : une seule colonne, plus large.
- En haut, le fil des étapes de l'épisode. Les étapes à venir restent sans nom, pour ne rien révéler.
- Le téléphone et la tablette tenue droite ne changent pas.

**À vérifier avant de s'engager.**

- Combien de scènes ont deux dessins, ou des blocs dans un autre ordre : elles demanderont une retouche chacune. Ce compte n'est pas fait.
- Si une seule règle dans `src/app.css` suffit, ou s'il faut en plus marquer le dessin dans chaque scène.
- Les gestes au doigt sur un dessin agrandi.

**Méthode proposée.** Un seul épisode d'abord (V3). Les scripts de `jeu-physique/essais/` confirment que le téléphone n'a pas bougé ; on leur ajoute un passage à 1280 points de large.

## 7. Ce qu'il faudrait pour mettre la carte dans le jeu

1. **Une mémoire.** Des chemins grisés supposent que l'appareil retienne les épisodes traversés. L'accueil est « sans mémoire » par décision du 18 novembre 2026 : il faut la renverser.
2. Un mode « tout ouvert », pour les essais et pour un professeur.
3. Un composant Svelte qui reprend la logique de `generer.py`, et un fichier de données (sentiers, étapes, liens).
4. La carte de jonction qui s'affiche quand un lien s'allume (`CARTE.md` section 9).
5. Les tests et un script d'essai.

L'ensemble représente à peu près le travail d'un épisode. `CARTE.md` le rappelle : rien ne dit que le déblocage aide à apprendre.

## 8. Le coût, et des visuels plus riches

- La maquette représente environ 67 ko de texte écrit, contre 140 ko pour un épisode comme V3 avec ses tests et son script. En tokens, de l'ordre de 20 000 à 30 000 : c'est une estimation, sans compteur.
- Un second passage dans le même style (eau animée, pion qui marche, pictogrammes affinés) coûterait à peu près autant.
- Ce style reste du dessin par programme. Des illustrations peintes demandent un illustrateur ou des images libres. Piste relevée le 22 novembre 2026 : les paquets isométriques de Kenney sont sous licence CC0 (https://www.kenney.nl/assets/isometric-landscape). La licence de chaque paquet reste à relire avant usage.

## 9. Décisions à prendre avec Jérôme

1. Ce style de carte convient-il, ou faut-il chercher plus illustré ?
2. Renverser la décision « sans mémoire » ?
3. Les « suites » en embranchements : oui ou non ?
4. Les noms des îles.
5. Quelles jonctions pour la ligne de la vague ?
6. Deux volets sur grand écran : essai sur V3 ?

## 10. La carte dans le jeu (22 novembre 2026, au soir)

**Ce que Jérôme a décidé** après avoir vu la maquette : un décor propre à chaque île ; des sentiers qui se croisent davantage, et les liens de la ligne de la vague ; la carte à la place de l'accueil en colonne ; **l'appareil mémorise le parcours** (« c'est nécessaire »). La décision du 18 novembre, « un accueil sans mémoire », est donc renversée.

**Ce qui est codé**, branche `carte` du dépôt (elle part de `ligne-vague`), commit `273f765` :

- la carte est le premier écran ; la liste en colonne reste accessible par un bouton ;
- la mémoire : épisodes traversés (arrivée à la porte) et dernier épisode ouvert, dans le stockage local de l'appareil ; rien n'est envoyé ; un bouton l'efface ;
- dix-neuf liens : les dix de `CARTE.md`, et neuf de `LIGNE-ONDES.md` (8.1). Une lanterne par lien sous chaque étape. Toucher une étape trace ses liens vers les autres îles : dorés s'ils sont allumés, gris sinon. La phrase d'un lien ne se lit qu'une fois le lien allumé ;
- des boucles et des chemins de traverse sur chaque île ; de nouveaux repères : cabane et tour à horloge (ressort), obélisque (mesure), barque (vague), puits et saules (eau) ;
- deux mises en page : téléphone, et écran large (îles côte à côte, fiche et légende à droite).

Le détail, les choix à valider et ce qu'il faut regarder sur le téléphone sont dans `jeu-physique/LISEZ-MOI.md`, section « La carte de l'accueil ».

**Écarts avec la maquette**

- Les arcs dorés permanents ont disparu : avec dix-neuf liens, ils auraient couvert la carte. Les liens se voient pour l'étape que l'on touche.
- Les îles n'ont plus tout à fait la même forme : le jeu et la maquette n'ont pas le même hasard à graine.
- Le canevas de design n'a pas été remis à jour : le jeu est en avance sur lui.

**Choix faits sans validation**

1. Rien n'est verrouillé : une étape « en vue » s'essaie quand même. La seconde clé de `CARTE.md` (l'échauffement) n'est pas codée.
2. Les « suites » en embranchements, les chemins de traverse, le décor.
3. Deux liens de `LIGNE-ONDES.md` laissés de côté : V5 – M4 (« à vérifier » dans le document) et V6 – O4 (Rømer : V6, tel qu'il est codé, n'en parle pas).
4. Le lien M3 – O6a de `CARTE.md` parle de triangles semblables ; dans le code, ces mots sont dans M2, pas dans M3. Gardé tel quel, à revoir.

**Ce qui est vérifié, et ce qui ne l'est pas**

- Sur ordinateur : 822 tests ; un script joue la carte (37 vérifications, téléphone et écran large) ; les quinze scripts d'épisodes rejoués sans erreur.
- **Rien n'a été essayé sur un téléphone.**
- Les deux volets pour les activités (section 6) ne sont pas commencés.

## 11. L'île « Les parenthèses » (28 novembre 2026)

**Ce que Jérôme a décidé** le 27 novembre : la carte du jeu devient le monde de toutes les activités de ses enfants. Le calcul algébrique de l'appli de la famille y entre comme une sixième île, onze étapes, une par compétence. Le cadrage et le plan sont dans le dépôt de l'appli (`docs/superpowers/specs/2026-11-27-tranche-18-ile-des-parentheses-design.md`).

**Ce qui est codé**, branche `ile-des-parentheses` :

- l'île, rouge, sous le laboratoire sur un téléphone et à sa droite sur un écran large. On y entre par un portique, deux pierres en forme de parenthèses. Un nid attend en haut du sentier. La onzième étape, la forme canonique, est un embranchement après la huitième ;
- **ses étapes ne se jouent pas dans le jeu.** Toucher « Jouer » ouvre l'appli qui a ouvert le jeu, sur une série de la compétence de l'étape. L'appli ramène ensuite à la carte, et le pion est sur l'étape jouée ;
- **la carte ne tient pas de second compte.** Une étape est dorée quand l'appli dit que la compétence est validée. Le jeu le lui demande chaque fois que la carte s'affiche : à l'ouverture, puis au retour de chaque épisode. Il ne garde que la dernière réponse reçue, pour l'afficher sans attendre. C'est la règle du laboratoire, où l'étape suit la carte du Chimiodex ;
- la fiche d'une étape commencée dit où en est le joueur : « 7 réussites sur tes 10 dernières réponses » ;
- trois ponts : la première étape avec « Le message codé », la cinquième avec « Le carré de la diagonale », la onzième avec « Le cône coupé ». La carte a donc vingt-six liens ;
- « Tout effacer » ne touche pas à l'île : elle suit les exercices, pas le carnet du jeu.

**Sans l'appli autour** (l'APK, ou le jeu ouvert seul) : l'île est dessinée, mais ses fiches disent « Cette île se joue dans l'appli de la famille », sans bouton. La liste la nomme, sans ses cartes, et compte toujours sur 45. Le jeu ne demande rien à personne.

**Quand l'appli répond mal** : si personne n'est connecté, rien n'est doré sur l'île et la dernière réponse gardée est oubliée. Si l'appli est en panne ou injoignable, la carte montre la dernière réponse gardée. Dans tous les cas, les cinq autres îles marchent comme avant.

**L'adresse de retour est lue avec méfiance.** N'importe qui peut fabriquer un lien vers le jeu avec un « retour » de son choix. Or cette adresse sert maintenant à trois choses : le lien « ← Exercices », la demande du suivi, et le bouton « Jouer » de l'île. Le jeu n'accepte donc qu'un chemin du même site. Il refuse une adresse complète, deux barres au début, une barre inversée, un caractère invisible, un espace, et un chemin qui commence par deux barres une fois ses « . » résolus. Une adresse refusée compte pour « pas d'appli autour ». La règle est dans `src/lib/retour.js` ; `src/lib/hote.js` la revérifie de son côté.

**Choix faits sans validation**

1. Le nom, la couleur, les onze titres et pictogrammes, les trois ponts et leurs phrases (ébauche du 27 novembre, vue par Jérôme).
2. La phrase du compte, et le fait de ne rien dire tant que le joueur n'a pas répondu.
3. La dernière réponse gardée sur l'appareil. Sur un appareil partagé, la réponse d'un autre enfant pouvait s'afficher. **Traité le 28 novembre en deux temps** : l'appli efface la note `jeu-physique:hote:v1` quand un enfant se connecte ou se déconnecte, et le jeu surveille son onglet (voir « L'onglet resté ouvert », plus bas, qui dit aussi ce qui reste). Ce n'était qu'un affichage : aucune réussite n'a été donnée ni perdue.
4. Sans l'appli, la liste garde « sur 45 » plutôt que d'annoncer onze étapes qu'on ne peut pas jouer.

**Ce qui est vérifié, et ce qui ne l'est pas**

- Sur ordinateur : les tests de `npm test` ; `essais/jouer_carte.py` rejoué ; `essais/jouer_parentheses.py`, qui joue l'île avec une fausse appli (téléphone et écran large).
- Les onze noms de compétence ont été présentés à la vraie porte de l'appli : elle les accepte tous.
- **Rien n'a été essayé sur un téléphone, ni avec la vraie appli en ligne.**
- Les cartes à collectionner et le dragon dans son nid sont venus le 29 novembre : voir « Les cartes et le dragon au nid », plus bas.

**La relecture du 28 novembre.** Un relecteur neuf a relu la branche avec trois questions : la carte tient-elle un second compte, quelque chose casse-t-il sans l'appli, les cinq îles sont-elles intactes. Ce qu'il a trouvé, et ce qui en a été fait :

| Constat | Suite |
|---|---|
| Un « retour » comme `/.//autre-site/` passait le contrôle. Le jeu interrogeait alors un autre site, et « Jouer » y envoyait le joueur. | Corrigé, test d'abord. Rejoué dans un vrai navigateur. |
| Un « retour » illisible faisait casser la demande du suivi, et laissait un bouton « Jouer » mort. | Corrigé, test d'abord. |
| Un « retour » avec une tabulation faisait sortir du site le lien « ← Exercices ». Ce défaut datait d'avant l'île. | Corrigé, test d'abord. |
| Un texte quelconque valait date de validation. | Corrigé : il faut le début d'une date. |
| Une réponse arrivée en retard pouvait écraser ou effacer la dernière réponse gardée. | Corrigé, test d'abord. |
| Une réponse énorme était recopiée telle quelle dans le carnet. | Corrigé : deux cents noms au plus. |
| La carte ne redemandait le suivi qu'à l'ouverture du jeu. | Corrigé : à chaque affichage de la carte. |
| Les essais ne couvraient ni ces adresses, ni un carnet retouché à la main. | Ajoutés aux tests et à `essais/jouer_parentheses.py`. |
| L'appareil partagé (choix 3 ci-dessus). | Limite écrite sans fard. Remède fait depuis, dans l'appli puis dans le jeu : voir « L'onglet resté ouvert ». |

Consigné, non corrigé :

- sans l'appli, les trois épisodes reliés à l'île (« Le message codé », « Le carré de la diagonale », « Le cône coupé ») portent une lanterne de plus, qui ne peut pas s'allumer. L'île reste dessinée, le lien mène donc quelque part. À revoir avant le prochain APK ;
- sur un écran large, les cinq îles sont dessinées environ un cinquième plus petites, pour faire place à la sixième. Sur un écran de 1280 points, la pastille d'une étape passe de 34 à 27 points environ. C'était annoncé dans l'ébauche. Si d'autres îles arrivent, le monde devra défiler ou se ranger par archipels ;
- sans l'appli, un lecteur d'écran annonce « ouvert » pour la première étape de l'île, qui ne se joue pas ici. La fiche, elle, le dit ;
- si la session de l'appli a expiré pendant le jeu, « Jouer » mène à sa page de connexion. Le retour vers la bonne série après la connexion n'a pas été vérifié ;
- sur un téléphone, l'arc du pont de la onzième étape passe sur l'étiquette « Le laboratoire » ;
- un détail qui date d'avant l'île : il manque une espace dans « ÉTAPE 1· TRAVERSÉ » ;
- `src/lib/hote.svelte.js` n'a pas de test à lui dans `npm test`. Il branche, et il porte une seule règle : le numéro de la question en cours, qui fait jeter une réponse arrivée trop tard. C'est `essais/jouer_parentheses.py` qui le vérifie, dans un vrai navigateur.

**L'onglet resté ouvert** (28 novembre 2026, branche `onglet-reste-ouvert`). La relecture de l'appli avait trouvé un défaut de ce côté-ci : un onglet du jeu resté ouvert gardait en mémoire les étapes dorées d'un enfant. Si un autre enfant se connectait dans un autre onglet, le premier onglet montrait toujours l'île de l'enfant d'avant, jusqu'à ce qu'on recharge la page. L'appli effaçait bien la note du carnet, mais l'onglet ne relisait jamais ce carnet.

Ce qui est codé :

- quand le joueur **revient sur l'onglet**, le jeu relit la note du carnet, puis redemande le suivi à l'appli ;
- quand **un autre onglet touche à la note** (l'appli l'efface, ou un second onglet du jeu en écrit une plus récente), le jeu la relit aussitôt. Il ne demande rien à l'appli à cet instant : elle efface la note juste avant de fermer la session, la réponse pourrait encore être celle de l'enfant qui part ;
- une réponse de l'appli **encore en route** au moment où la note change est jetée : elle n'est ni montrée, ni écrite dans le carnet ;
- dans un navigateur réglé pour interdire le carnet, revenir sur l'onglet n'éteint pas l'île en attendant la réponse ;
- sans l'appli autour, rien n'est écouté et rien n'est demandé, comme avant.

La règle est dans `src/lib/hote.js` (`surveillerLHote`), le branchement dans `src/lib/hote.svelte.js`. L'écran ne change pas.

Ce qui est vérifié : onze tests de plus dans `npm test` ; quinze fautes glissées exprès dans la règle, toutes signalées par ces tests ; une partie 7 dans `essais/jouer_parentheses.py`, avec trois onglets dans le même navigateur, puis un navigateur sans carnet. Deux fautes glissées dans le branchement sont signalées par elle. `essais/jouer_carte.py` rejoué.

| Partie 7 de l'essai | Vérifications fausses |
|---|---|
| sur le code d'avant | 8 sur 15 |
| sur le premier jet de cette branche | 1 sur 18 (le navigateur sans carnet) |
| sur le code livré | 0 sur 18 |

Ce qui ne l'est pas :

- **le vrai passage d'un onglet à l'autre.** Chrome sans écran tient tous ses onglets pour visibles. L'essai envoie donc le signal « visibilitychange » à la main. Sur un vrai téléphone, rien n'a été essayé ;
- **la vraie appli.** L'essai joue son geste (effacer la note) depuis une fausse appli ;
- l'ordre exact dans lequel un vrai navigateur livre ses signaux à un onglet endormi.

**La relecture de cette branche**, par un relecteur neuf. Il n'a pas trouvé de défaut important dans le code. Ce qu'il a trouvé, et ce qui en a été fait :

| Constat | Suite |
|---|---|
| Le dernier essai de bout en bout avait tourné sur un jeu assemblé avec une faute glissée exprès, pas sur le code livré. | Jeu réassemblé, les deux essais relancés. Les chiffres ci-dessus viennent de ces lancements. |
| Sans carnet, revenir sur l'onglet éteignait l'île un instant. | Corrigé, essai d'abord. |
| Un renvoi mort dans un commentaire, « ne fait que brancher » dit trop vite, « réglé » dit trop fort. | Textes corrigés. |
| Trois petites fonctions sans leur « Reçoit / Renvoie ». | Ajouté. |

Consigné, non corrigé. Dans tous ces cas, l'enfant voit une île vide ou en retard, jamais une réussite donnée ou perdue :

- **deux fenêtres visibles côte à côte.** Un enfant se connecte dans l'une. L'autre, qui montre le jeu, passe à « rien de doré » et y reste jusqu'au prochain affichage de la carte : cliquer dans une fenêtre déjà visible ne donne aucun signal de retour ;
- **un signal du carnet livré en retard** à un onglet endormi peut faire jeter la réponse, légitime, de l'enfant qui vient de revenir. L'île reste vide jusqu'au prochain affichage de la carte. Inversement, un signal jamais livré est couvert : le retour sur l'onglet relit la note ;
- **une réponse traitée juste avant le signal d'effacement** réécrit la note de l'enfant qui part. Il faut une question en route dans un onglet caché et quelques millièmes de seconde d'écart. Même chose si l'on passe sur le jeu pendant que l'appli ferme la session. L'appli efface de nouveau la note à la connexion suivante ;
- **à la sortie de la réserve du navigateur**, deux signaux peuvent arriver ensemble. Le jeu pose alors deux fois la question et jette la première réponse ;
- dans l'appli, le commentaire de `client/js/note-du-jeu.js` dit encore que cette défense « est à écrire dans le jeu ». À corriger dans son dépôt.

Choisi sans validation : le jeu redemande le suivi à chaque retour sur l'onglet, même pendant un épisode. C'est une petite demande, et la carte est à jour dès qu'on y revient.

**Les cartes et le dragon au nid** (29 novembre 2026, branche `cartes-des-parentheses`). Jérôme a vu l'ébauche des onze cartes et du nid le 28 novembre, et l'a validée le 29.

Ce qui est codé :

- **onze cartes à collectionner**, une par étape de l'île. Le recto porte le pictogramme de l'étape, son titre, le nom de la compétence. Le verso donne la règle, une figure d'aire, et une phrase qui dit ce que montre la figure. Le gabarit et les deux polices sont ceux des cartes du Chimiodex ;
- **une carte est gagnée quand son étape est dorée.** La liste des cartes gagnées se déduit de la réponse de l'appli, à chaque lecture. Le jeu ne tient aucun compte à lui : aucune carte n'est écrite dans son carnet ;
- la fiche d'une étape dorée montre sa carte en petit, avec « Tu as gagné sa carte. » Un toucher l'ouvre en grand. On la retourne en la touchant, ou par le bouton placé dessous ;
- un bouton « Cartes 3 / 11 », près du nom de l'île, ouvre **l'album** : les cartes gagnées de face, les autres de dos ;
- **le nid montre le dragon de l'appli**, à son stade du moment : œuf, éclosion, petit dragon, jeune dragon, grand dragon, dragon accompli. Le toucher l'ouvre en grand, avec son nom et « Stade 4 sur 6 » ;
- le jeu lit chez l'appli une seule chose de plus : `creature`, le stade et le nom du dragon. Il ne connaît pas les seuils qui le font grandir. Le stade et le nom entrent dans la note que le jeu garde déjà de la dernière réponse de l'appli, effacée comme elle quand un autre enfant se connecte.

Les textes des cartes et les figures sont dans `src/carte/cartes-parentheses.js`, le dessin du dragon dans `src/carte/dragon.js`. La carte elle-même est `src/composants/CarteDesParentheses.svelte` ; l'album, la carte en grand et le nid sont dans `src/carte/AlbumDesParentheses.svelte`.

**Sans l'appli autour** : ni bouton des cartes, ni nid à toucher. Le nid montre un œuf. **Une appli plus ancienne**, qui ne parle pas du dragon : un œuf aussi, sans nom. **Personne de connecté** : aucune carte, un œuf.

**Choix faits sans validation**

1. Le dessin du dragon est recopié de l'appli (`client/js/creature.js`). Les deux dépôts n'échangent pas de code : si le dragon change là-bas, il faut le recopier ici.
2. La fiche du nid ne dit pas ce qu'il manque au dragon pour grandir. L'ébauche le proposait. Il aurait fallu recopier les seuils de l'appli dans le jeu : la fiche dit « Stade 4 sur 6 », rien de plus.
3. Aucune annonce au moment où une carte est gagnée : elle est là au retour sur la carte du jeu.
4. Le nom du dragon est coupé à vingt-quatre signes et débarrassé des signes invisibles. Il est toujours posé comme du texte.
5. Une carte ouverte en grand qui n'est plus gagnée (un autre enfant s'est connecté) laisse la place à l'album.
6. La liste en colonne ne montre ni les cartes ni le nid : on y vient par la carte du jeu.
7. Sur la carte du jeu, le nid est un peu plus large que dans l'ébauche, pour que le dragon se voie sur un téléphone. L'œuf du jeu sans appli grandit avec lui.
8. **La figure de la carte 6 n'est plus celle de l'ébauche validée.** L'ébauche était fausse : voir la relecture ci-dessous. À revoir par Jérôme.
9. La figure de la carte 2 est redessinée : a et b y gardent la même longueur dans les deux bandes.
10. Un stade plus grand que le dernier compte pour un dragon accompli, comme dans l'appli. Un stade illisible compte pour un œuf.

**Ce qui est vérifié, et ce qui ne l'est pas**

- `npm test` : cinquante-deux tests de plus, 1403 contre 1351 (la lecture du dragon, son dessin, les onze cartes, leurs figures, la place du nid et du bouton). Un test calcule chaque règle écrite sur une carte avec de vrais nombres : les onze égalités sont vraies.
- `essais/jouer_parentheses.py`, partie 8 puis partie 9 : la fiche, la carte en grand et son verso, l'album, le nid aux six stades, un nom de dragon piégé, une réponse sans dragon, la déconnexion pendant qu'une carte est ouverte, puis tout cela sur un écran large, et une petite fenêtre couchée de 940 sur 620. 134 vérifications, toutes bonnes. `essais/jouer_carte.py` rejoué : 62 sur 62.
- Les photos d'écran ont été regardées sur un téléphone de 384 points et sur un écran de 1280.
- **Rien n'a été essayé sur un vrai téléphone, ni avec la vraie appli en ligne.**
- Le jeu n'a pas de thème sombre : les cartes sont crème et rouge partout.
- Sur un téléphone, le texte du verso est petit, onze points environ : la carte garde ses proportions d'objet.

**La relecture de cette branche**, par un relecteur neuf, le 29 novembre. Ce qu'il a trouvé, et ce qui en a été fait :

| Constat | Sort |
|---|---|
| **Important.** La figure de la carte 6, (a − b)², était fausse : « ab » était écrit sur des morceaux qui ne mesurent pas a × b. L'ébauche validée portait la même erreur. | Corrigé, test d'abord. La figure hachure deux bandes entières a × b, chacune dans son sens. Le coin b², hachuré deux fois, est celui qu'on rend. La petite figure de la carte 8 suit. |
| Sur la carte 2, a et b changeaient de longueur d'une bande à l'autre. | Corrigé, test d'abord. |
| En passant de l'album à une carte, ou d'une carte à l'album, le clavier perdait sa place. | Corrigé : le foyer va sur « Retourner », puis revient sur la case de la carte. |
| Un clic sur la bordure de la boîte, ou un doigt glissé de la boîte vers le fond, fermait tout. | Corrigé : seul un appui commencé et fini sur le fond ferme. |
| Dans une fenêtre couchée et étroite, le bouton du nid recouvrait un morceau de l'étape « Le zéro caché ». | Corrigé : les étapes passent devant. L'empilement reste enfermé dans la carte, la fiche répond toujours sur toute sa surface. |
| Un stade plus grand que 5 retombait à l'œuf. | Corrigé : il vaut 5, comme dans l'appli. |
| Les tests ne vérifiaient ni la vérité des formules, ni que les textes tiennent dans le cadre. | Ajoutés. |
| Ce document disait que le jeu n'écrit rien de plus dans son carnet. | Corrigé plus haut : le stade et le nom du dragon y entrent, dans la note déjà existante. |

Laissé tel quel, et connu :

- un nom de dragon fait seulement de signes de largeur nulle s'affiche vide ;
- la coupe à vingt-quatre signes peut trancher un émoji en deux ;
- la figure de la carte 9 est un schéma, pas une aire à l'échelle ;
- sur la carte 5, la cote du bas frôle le cadre ;
- les trois composants de cette branche n'ont pas de test à eux : ils sont couverts par l'essai joué dans un navigateur.

## 12. L'île « Le poids de l'air » (1er décembre 2026)

**Ce que Jérôme a décidé** le 1er décembre : construire dans le jeu une première île de l'ébauche « L'océan des notions », celle de la pression. Le scénario est dans `LIGNE-AIR.md`.

**Ce qui est codé**, branche `ile-le-poids-de-l-air` :

- une septième île, indigo, sous l'île des parenthèses sur un téléphone et à sa droite sur un écran large. Une manche à air à l'entrée, un ballon au-dessus du sommet ;
- **douze étapes dessinées, une seule qui se joue** : « Le verre retourné ». Les onze autres sont « en construction » : grises sur la carte, une fiche sans bouton, absentes de la liste. La règle est dans `src/carte/chantiers.js` ;
- deux ponts : la première étape avec « Le son a besoin d'air », la deuxième avec « La buée sous la casserole ». La carte a donc vingt-huit liens ;
- la carte dessine 68 étapes. La liste compte « sur 46 » quand le jeu est seul, « sur 57 » dans l'appli de la famille.

**Choix faits sans validation** : ils sont listés dans `LIGNE-AIR.md`, section 6. Le principal : montrer toute l'île dès maintenant, plutôt qu'une étape à la fois.

**Sur un écran large**, sept îles côte à côte : la carte rapetisse encore. La carte « en mers, puis archipels, puis îles », validée par Jérôme le 1er décembre, n'est pas construite.

**Ce qui est vérifié** : les tests de `npm test` ; `essais/jouer_carte.py`, `essais/jouer_parentheses.py` et `essais/jouer_air1.py`, rejoués sur ordinateur à la taille d'un téléphone et sur écran large. **Pas vérifié** : un vrai téléphone, l'APK.

## 13. L'archipel « Les Nombres » et les régions (2 décembre 2026)

**Ce que Jérôme a décidé** le 2 décembre : dessiner les îles de l'océan sur la vraie carte, archipel par archipel, en commençant par « Les Nombres ». Aucune étape n'est construite : la règle « aucune étape sans feu vert » tient toujours.

**Ce qui est codé**, branche `iles-des-nombres` :

- **la carte se range par régions.** Une rangée d'onglets, collée en haut de la carte, en propose deux : « Les premières îles » et « Les Nombres ». Treize îles côte à côte ne se liraient plus : chaque région a sa propre image, à la bonne taille ;
- **six îles nouvelles**, orangées, dans la région « Les Nombres » :

| Île | Sujet | Étapes | Le sol | Les repères |
|---|---|---|---|---|
| Les parts du gâteau | les fractions | 8 | herbe | un gâteau entamé |
| Sous zéro | les nombres relatifs | 7 | banquise | un igloo, un thermomètre |
| La même recette | la proportionnalité | 8 | prairie | un moulin, une cabane |
| Les briques | multiples, diviseurs, nombres premiers | 8 | pavés | une tour de briques, deux phares |
| Géants et minuscules | puissances et ordres de grandeur | 8 | herbe | un séquoia, un observatoire |
| Le côté du carré | carrés et racines carrées | 8 | sable | des piquets et une corde à nœuds |

- **47 étapes dessinées, aucune qui se joue.** Chacune a son titre, son résumé et son pictogramme. Elles sont « en construction » : grises sur la carte, une fiche sans bouton. La liste ne les montre pas ; elle nomme les six îles sous « À venir » ;
- **dans la région des Nombres** : ni pion, ni Chimiodex, ni nid du dragon, ni lien vers une autre île. Ils viendront avec les étapes ;
- **depuis l'océan**, le bouton « Voir l'île sur la carte » ouvre la bonne région, sur la première étape de l'île ;
- **la carte retient l'étape regardée dans chaque région** : on change d'onglet, on revient, on retrouve sa place ;
- **dans l'océan**, une île dessinée sans étape à jouer est dite « Sur la carte, en construction ». L'étoile dorée est gardée pour les îles où l'on joue.

**Les comptes**

| | Avant | Après |
|---|---|---|
| Îles dessinées sur la carte | 7 | 13 |
| Étapes dessinées | 68 | 115 |
| Étapes qui se jouent, dans l'appli de la famille | 57 | 57 |
| Liens entre étapes | 28 | 28 |

**Comment c'est fait**

```
src/carte/lignes-des-nombres.js   les 47 étapes : numéro, titre, résumé
src/carte/pictos-des-nombres.js   leurs 47 pictogrammes
src/carte/monde.js                REGIONS, les six îles, une disposition par région et par forme d'écran
src/carte/dessin.js               deux sols (banquise, pavés) et huit repères nouveaux
src/carte/chantiers.js            la liste des étapes construites : vide pour ces six îles
src/carte/Carte.svelte            les onglets, la région montrée, le souvenir par région
```

Pour ajouter un archipel : écrire ses lignes, ses pictogrammes, ses îles dans `monde.js` avec une région nouvelle et ses deux dispositions. Les tests de `carte.test.js` passent alors d'eux-mêmes sur la nouvelle région : rien ne se recouvre, chaque pictogramme est entier, chaque étape a sa pastille.

**Les titres viennent de l'océan.** Un test vérifie qu'ils sont égaux, mot pour mot, des deux côtés. Les résumés sont nouveaux : chacun décrit ce qu'on fera, sans donner le nom de la notion avant la découverte. Un test refait leurs calculs.

**Choix faits sans validation**

1. Ranger la carte par régions, avec des onglets, plutôt que la faire défiler d'un bout à l'autre.
2. Les noms des deux onglets. Le second reprend le nom de l'archipel.
3. Les six silhouettes, leurs sols et leurs repères.
4. Un orangé plus sombre que celui de l'ébauche : le premier se confondait avec le cerne des étapes ouvertes.
5. Les 47 résumés.
6. Laisser les sept premières îles ensemble, alors que l'océan les range dans sept archipels différents.
7. Dans l'océan, l'étoile réservée aux îles où l'on joue, et un troisième état pour les îles seulement dessinées.

**Ce qui est vérifié** : les tests de `npm test` ; `essais/jouer_nombres.py`, écrit pour cette livraison, et les essais de la carte, de l'océan, des parenthèses, de l'air, du laboratoire et du Chimiodex, rejoués sur ordinateur à la taille d'un téléphone et sur écran large. **Pas vérifié** : un vrai téléphone, l'APK.

## 14. L'archipel « Les Formes » (2 décembre 2026)

**Ce que Jérôme a décidé** le 2 décembre, après la mise en ligne des Nombres : « continue avec Les Formes ». Aucune étape n'est construite : la règle « aucune étape sans feu vert » tient toujours.

**Ce qui est codé**, branche `iles-des-formes` :

- **un troisième onglet**, « Les Formes », du nom de l'archipel ;
- **trois îles nouvelles**, couleur de terre cuite, dans cette région :

| Île | Sujet | Étapes | Le sol | Le sentier | Les repères |
|---|---|---|---|---|---|
| Règle et compas | géométrie plane | 11 | prairie | un compas ouvert | une place ronde où un grand compas vient de tracer une rosace |
| Le plein et le creux | périmètres, aires, volumes | 9 | sable | un U, comme un récipient | un bassin, un verre droit et un cône de même fond et de même hauteur |
| La carte au trésor | repères, vecteurs, droites | 10 | herbe et plage | le pointillé d'une carte | une croix rouge avec sa pelle, une rose des vents |

- **30 étapes dessinées, aucune qui se joue.** Chacune a son titre, son résumé et son pictogramme. Elles sont « en construction » : grises sur la carte, une fiche sans bouton. La liste ne les montre pas ; elle nomme maintenant neuf îles sous « À venir » ;
- **« La mesure » ne bouge pas.** C'est la quatrième île de l'archipel dans l'océan. On y joue déjà : elle reste dans « Les premières îles », avec son pion et ses liens. Depuis l'océan, « Voir l'île sur la carte » ouvre donc deux régions différentes pour un même archipel ;
- **dans la région des Formes** : ni pion, ni Chimiodex, ni nid du dragon, ni lien vers une autre île, comme dans celle des Nombres ;
- **la rangée d'onglets glisse.** Trois onglets font 438 points de large, un téléphone en a 384. La rangée défile, et elle se cale d'elle-même pour montrer en entier l'onglet choisi : à l'ouverture, au changement d'onglet, à l'arrivée depuis l'océan.

**Les comptes**

| | Avant | Après |
|---|---|---|
| Régions de la carte | 2 | 3 |
| Îles dessinées sur la carte | 13 | 16 |
| Étapes dessinées | 115 | 145 |
| Étapes qui se jouent, dans l'appli de la famille | 57 | 57 |
| Liens entre étapes | 28 | 28 |
| Îles de l'océan en préparation | 25 | 22 |
| Étapes en préparation | 259 | 229 |

**Comment c'est fait**

```
src/carte/lignes-des-formes.js    les 30 étapes : numéro, titre, résumé
src/carte/pictos-des-formes.js    leurs 30 pictogrammes
src/carte/monde.js                la région « formes », les trois îles, ses deux dispositions
src/carte/dessin.js               cinq repères nouveaux : compas, cylindre, cone, croix, rose
src/carte/chantiers.js            la liste des étapes construites : vide pour ces trois îles
src/carte/Carte.svelte            la rangée d'onglets qui se cale sur l'onglet choisi
```

Aucun sol nouveau. La recette de la section 13 a servi telle quelle : les tests de disposition sont passés d'eux-mêmes sur la troisième région.

**Deux défauts vus à l'image, corrigés.** En arrivant de l'océan sur un téléphone, l'onglet « Les Formes » était à moitié caché : la rangée se cale maintenant sur lui. Sur l'île au trésor, une colline cachait un bras de la croix : les cases de devant sont réservées, la croix est resserrée.

**Choix faits sans validation**

1. Les trois silhouettes, leurs sols, leurs sentiers et leurs repères.
2. La terre cuite, plus sombre que l'orangé des Nombres.
3. Le nom de l'onglet, repris de l'archipel.
4. Les 30 résumés. Les titres sont ceux de l'océan, mot pour mot.
5. Laisser « La mesure » avec les premières îles.
6. La rangée d'onglets qui glisse. Elle suffit pour trois régions. Elle ne suffira pas pour les quatorze archipels : la carte « en mers, puis archipels, puis îles », validée par Jérôme le 1er décembre, reste à construire.

**Ce qui est vérifié** : les tests de `npm test` ; `essais/jouer_formes.py`, écrit pour cette livraison, et les essais des Nombres, de l'océan et de la carte, rejoués sur ordinateur à la taille d'un téléphone et sur écran large. **Pas vérifié** : un vrai téléphone, l'APK.

## 15. Les cinq premières étapes de « Les parts du gâteau » (2 décembre 2026, au soir)

Branche `ile-parts-du-gateau`. Jérôme a demandé de compléter les îles qui portent des cartes du primaire, pour Lélio. Celle-ci est la première. Le scénario, les nombres, les sources et les choix sont dans `LIGNE-PARTS.md`.

**Ce qui change sur la carte**

- **cinq étapes de l'île se jouent** : « La dernière part », « Deux pizzas, la même faim », « Le plus gros morceau », « Entre zéro et un », « Trois quarts de la classe ». Leur fiche porte le bouton « Jouer ». La première est ouverte, les suivantes s'ouvrent l'une après l'autre ;
- **les trois étapes du collège restent grises**, « en construction » ;
- **dans la liste**, l'île a sa rubrique, avec ses cinq étapes et la phrase « 3 autres étapes de cette île sont en construction ». La ligne « À venir » nomme huit îles au lieu de neuf ;
- **dans l'océan**, l'île porte l'étoile dorée. Sa fiche dit : « Sur la carte du jeu : 5 étapes sur 8 se jouent. » ;
- **rien d'autre ne bouge** dans la région des Nombres : ni pion, ni lien vers une autre île.

**Les comptes**

| | Avant | Après |
|---|---|---|
| Îles dessinées sur la carte | 16 | 16 |
| Îles où l'on joue | 7 | 8 |
| Étapes dessinées | 145 | 145 |
| Étapes qui se jouent, dans l'appli de la famille | 57 | 62 |
| Étapes en construction | 88 | 83 |
| Cartes de l'océan qui peuvent se gagner | 1 | 6 |

**Comment c'est fait**

```
src/episodes/parts/         les cinq étapes : scènes, défis, dessins, données (LIGNE-PARTS.md, 6)
src/lib/parts.js            le calcul des fractions, en nombres entiers
src/App.svelte              les cinq épisodes enregistrés
src/carte/chantiers.js      les cinq noms ajoutés à la liste des étapes construites
```

La carte, la liste et l'océan n'ont pas été touchés : ils lisent la liste des étapes construites et s'adaptent seuls.

**Ce qui est vérifié** : les tests de `npm test` ; `essais/jouer_parts.py`, écrit pour cette livraison ; les essais des Nombres, des Formes, de l'océan et de la carte, rejoués avec les nouveaux comptes. **Pas vérifié** : un vrai téléphone, l'APK, un enfant qui joue.

## 16. Toutes les cartes du primaire (4 décembre 2026)

Branche `contenu-du-primaire`. Jérôme a demandé que Lélio puisse voir et gagner, depuis son compte, toutes les cartes accessibles dès le primaire : les îles, les cartes et les parcours. Il a mis de côté, pour un temps, le circuit « une branche, une fusion, un accord » : cette livraison est faite d'un bloc.

**Ce qui change sur la carte**

- **les 22 îles qui restaient dans l'océan sont dessinées**, dans douze régions nouvelles : L'inconnue, Le hasard, Les courbes, Le mouvement, Le souffle, L'étincelle, Les ondes, La matière, Les réactions, Le fil, Les machines, L'Atelier du code. La rangée d'onglets en compte donc quinze ; elle glisse sur un téléphone ;
- **chaque étape d'une carte du primaire se joue**. Sur chaque île, la première étape à jouer est ouverte, les suivantes s'ouvrent l'une après l'autre ;
- **les étapes du collège et du lycée restent grises**, « en construction », avec un même pictogramme de chantier ;
- **dans l'océan**, les 38 îles portent l'étoile dorée.

Les étapes neuves ne sont pas faites à la main comme celles des parts du gâteau : elles passent par un écran commun, **le moule**, qui joue une fiche écrite en texte. Tout est dans `MOULE.md`.

**Les comptes**

| | Avant | Après |
|---|---|---|
| Îles dessinées sur la carte | 16 | 38 |
| Îles où l'on joue | 8 | 38 |
| Régions | 3 | 15 |
| Étapes dessinées | 145 | 374 |
| Étapes qui se jouent, dans l'appli de la famille | 62 | 162 |
| Étapes en construction | 83 | 212 |
| Cartes de l'océan qui peuvent se gagner | 6 | 106 |

**Comment c'est fait**

```
src/episodes/moule/              le moule : l'écran, ses défis, ses figures
src/episodes/moule/contenus/     les fiches, une par île (31 fichiers, 100 étapes)
src/carte/iles/                  résumés et pictogrammes des 22 îles nouvelles
src/carte/iles-de-l-ocean.js     ces îles, leur région et leur place
src/carte/lignes-de-l-ocean.js   leurs lignes, assemblées pour la carte
src/registre/defis-du-moule.js   le fond de chaque carte, lu dans sa fiche
outils/moule/verifier.mjs        le vérificateur des fiches
```

**Ce qui est vérifié** : les essais de `npm test` ; le vérificateur sur les 31 îles ; chaque étape jouée dans Chrome par `essais/jouer_moule.py`, sur le jeu assemblé ; les photos des quinze régions. Les fiches ont été écrites par plusieurs rédacteurs puis relues par d'autres, pour l'exactitude et l'accord avec la carte. **Pas vérifié** : un vrai téléphone, l'APK, un enfant qui joue. **Pas validé** : aucune de ces fiches n'a encore été lue par Jérôme.
