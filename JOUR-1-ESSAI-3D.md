# Jour 1 — essai de la 3D pour les modèles moléculaires

Rédigé le 18 novembre 2026. Branche : `essai-3d` (posée sur `tranches-3-5`).
Demande de Jérôme : entrer dans la chimie par les modèles moléculaires, avec la manipulation en 3D dès le début.

Cet essai suit la méthode du premier jour de Giac : **avant d'écrire le moindre épisode, lever le risque technique sur le téléphone.**

---

## 1. Ce qui est essayé

Un écran d'essai, hors de l'épisode 1 : un atome central (oxygène ou carbone) avec ses trous libres, montrés par des pastilles bleues.

- Un doigt qui glisse fait tourner la molécule.
- Un toucher bref sur une pastille y accroche un hydrogène.
- Deux molécules : l'**eau** (deux trous, dans un plan) et le **méthane** (quatre trous, dans l'espace). C'est le méthane qui met la lecture de la 3D à l'épreuve.

L'écran relève lui-même le temps du premier dessin, le nombre d'images par seconde, et le compte des touchers réussis ou tombés à côté.

## 2. La bibliothèque retenue

**three.js**, version 0.187.0, licence MIT (compatible avec la GPL de Giac). C'est un moteur 3D général.

Les bibliothèques de chimie (3Dmol.js, NGL, Mol*) ont été écartées : elles servent à afficher une molécule déjà faite, alors que le jeu demande de la construire, avec des trous à toucher et, plus tard, des liaisons à écarter au doigt. Babylon.js est un autre moteur général, nettement plus gros. Threlte (three.js en composants Svelte 5, licence MIT) reste une option pour plus tard ; elle n'a pas été essayée.

La forme des molécules n'utilise aucune bibliothèque : les angles (104,5° pour l'eau, le tétraèdre pour le carbone) sont des données écrites dans `src/lib/molecules.js`. **Ce sont des savoirs admis**, comme le nombre de trous de chaque atome : il faudra le dire au joueur.

## 3. Ce qui a été ajouté

```
jeu-physique/src/lib/molecules.js            les atomes, leurs trous, leurs angles (logique pure)
jeu-physique/src/lib/molecules.test.js       ses tests
jeu-physique/src/composants/Molecule3D.svelte   le dessin en 3D, la rotation, le toucher des trous
jeu-physique/src/essai3d/Essai3D.svelte      l'écran d'essai et ses mesures
jeu-physique/src/App.svelte                  le lien « Essai 3D », en bas de l'écran
jeu-physique/package.json                    la dépendance three
```

Le fichier `package-lock.json` a été régénéré avec npm 10.9, alors que le poste de Jérôme utilise npm 11 : `npm install` peut le modifier de nouveau, c'est sans conséquence.

## 4. L'installer et l'ouvrir

```bash
git fetch
git checkout essai-3d
cd jeu-physique
npm install
npm run android
```

Puis lancer l'application depuis Android Studio, comme pour l'épisode 1.

- **Sur le téléphone** : toucher le lien « Essai 3D », tout en bas de l'écran.
- **Sur l'ordinateur** : `npm run dev`, puis ajouter `#essai3d` à la fin de l'adresse.

## 5. Ce qu'il faut regarder sur le téléphone

1. **L'affichage** : la molécule apparaît-elle, en mode avion ?
2. **La rotation** : suit-elle bien le doigt ? La page défile-t-elle par erreur ?
3. **Les trous** : touche-t-on une pastille sans viser ? Le compteur « touchers à côté » mesure les ratés.
4. **Les trous cachés** : un trou peut se trouver derrière l'atome. Il faut alors tourner la molécule pour l'atteindre. Est-ce naturel, ou agaçant ?
5. **La lecture de la 3D** : voit-on que le méthane n'est pas plat ?
6. **La fluidité** : combien d'images par seconde ?

## 6. Résultats

### Sur l'ordinateur (18 novembre 2026)

Vérifié dans Chrome sans écran, au format du téléphone (384 × 750), avec un toucher émulé et un rendu **logiciel**, sans carte graphique.

| Point vérifié | Résultat |
|---|---|
| Tests automatiques | 56 réussis, dont 5 pour la géométrie des molécules |
| Assemblage web | réussi |
| Poids du JavaScript de l'application | 958 Ko (265 Ko compressé), dont environ 560 Ko pour three.js |
| WebGL | WebGL 2.0 |
| Premier dessin | 50 à 140 ms |
| Rotation au doigt | fonctionne ; la page ne défile pas |
| Eau et méthane construits au toucher | oui, les deux |
| Retour à l'épisode, puis réouverture de l'essai | fonctionne |

Les images par seconde relevées ici (autour de 30) n'ont **aucune valeur** pour un téléphone : elles mesurent un rendu sans carte graphique.

### Sur le téléphone (à remplir)

| Point vérifié | Résultat |
|---|---|
| Affichage en mode avion | |
| Premier dessin | |
| Images par seconde | |
| Touchers réussis / à côté, pour le méthane | |
| Rotation | |
| Trous cachés | |
| Lecture de la 3D | |

## 7. Ce que l'essai ne fait pas

- Il n'accroche que des hydrogènes, sur un seul atome central : pas de chaîne, pas de liaison double.
- Il ne casse aucune liaison : le geste d'écarter deux boules au doigt reste à inventer.
- Il n'y a ni réserve d'atomes, ni comptage, ni équation : c'est le travail de l'épisode « Défaire l'eau ».
