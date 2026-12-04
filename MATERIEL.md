# Le matériel des expériences à la maison

> 4 décembre 2026, au soir. Décision 5 du même soir (`COLLEGE-ET-LYCEE.md`, § 6) : « pour chaque
> expérience à refaire, la liste de ce qu'il faut, pour préparer à l'avance, et pour qu'un
> enfant puisse demander le matériel quand il arrive sur l'étape ». État : **écrit, vérifié,
> pas encore lu par le jeu.**

## 1. Ce que c'est

Cent fiches du moule (`MOULE.md`) ont une rubrique « à refaire » : une petite expérience à la
maison, sans danger. Au 4 décembre, **98 étapes** en portent une, dont **14 avec un adulte**.
Le catalogue dit, pour chacune, **les objets qu'il faut**, et où on les trouve d'habitude :

| Endroit | Exemples |
|---|---|
| la cuisine | des verres, des glaçons, du bicarbonate, la balance, des filtres à café |
| le bureau | des feuilles à carreaux, un compas, des ciseaux, une calculatrice |
| la boîte à jeux | un dé, des jetons, une balle, des pièces de monnaie |
| le tiroir à outils | de la ficelle, un clou, une lampe de poche |
| la salle de bain | une bassine, deux ventouses, un petit miroir |
| dehors | un jour de soleil, un pont, un trajet en voiture |
| **à acheter une fois** | une pile plate, des ampoules de lampe de poche sur support, des fils à pinces, un thermomètre de cuisine, une boussole, une loupe |

**94 objets** en tout. Le plus demandé : des feuilles de papier et un crayon.

## 2. Où c'est écrit

`jeu-physique/src/experiences/` :

| Fichier | Contenu |
|---|---|
| `objets.js` | Les endroits (`LIEUX`) et les objets : `clé: [nom, lieu]`. |
| `materiel.js` | Une entrée par étape : `objets` (les clés, dans l'ordre où on les prend), `adulte` (`false` ou la raison : « les ciseaux », « l'eau très chaude »), `cadre` (facultatif : « dehors », « dans le noir »). |
| `experiences.js` | `materielDeLEtape`, `materielDesEtapes` (une île, un archipel), `listeDeCourses`, `controler`. |
| `experiences.test.js` | Les essais. Ils **relisent chaque fiche du moule** : une entrée par « à refaire » et pas une de plus ; « avec un adulte » dit des deux côtés ou d'aucun ; les objets sans ambiguïté (compas, ciseaux, thermomètre…) nommés dans le texte. |

Outil : `npm run materiel` (depuis `jeu-physique/`, Node 24) :

    npm run materiel                  la liste de courses du jeu entier, par endroit
    npm run materiel -- ile air       ce qu'il faut pour toutes les expériences d'une île
    npm run materiel -- etape air5    ce qu'il faut pour une étape
    npm run materiel -- adulte        les 14 expériences qui se font avec un adulte
    npm run materiel -- controle      les défauts (rien = tout va bien)

## 3. Les règles

1. **Le texte de la fiche reste la vérité.** Le catalogue ne redit pas l'expérience, il liste
   ce qu'il faut poser sur la table. Si une fiche change, son entrée change dans le même commit
   (l'essai le rappelle).
2. **Un objet, une clé, pour toujours.** Comme pour les notions : on ajoute, on ne renomme pas.
   Un objet jamais utilisé est un défaut : le vocabulaire ne garde pas de mots morts.
3. **« Adulte » dit pourquoi**, en deux mots. C'est ce que le parent lira.
4. **Rien n'est dangereux.** Les fiches le garantissent déjà (piles seulement, jamais de prise ;
   on regarde, on ne boit pas). Le catalogue ne fait que le rendre visible.

## 4. Ce qui vient ensuite

- Le jeu lit le catalogue : sur la fiche d'une île, « ce qu'il faut préparer » ; dans une
  étape, l'enfant peut demander le matériel (un bouton qui envoie la liste au parent, par le
  journal).
- La page du parent dans l'Olympiade : la liste de courses d'un archipel, à cocher.
- Les expériences du collège et du lycée, quand leurs fiches seront écrites, entrent ici de la
  même façon.
