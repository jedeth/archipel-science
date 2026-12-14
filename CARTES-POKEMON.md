# Les cartes de type Pokémon : des lignées, du primaire au grand large

> 7 décembre 2026. Proposition pour les cartes du lycée, écrite après la préparation de la seconde
> (`SECONDE.md`), sur la demande de Jérôme (« tu passeras à la conception des parcours en détail et
> des cartes de type Pokémon »). **État : validée par Jérôme le 7 décembre au soir, point par point
> (§ 7, les réponses sont écrites sous chaque question). Aucun code encore.** Ce document dit d'où
> l'idée vient, ce qu'une carte de lycée porterait, comment elle se joue, et ce qu'il reste à
> décider. Les références qu'il réunit sont toutes déjà notées ailleurs (§ 1) : il ne les redit
> pas, il les branche.

## 1. D'où ça vient : tout est déjà écrit, à cinq endroits

| Ce qu'on a | Où c'est écrit | Ce qu'on en garde |
|---|---|---|
| **Le Chimiodex** de Jérôme (novembre 2026) : des lignées d'éléments en quatre cartes (Base, Niveau 1, Niveau 2, Légendaire), des gants, des points, des conditions, la règle de Lavoisier, un album à remplir | `ZONE-CHIMIODEX.md` ; dans le jeu depuis le 26 novembre : l'île « Le laboratoire », 49 cartes, l'album, la 3D | **la lignée** : une carte en évolue une autre ; l'album ; « savoir, c'est débloquer » |
| **Les cartes de l'océan** : 259 cartes (106 du primaire, 153 du collège), recto et verso, neuf formes d'humour, une ref de culture populaire sur une carte au plus sur trois, 70 × 98 mm, huit par feuille A4 | `OCEAN.md` § 5, `COLLEGE-ET-LYCEE.md` § 9, page « Cartes à imprimer », catalogue des refs : https://claude.ai/artifact/ThcWisutMtp312h329fpPX | le format, la règle, la phrase, la ref, le dessin au cran 2 |
| **La boîte à cartes** : revoir à intervalles croissants, trois sortes de cartes (formule, mot, convention), sans pression, en carton et sur écran | `CONNAISSANCES-ET-MEMOIRE.md` § 5.5 | le verso qui sert à réviser, la question de verso |
| **Les pastilles** : tout terme introduit reçoit son étymologie, vérifiée ; l'anecdote d'histoire des sciences porte toujours un calcul ou une idée ; « vrai ou légende ? » | `PASTILLES-ETYMOLOGIQUES.md`, `CADRAGE.md` § 4, `CARTE.md` (les six épisodes de la mesure et leurs dates) | la **pastille** d'une carte : une date, un nom, un calcul |
| **Les trois couches** : notions, étapes, parcours ; les **ponts** entre disciplines ; depuis le 7 décembre, chaque chapitre d'un parcours porte son anecdote d'histoire (`histoire`) et ses refs en réserve (`refs`), et chaque parcours ses **routes** | `NOTIONS.md`, `src/notions/ponts.js`, `src/parcours/` (`SECONDE.md` § 8) | le **pont** d'une carte : le lien interdisciplinaire en une ligne ; l'anecdote et la ref viennent du chapitre |

Rien de ce qui suit ne demande une sixième source : la carte du lycée est le point où ces cinq
fils se nouent.

## 2. L'idée : une notion est une lignée

Dans Pokémon, une créature évolue et garde son numéro. Ici, c'est une **notion** qui évolue, de
cycle en cycle, et la carte garde sa lignée. Une lignée est la suite des cartes qui portent la
même idée, du primaire au grand large :

