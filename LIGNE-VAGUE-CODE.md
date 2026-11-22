# Ligne de la vague — état du code

*Rédigé le 22 novembre 2026 par Claude (interface web), à la demande de Jérôme : « Je veux le code pour la ligne la vague aussi ».*

## Résumé

Les six épisodes de la ligne de la vague (V1 à V6) sont écrits en entier, sur la branche `ligne-vague` du dépôt `jedeth/APK_math_physique`. Cette branche part de `ligne-mesure` : un même APK contient donc la ligne de la mesure et celle de la vague.

- 779 tests passent ; l'application se fabrique sans erreur.
- Chaque épisode a été joué de bout en bout par un script, dans un navigateur à la taille d'un téléphone, sans erreur.
- **Rien n'a été essayé sur un vrai téléphone.** Aucun son n'a été entendu.

Le détail de chaque épisode (ce qu'il joue, les choix à valider, ce qu'il faut regarder sur le téléphone) est dans `jeu-physique/LISEZ-MOI.md`, sur la branche `ligne-vague`. Ce document-ci en est l'abrégé.

La ligne du feu (la chaleur) reste au stade du scénario : voir `LIGNES-VAGUE-FEU-SCENARIOS.md` pour F2 et F5.

## Les six épisodes

| Épisode | Écrans | Commit | Ce que fait le joueur |
|---|---|---|---|
| V1. Deux horloges qui s'accordent | 12 | a1e9daf | Relie deux masses par un petit ressort ; voit l'énergie passer de l'une à l'autre |
| V2. La file de ressorts | 11 | 145b58e | Chronomètre une bosse ; trouve $v = a\sqrt{k/m}$ par les unités |
| V3. La note de la corde | 12 | f920274 | Pince une corde, change le poids, cherche les cadences où elle s'emballe |
| V4. Le son a besoin d'air (enquête) | 10 | 4c5c0a9 | Suit Boyle, Newton, les canons de 1738 et de 1822, Laplace |
| V5. Deux ondes au même endroit | 11 | ccd73ef | Promène un micro devant deux haut-parleurs ; relève les calmes |
| V6. La lumière fait des franges (enquête) | 10 | 90aada2 | Mesure des franges à la règle ; en tire 650 nm |

V1 et V2 suivent `LIGNES-VAGUE-FEU-SCENARIOS.md`. V3 à V6 n'avaient pas de scénario détaillé : ils partent de `LIGNE-ONDES.md`, section 6, et les choix de détail sont de Claude.

## Ce qui a été ajouté à `LIGNE-ONDES.md`

**V3**

- Une étape « mur » : la file de V2 avec son bout fixe ; la bosse revient à l'envers. Elle répond à la porte de V2 et donne le sens de la formule : la note est le va-et-vient d'une secousse (100 m/s, 2 m d'aller-retour, 50 par seconde).
- Un défi à poids jamais essayé : Giac calcule 90 N pour 150 Hz ; on l'accroche, on pince.
- La corde est montrée ralentie cinquante fois. Le compteur mesure « pour le joueur ».

**V4**

- Le tir de 1738 est montré sans durée ni distance : les sources se contredisent sur la distance (23 km ou 28,5 km). Le chronomètre n'apparaît qu'en 1822.
- Un piston, enfoncé lentement (+113 hPa) puis vite (+161 hPa, +12,6 °C), rend visible « l'air résiste davantage ».
- Le nombre 1,4 est celui d'aujourd'hui. Celui que Laplace a utilisé en 1816 n'a pas pu être vérifié ; l'écran le dit.

**V5**

- La cuve à ondes sert à voir ; les mesures se font dans une salle, avec deux haut-parleurs à 440 Hz et un micro sur un rail.
- Un calme n'est pas un silence parfait (niveau 0,10 pour 2 au milieu). Les relevés du joueur tombent à un ou deux centimètres du meilleur endroit ; les rapports affichés (0,51 pour 0,50) le montrent.
- Le défi fait entendre de vrais battements : le téléphone joue deux notes ensemble.

**V6**

- En 1803, Young n'utilise pas deux fentes mais une languette de carton dans un rayon de soleil. Les deux fentes viennent de ses leçons de 1807. Le jeu joue la version à deux fentes, le dit, et en fait sa carte « vrai ou légende ? ».
- La formule $\lambda = a \times i / D$ vient de deux triangles de même forme, non des unités : les trois combinaisons possibles sont toutes des longueurs.
- Un défi (lampe verte : prévoir 5,3 mm, puis mesurer ; lumière blanche) et l'étape de Fresnel (le point brillant de Poisson) s'ajoutent à l'esquisse.

## Ce qui n'a pas pu être vérifié

Tous les faits d'histoire ont été lus le 22 novembre 2026 sur des **extraits** de pages trouvés par une recherche, et non sur les pages entières. Chaque fichier `histoire.js` donne ses sources.

Absent du jeu, faute de source :

- la distance entre les stations de 1738 (V4) ;
- la valeur du nombre de Laplace en 1816 (V4) ;
- les dates des livres de Newton et de Huygens sur la lumière (V6) ;
- l'année où le hertz a reçu son nom, et l'auteur du mot « ventre » (V3).

À relire sur la source première :

- le mémoire d'Arago sur l'expérience de 1822 (V4) : la distance et la durée viennent d'un sujet de baccalauréat de 2010 ;
- le Trésor de la langue française, qui n'a pas pu être ouvert : les étymologies viennent du dictionnaire de l'Académie, de Larousse et d'Etymonline.

## Limites connues

- Les épisodes dépassent probablement dix minutes, surtout V3 et V5.
- Aucune image : les cartes souvenir n'ont que du texte.
- Le niveau « prouver » n'existe dans aucun des six épisodes.
- Les sons sont fabriqués par le téléphone. À 50 Hz (V3), un petit haut-parleur rend très mal la note.
- La cuve de V5 recalcule 18 700 points à chaque image : à vérifier sur un téléphone modeste.

## À décider

1. Garder l'étape « mur » de V3, qui allonge l'épisode mais relie V2 à V3 ?
2. Garder le son dans V3 (corde), V4 (tic-tac, canon, tonnerre) et V5 (micro, battements) ?
3. Accepter que le tir de 1738 (V4) n'ait ni distance ni durée, ou chercher la source première ?
4. Garder le piston de V4, que l'esquisse ne prévoyait pas ?
5. Garder dans V5 des relevés imparfaits (0,51 au lieu de 0,50), ou caler le micro sur le meilleur endroit ?
6. Dans V6, garder la version à deux fentes avec la carte qui corrige, ou jouer la languette de carton de 1803 ?
7. Couper V3 ou V5 en deux épisodes pour tenir dix minutes ?

## Pour fabriquer l'APK

```
git fetch
git switch ligne-vague
cd jeu-physique
npm install
npm run android
cd android
gradlew.bat assembleDebug
```

(Après `set JAVA_HOME=…` et `set ANDROID_HOME=…`, comme pour les branches précédentes.)

Raccourcis de développement : `#v3-fuseaux`, `#v4-laplace`, `#v5-fleches`, `#v6-triangles` ouvrent directement une étape, avec un carnet déjà rempli. La liste complète est dans `LISEZ-MOI.md`.
