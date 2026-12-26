# Les tranches en attente

*Posé par claude.ai le 25/12/2026. Ce dossier garde les tranches prêtes pour Claude Code, avec les fichiers dont elles ont besoin. Chaque tranche retire ses fichiers d'ici quand elle est faite : un dossier vide veut dire que tout est entré.*

## L'ordre

| Ordre | Pour la lancer | Ce qu'elle fait |
|---|---|---|
| 1 | « Lis PROCHAINE-TRANCHE.md et fais-le » (le brief est à la racine) | la dernière de la V2 : les réglages du parent ne s'effacent plus |
| 2 | « Lis tranches-en-attente/TRANCHE-CATALOGUE-V3-V4.md et fais-le » | fait entrer 419 notions en talons, 21 filières, 29 ponts |
| 3 | « Lis tranches-en-attente/TRANCHE-CARTES-DE-NOTION.md et fais-le » | la carte de notion, la carte grise, et les 26 cartes de seconde |

La tranche 3 a besoin de la 2. La 1 ne dépend de rien.

## Les fichiers

| Fichier | Sert à | Vérifié le 25/12 sur `main` à `6993e55` |
|---|---|---|
| `catalogue-v3-v4.patch` | la tranche 2 : 8 fichiers de `jeu-physique/src/` | s'applique ; 66, 679 et 4 847 essais verts |
| `cartes-de-notion-seconde-2026.json` | la tranche 3 : les 26 cartes | 26 notions de seconde, 26 formules acceptées par KaTeX |
| `iles-3d-kit-v3.zip` | à part : le kit des îles en 3D du 22/12 (`ILES-3D-KIT.md`) | dézippé à la racine : 83 essais Blender passent, contre 63 sans lui |

## Le kit des îles

Il n'a pas de brief : il se dézippe à la racine. Il ajoute `blender/iles/kit/`, trois îles d'exemple, deux scripts PowerShell et un fichier d'essais. **Il remplace deux fichiers** : `blender/iles/explorateur/explorateur.js` et `index.html`, par une version qui sait charger l'île demandée par `?ile=…`. Ces deux fichiers n'ont pas changé sur `main` depuis le 21/12. À faire dans une PR à part, avec `python -m pytest blender/tests`.

## La règle

Rien de ce dossier n'est lu par le jeu ni par l'appli. Rien n'est mis en ligne sans l'accord de Jérôme.