| Niveau | Cycle | Exemple : la flèche | Exemple : la chute | Exemple : le son |
|---|---|---|---|---|
| **Base** | primaire | tresor2 « Trois pas à l'est, deux au nord » | chute2 « Image par image » | (rien : le son commence au collège) |
| **Niveau 1** | collège | tresor4 « Bout à bout » | chute4 « Un, trois, cinq, sept » | tambour1 « Le riz qui saute » |
| **Niveau 2** | lycée | tresor11 « La flèche étirée » | chute11 « La flèche de la vitesse » | tambour4 « Le mur du bruit » |
| **Légendaire** | après le bac | fleches « L'atelier des flèches » (algèbre linéaire) | action « Le chemin le plus paresseux » (mécanique analytique) | signal « Le signal dans le bruit » (les décibels de Bode) |

Deux autres, pour voir que ça tient partout : **le paquet** (douzaine1 « Compter en pesant » →
douzaine2 « Le paquet géant » → douzaine5 « La recette exacte » → bains « Les bains ») et **la
demi-vie** (des3 « Mille lancers » → coeur2 « Mille dés » → coeur6 « L'âge du mammouth » → papillon
« Le papillon », les équations différentielles).

**La lignée se calcule, elle ne s'écrit pas à la main.** La carte des notions dit déjà quelle
notion vient avant quelle autre (`avant`) et quelle étape touche quoi (`etapes.js`) : la lignée
d'une carte, ce sont les cartes dont la notion principale est un « avant » de la sienne, de proche
en proche (`avantTout`), puis celles dont elle est un « avant ». Une clé `lignee` à la main dans
la source ne servirait que là où la carte des notions hésite. C'est la décision du 4 décembre
(« les liens se déduisent, on ne les écrit plus ») appliquée aux cartes.

Ce que ça change pour le joueur : **gagner la carte du lycée fait évoluer celle du collège.** Dans
l'album, une lignée est une rangée ; les cartes gagnées sont à l'endroit, les autres face cachée
avec leur silhouette, comme dans le Pokédex. Un enfant de collège voit déjà la silhouette de la
carte de lycée au bout de sa rangée : c'est le « découvertes hors niveau » que Jérôme veut.

## 3. Ce qu'une carte de lycée porte

Le format ne change pas : 70 × 98 mm, recto et verso, huit par feuille, le dessin au cran 2, les
neuf formes d'humour, la règle des refs. Trois choses s'ajoutent.

**Au recto** : l'île, le dessin, le titre, la compétence, comme aujourd'hui ; et un bandeau de
lignée, trois petits ronds (la carte d'avant, celle-ci, celle d'après), avec le niveau en toutes
lettres. Pas de personnage de fiction dessiné : la ref reste dans le texte, c'est la règle.

**Au verso** : la règle (avec sa formule : KaTeX est déjà dans le jeu, et l'imprimé la porte
aussi), puis la phrase d'humour, comme aujourd'hui ; puis **deux lignes de plus, en plus petit**
(décision de Jérôme du 7 décembre : les deux, pas l'une ou l'autre) :

| La ligne | Ce qu'elle dit | D'où elle vient | Exemple |
|---|---|---|---|
| **la pastille** | une date, un nom, un calcul ou une idée ; ou l'étymologie du mot | le champ `histoire` du chapitre du parcours, les pastilles étymologiques ; rien sans vérification, « à vérifier » reste écrit tant que ce n'est pas recoupé | « 1761 : Joseph Black nomme chaleur latente ce que la glace absorbe en silence. 334 kJ par kilogramme : 80 fois un degré. » |
| **le pont** | le lien interdisciplinaire, en une ligne : la même idée vue d'une autre île | une route du parcours ou un pont de `ponts.js`, mot pour mot | « Vu de la carte au trésor : la vitesse est une flèche, et doubler la vitesse, c'est multiplier le vecteur par 2. » |

