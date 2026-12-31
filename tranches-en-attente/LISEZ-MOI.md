# Les tranches en attente

*Posé par claude.ai le 25/12/2026. Ce dossier garde les tranches prêtes pour Claude Code, avec les fichiers dont elles ont besoin. Chaque tranche retire ses fichiers d'ici quand elle est faite : un dossier vide veut dire que tout est entré.*

## L'ordre

| Ordre | Pour la lancer | Ce qu'elle fait |
|---|---|---|
| 1 | « Lis PROCHAINE-TRANCHE.md et fais-le » (le brief est à la racine) | la dernière de la V2 : les réglages du parent ne s'effacent plus |
| 2 | *faite le 26/12/2026* (`journal/2026-12-26-catalogue-v3-v4.md`), ses fichiers sont retirés | a fait entrer 419 notions en talons, 21 filières, 29 ponts |
| 3 | *faite le 26/12/2026* (`journal/2026-12-26-cartes-de-notion.md`), ses fichiers sont retirés | la carte de notion, la carte grise, et les 26 cartes de seconde |
| 4 | **première PR faite le 31/12/2026** (`journal/2026-12-31-cartes-de-notion-completes.md`), ses fichiers sont retirés : les 46 JSON et `notions-neuves.patch`. **Seconde PR** : « fais la seconde PR » (partie 4 de `TRANCHE-CARTES-DE-NOTION-COMPLETE.md`, à la racine), quand Jérôme a fusionné la première | les 322 cartes de notion du lycée et leurs 321 dessins ; puis les 40 dessins qui se jouent |

La tranche 3 a besoin de la 2. La 1 ne dépend de rien.

## Les fichiers

| Fichier | Sert à | Vérifié le 25/12 sur `main` à `6993e55` |
|---|---|---|
| `cartes-de-notion/dessins-qui-se-jouent/` | la seconde PR de la tranche 4 : cinq fichiers de scènes, `jeux.json`, l'artefact de relecture | posé le 31/12 avec le brief ; pas encore lu par le jeu |
| `iles-3d-kit-v3.zip` | à part : le kit des îles en 3D du 22/12 (`ILES-3D-KIT.md`) | dézippé à la racine : 83 essais Blender passent, contre 63 sans lui |

## Le kit des îles

Il n'a pas de brief : il se dézippe à la racine. Il ajoute `blender/iles/kit/`, trois îles d'exemple, deux scripts PowerShell et un fichier d'essais. **Il remplace deux fichiers** : `blender/iles/explorateur/explorateur.js` et `index.html`, par une version qui sait charger l'île demandée par `?ile=…`. Ces deux fichiers n'ont pas changé sur `main` depuis le 21/12. À faire dans une PR à part, avec `python -m pytest blender/tests`.

## La règle

Rien de ce dossier n'est lu par le jeu ni par l'appli. Rien n'est mis en ligne sans l'accord de Jérôme.
