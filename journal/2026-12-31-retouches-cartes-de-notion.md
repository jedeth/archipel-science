# Deux retouches aux cartes de notion — 31 décembre 2026

Branche `retouches-cartes-de-notion`, partie de `main` à `f205c0f` (qui contient la PR #129). Brief de
claude.ai `TRANCHE-RETOUCHES-CARTES-DE-NOTION.md`, décidé par Jérôme le 31/12 à 15 h 58.
**Ni fusionnée ni en ligne : Jérôme décide.**

## 1. « Plus loin que ma classe » ne s'ouvre qu'à partir de la 4e

- `plusLoinQueMaClasse` (`src/album/album.js`) rend une liste vide pour une classe d'avant la 4e : le
  primaire, la 6e, la 5e. La partie est alors cachée, comme toute partie vide.
- **La règle porte sur la classe, pas sur le cycle** (la 5e et la 4e sont dans le même). Elle lit la liste
  des classes que la séance connaissait déjà (`CYCLE_DE_LA_CLASSE`, `src/seance/aujourdhui.js`), exportée
  sous le nom `CLASSES` : aucune seconde liste.
- Une classe inconnue vaut une classe d'avant la 4e : rien. C'est mon choix, le brief ne le dit pas.
- Rien ne change pour la 4e et la 3e (26, 127 et 169 cartes), pour le lycée, pour le parent ni pour le jeu
  ouvert seul. « À lire » ne change pas.
- **Pour plus tard, pas construit** : le jour où des cartes de notion existeront pour le collège, un élève
  plus jeune devra voir celles de son cycle et du cycle suivant, sans dépasser la 3e.

## 2. Le « z » d'`intersections-dans-l-espace`

- **Le dessin fixe** : le fichier du zip remplace `outils/ocean/sources/dessins-de-notion-terminale-maths-2.json`.
  Un seul caractère change, la hauteur du « z » : 10,2 devient 14,2. Refabriqué : seuls ce fichier et
  `src/ocean/dessins-de-notion.js` changent.
- **La figure qui tourne touchait le bord elle aussi** : à l'ouverture, son « z » était posé à 10,2, par le
  calcul. Les lettres d'une figure de l'espace gardent maintenant **4 unités de marge en haut**
  (`hautDUneLettre`, `src/ocean/jeux/famille-espace.js`) : le « z » s'ouvre à 14,2, comme sur le dessin fixe.
  La retenue vaut sous tous les angles et pour les huit figures de l'espace ; à l'ouverture, cette carte
  était la seule concernée (mesuré : la lettre la plus haute des sept autres est à 18,6 ou plus bas).
  Une lettre retenue s'écarte un peu de son point quand on penche fort la figure.

## Les essais

- `src/ocean/carte-de-notion.test.js` : CP à 5e, une liste vide ; 4e et 3e, trois classes de 26, 127 et 169
  cartes ; seconde, 127 et 169 ; terminale et parent comme avant.
- `src/ocean/jeux/jeux.test.js` : les lettres des figures de l'espace à l'ouverture et sous tous les angles ;
  le « z » à 14,2 sur la figure comme sur le dessin fixe.
- `npm test` vert le 31/12 : commun 110, appli 840, jeu **5 131** (3 de plus).
- Bancs du navigateur, sur le jeu rebâti : `cartes_de_notion.py` (parties enfant, terminale, parent, rendu)
  54 sur 54, dont trois vérifications neuves : lili (CE2), pia (6e) et noa (5e) n'ont pas « Plus loin que ma
  classe » ; leo (4e) l'a toujours. `dessins_qui_se_jouent.py toutes` 4 sur 4 ; `mon-album.py` tout est vrai.
  Pas relancés, rien ne les touche : les autres bancs.

## Ce que cette tranche n'a pas touché

Les quatre autres questions du journal des cartes (la couleur et le gris, le rangement pour le parent, le
reste de lenteur, les marges du dessin) et les deux écarts du journal des dessins. Aucun texte de carte
récrit, aucune clé renommée, aucun champ « validee » touché.

Le brief et le fichier du zip ne sont pas entrés dans le dépôt : la tranche est faite, elle les aurait
retirés aussitôt. Le zip est resté sur le serveur, hors du dépôt.

![L'album d'un élève de CE2 : pas de « Plus loin que ma classe »](2026-12-31-retouches-cartes-de-notion/album-ce2.png)
![L'album d'un élève de 4e : « Plus loin que ma classe », 322 cartes](2026-12-31-retouches-cartes-de-notion/album-4e.png)