Un verso de 70 × 98 mm porte déjà la règle (jusqu'à 330 signes) et la phrase (jusqu'à 200) :
les deux lignes de plus seront en corps plus petit, et chacune courte (140 signes au plus, un
essai le vérifie). Une carte peut n'avoir que l'une des deux quand l'autre n'existe pas (pas de
route pour cette étape, pas d'anecdote datée) ; jamais aucune.

**L'image sourcée.** Les premières îles l'avaient, l'océan l'a perdue : la carte souvenir des
épisodes du ressort porte une image d'histoire des sciences, sourcée (la planche des ressorts de
Hooke, 1678 ; l'horloge de Huygens, 1673, Gallica ; Alan Bean sur la chaise oscillante de Skylab,
NASA, 1973 ; la page du *Sidereus Nuncius* où Galilée voit les quatre lunes, Smithsonian ; le
paragraphe où Young nomme l'énergie, Wellcome, 1807 ; le pendule au clou des *Discorsi*, 1638).
La règle du cadrage (`CADRAGE.md` § 2) : **sources libres seulement** (Wikimedia Commons, Gallica,
Science Museum Group, Arts et Métiers, Wellcome Collection, Smithsonian, Museo Galileo, NASA), un
registre des crédits tenu avant toute intégration (`jeu-physique/CREDITS-IMAGES.md` : auteur,
source, licence, adresse), et **c'est la licence de la numérisation qui compte, pas l'âge de
l'œuvre**. Les cartes du primaire et du collège n'ont que des dessins. Pour le lycée, ajouté le
7 décembre sur la demande de Jérôme : **quand la pastille a son image, la carte la porte**. Sur
l'écran, l'image avec sa légende et son crédit, au verso, sous la pastille, comme la carte
souvenir du ressort. En carton, une petite reproduction au verso ; le dessin du recto reste le
dessin. Les scénarios des lignes gardent des pistes non intégrées à reprendre : le spectre de
HCl d'Imes (1919), les *Institutions de physique* d'Émilie du Châtelet (1740), la tablette
Plimpton 322, le plan incliné à clochettes du musée Galilée, la planche de 's Gravesande.
Chaque image a sa ligne dans le registre avant d'entrer ; une pastille sans image reste une
pastille. L'essai vérifie que toute image citée par une carte a sa ligne au registre.

**Les étoiles.** Le Chimiodex a des points (les doublets liants) parce que la chimie les compte.
Ici, une carte porte des étoiles, une par niveau : une pour une carte de base, quatre pour une
légendaire. L'album compte les étoiles par archipel, pas de score, pas de note (les deux
garde-fous de `CONNAISSANCES-ET-MEMOIRE.md` § 5.4 valent ici) : c'est un compte de collection,
comme le « Chimiodex 6 / 49 ».

## 4. Comment ça se joue

- **Gagner** : traverser l'étape, comme aujourd'hui. La carte du lycée arrive dans l'album dans
  sa rangée, et la rangée s'allume jusqu'à elle.
- **Réviser** : la question de verso (la boîte à cartes, à intervalles croissants : le lendemain,
  trois jours, dix jours, un mois), proposée depuis l'album, jamais imposée. Une question réussie
  ne donne rien de plus que l'étoile pleine… sauf une chose, à décider (§ 7) : **elle pourrait
  allumer la route de la carte**, le lien avec l'autre île, même si l'autre étape n'est pas
  traversée. Savoir, c'est débloquer : c'est la mécanique du Chimiodex, et elle ferait des routes
  interdisciplinaires une récompense de la révision.
- **En carton** : la page « Cartes à imprimer » imprime déjà une île par planche, versos en
  miroir. Le bandeau de lignée s'imprime ; la ligne de plus aussi.

## 5. Les données : une seule source, comme toujours

La carte s'écrit dans l'ébauche, `outils/ocean/sources/lycee-N.js`, avec les clés des cartes du
collège (`t`, `c`, `v`, `f`, `r`, `p`, `ref`) et une clé de plus : `pastille` ou `pont`. La
fabrique recopie ; le jeu et la planche lisent la même chose. Les essais à écrire, dans
`ocean.test.js` :

1. une carte du lycée correspond à une étape « L » de l'île, et une seule ;
2. sa lignée, calculée, a au moins une carte en dessous d'elle (une carte du lycée sans carte du
   collège ni du primaire derrière elle est une erreur de la carte des notions, à corriger là) ;
