# Le collège et le lycée : point de départ

> 4 décembre 2026, au soir. Point de reprise écrit avant de repartir d'une conversation neuve.
> Rien n'est commencé : ce document dit ce qui existe, ce qui manque, et l'ordre proposé.
> **À regarder avec Jérôme avant d'écrire quoi que ce soit.**

## 1. Où on en est

Tout le primaire est en ligne depuis le 4 décembre (`CARTE-MAQUETTE.md`, section 16) :
38 îles sur la carte, 162 étapes jouables, 106 cartes à gagner, 100 étapes jouées par le
moule (`MOULE.md`). Le parent peut imprimer les cartes d'une île au format du Chimiodex
(`jeu-physique/imprimer-les-cartes.html`, lien dans la page parent).

Les étapes du collège et du lycée sont **dessinées sur la carte, mais grises** (« en
construction ») : elles ont un titre, une notion et un résumé, **pas de carte** et **pas
d'écran**.

| Niveau | Étapes dessinées | Cartes écrites | Étapes jouables |
|---|---|---|---|
| Primaire | 106 | 106 | 106 |
| Collège | 119 | 0 | 0 |
| Lycée | 92 | 0 | 0 |
| Terminale experte | 1 | 0 | 0 |

Et 44 îles de l'océan sont encore **dans la brume** : un nom, une place, aucune étape.

## 2. Les étapes du collège et du lycée, île par île

| Archipel | Île : collège, lycée |
|---|---|
| Les Nombres | parts 3, 0 · zero 3, 0 · recette 5, 0 · briques 4, 0 · geants 4, 0 · racine 4, 0 |
| Les Formes | compas 5, 0 · plein 3, 0 · tresor 4, 4 |
| Le Mouvement | chute 3, 4 · pousser 6, 3 · ciel 4, 3 |
| Le Souffle et la Braise | air 6, 1 · chaud 4, 4 |
| L'Étincelle | circuit 6, 2 · aimant 3, 4 |
| L'Inconnue | balance 5, 2 · robot 3, 2 |
| Le Hasard | des 2, 4 · sondage 2, 1 |
| Les Ondes et la Lumière | rayon 3, 5 |
| Les Courbes | escaliers 1, 3 · boule 3, 6 |
| La Matière | tri 5, 0 · coeur 2, 7 (coeur1, « La plaque dans le tiroir », est un récit historique : à écrire seulement avec une source relue) |
| Les Réactions | chou 4, 5 · vite 1, 8 |
| Le Fil | paquet 5, 4 · cadenas 4, 4, plus 1 de terminale experte |
| Les Machines | machine 3, 6 |
| L'Atelier du code | python 5, 5 · mbot 4, 5 |

Les sources : `jeu-physique/src/ocean/catalogue.js` (titre, notion et niveau de chaque
étape), `src/carte/iles/<île>.suite.js` et `lignes-des-*.js` (les résumés de la carte).

## 3. Ce qu'il faut faire pour une étape du collège

1. **Écrire sa carte** dans `src/ocean/cartes.js` : titre, compétence, règle, phrase, forme
   d'humour, et son dessin (`src/ocean/figures.js`, fabriqué par `outils/ocean/fabriquer.mjs`).
   C'est le travail qui n'a jamais été fait pour ces niveaux.
2. **Écrire sa fiche** au moule, comme au primaire (`MOULE.md`). Le moule est pensé pour un
   enfant de dix ans : pour un collégien, il faudra peut-être des défis plus longs, une
   écriture de calcul, une figure qu'on manipule. **À décider avec Jérôme.**
3. Ajouter l'étape aux étapes construites (`src/carte/chantiers.js`), lancer le
   vérificateur, les essais, `essais/jouer_moule.py`.

## 4. Ordre proposé, à valider

1. **Inventaire avec Jérôme** : relire la liste du § 2, retirer ou déplacer ce qui ne va
   pas, choisir **un premier archipel** (proposition : Les Nombres, 23 étapes du collège,
   que Saul en 4e peut jouer tout de suite).
2. **Les cartes de cet archipel d'abord**, montrées à Jérôme sur la planche de relecture
   (`#ocean-cartes`) ou en PDF avant d'écrire les fiches.
3. **Les fiches**, puis la mise en ligne, archipel par archipel.
4. Le lycée ensuite, pour Côme, de la même façon. Les îles dans la brume en dernier.

## 5. Pour ne pas épuiser la limite d'usage

Le 4 décembre, la limite de 5 heures a été atteinte deux fois, surtout à cause d'une
vingtaine d'agents (110 000 à 150 000 jetons chacun). Désormais :

- **un archipel par conversation** ; avant de changer de chantier, écrire le point de
  reprise, puis `/clear` ;
- **peu d'agents** : un rédacteur par groupe de deux ou trois îles, une relecture groupée ;
- les agents n'ouvrent Chrome que pour leurs propres étapes, une à la fois ;
- `/context` dit à tout moment combien de place la conversation occupe.