3. `pastille` contient un nombre (une date) ou la mention « à vérifier » ; `pont` est, mot pour
   mot, la phrase d'une route ou d'un pont existant ;
4. pastille et pont alternent sur l'île ; la règle des refs reste la même (une sur trois, jamais
   deux fois le même univers sur un archipel, hors des quatre univers écartés).

Les 259 cartes existantes ne sont pas retouchées : elles reçoivent leur lignée par le calcul, et
leur niveau (base, niveau 1) se lit dans leur `niveau` (P, C). Rien à écrire.

## 6. Combien de cartes, et par où commencer

Pour la seconde, le parcours de maths traverse 24 étapes du lycée, celui de physique-chimie 25
(15 qui existaient, 10 créées le 7 décembre ; les deux autres étapes créées ce jour-là, tambour1 et
tambour6, sont du collège). **49 cartes du lycée à écrire**, un archipel par conversation, comme
pour le collège :

| Lot | Archipel | Cartes | Îles |
|---|---|---|---|
| 1 | Les Courbes | 9 | La boîte noire (toute l'île : c'est le premier chapitre de seconde en volume) |
| 2 | Les Ondes et la Lumière | 9 | Le tambour 5 (tambour2, 3, 4, 5, 7), Le rayon 4 (rayon9, 10, 11, 14) |
| 3 | Les Nombres et L'Inconnue | 7 | Sous zéro 2, Le côté du carré 1, La même recette 1, La balance 1, Le robot 2 |
| 4 | La Matière et Les Réactions | 12 | Le grand tableau 4 (tableau7, 8, 9, 10), Le cœur de l'atome 2 (coeur9, 10), La douzaine 6 (douzaine2 à 6, douzaine9) |
| 5 | Les Formes, Le Hasard, la mer des machines | 8 | La carte au trésor 3 (tresor7, 11, 12), Règle et compas 1, Les dés 1, Le sondage 1, Le python 2 (python7, python12) |
| 6 | Le Mouvement, Le Souffle, L'Étincelle | 4 | La chute 1 (chute11), Le chaud 1 (chaud13), Le circuit 2 (circuit12, 13) ; chute6 n'y est pas, l'accélération est de première |

Les comptes par île sont dans `SECONDE.md` (§ 2 et § 6). Le lot 1 est le bon premier essai : une
île entière, neuf lignées, et la boîte noire parle à Côme tout de suite.

## 6 bis. Où l'on en est

- **7 décembre 2026, nuit : le lot 1 est écrit**, `outils/ocean/sources/lycee-1.js`, les neuf cartes de
  « La boîte noire », avec leur pastille et leur pont au verso (journal § 40). La fabrique et le
  composant de carte savent les porter ; les essais vérifient le lot. Pas en ligne.
- **7 décembre 2026 : le lot 2 est écrit**, `lycee-2.js`, Les Ondes et la Lumière : neuf cartes du lycée (Le
  tambour 5, Le rayon 4) et les deux cartes du collège du tambour (journal § 41). Pas en ligne.
- **7 décembre 2026, suite : le lot 3 est écrit**, `lycee-3.js`, Les Nombres et L'Inconnue, sept cartes (journal
  § 42). Le lot 2 est en ligne depuis le même jour.
- **9 décembre 2026 : le lot 5 est écrit**, `lycee-5.js`, Les Formes, Le Hasard et Le python, huit cartes (journal
  § 55). Ses huit anecdotes sont recoupées sur des sources avant d'entrer : aucune pastille ne dit « à vérifier », et un
  essai l'exige. Trois cartes ont un pont, cinq n'ont que la pastille. Le lot 4 (La Matière et Les Réactions) reste à
  écrire. Branche `cartes-lot-5`, pas en ligne.
- **14 décembre 2026 : les lots 4 et 6 sont écrits**, `lycee-4.js` (La Matière et Les Réactions : tableau7 à
  tableau10, coeur9, coeur10, douzaine2 à douzaine6, douzaine9) et `lycee-6.js` (Le Mouvement, Le Souffle,
  L'Étincelle : chute11, chaud13, circuit12, circuit13), seize cartes, pendant le chantier « compléter la
  seconde et la 4e » (journal du 14/12). Les anecdotes ont été recoupées par le rédacteur, puis relues par
  Claude Code (le Rubik's Cube, Perrin en 1909, le kilogramme redéfini en 2019, Marey en 1882, Kirchhoff en
  1845, Eddington en 1920, les 600 millions de tonnes d'hydrogène brûlées chaque seconde par le Soleil).
  Avec eux, **les 49 cartes du lycée du § 6 sont toutes écrites**. Branche locale `completer-seconde-4e`,
  pas en ligne ; à valider par Jérôme.
- Pas encore fait : le bandeau de lignée, les étoiles, l'album par rangées, la question de verso qui
  allume la route, l'image sourcée. Les images proposées pour ce lot, à choisir par Jérôme : la page de
  titre des *Institutions de physique* (1740, Internet Archive, `institutionsdeph00duch`), une page de
  l'*Introductio in analysin infinitorum* d'Euler (1748, Commons ou archive.org, licence à lire).

## 7. Ce que je demande à Jérôme

1. **Le nom des quatre niveaux** : Base, Niveau 1, Niveau 2, Légendaire, comme le Chimiodex ; ou
   primaire, collège, lycée, au large, comme l'océan. Je penche pour les mots du Chimiodex sur la
   carte (c'est la ref du jeu) et ceux de l'océan dans l'album.
   **Réponse : comme le Chimiodex.**
2. **Une ligne de plus au verso, pastille ou pont, jamais les deux** : d'accord, ou les deux en
   plus petit ?
   **Réponse : les deux, en plus petit** (§ 3 corrigé).
3. **Les étoiles** : oui ou non ; et la question de verso réussie allume-t-elle la route ?
   **Réponse : oui, et oui** : une question de verso réussie allume la lanterne de la carte, même
   si l'autre étape n'est pas traversée.
4. **La lignée calculée** depuis la carte des notions, avec une clé à la main seulement là où elle
   hésite : d'accord ?
   **Réponse : oui.**
5. **Le premier lot** : « La boîte noire » (9 cartes, Côme), ou « Le tambour » (une île de
   physique, pour voir la pastille d'histoire à l'œuvre : Galilée et le canon de Montlhéry) ?
   **Réponse : La boîte noire.** Et « la seconde en maths d'abord » : les lots de maths avant ceux
   de physique-chimie.
6. **Ce que la carte du lycée ne fait pas** : pas de « condition » ni de « coût » comme dans le
   Chimiodex (on ne verrouille rien, règle absolue), pas de combat, pas d'échange. Si Jérôme veut
   du jeu entre cartes (une partie à deux avec les lignées), c'est un chantier à part, après.
7. **Les images sourcées** (ajouté le 7 décembre) : la pastille porte son image quand il y en a
   une, au verso avec sa légende et son crédit, sous la règle du registre des crédits ; d'accord ?
   Et qui cherche : je propose les images, Jérôme choisit, comme pour la planche de Hooke le
   18 novembre (trois numérisations proposées, une retenue).
   **Réponse : oui.** Les anecdotes marquées « à vérifier » : Jérôme n'en connaît pas la source,
   c'est à moi de les recouper avant qu'elles entrent dans une carte.
8. **L'ordre des chantiers** (réponse du 7 décembre) : la SNT attend, moins prioritaire ; les
   cartes du lycée commencent par les maths ; les 22 fiches du collège que les parcours traversent
   restent à placer dans l'ordre. Et une demande nouvelle : **un moteur de recherche interne à
   l'application** (voir `NOTIONS.md` § 6, point 4).
