# Registre des crédits d'images

Règle du cadrage : uniquement des sources libres, et un registre tenu dès le départ
(auteur, source, licence, URL). **C'est la licence de la photo qui compte, pas l'âge de
l'objet photographié.** Aucune image n'entre dans l'application avant que sa ligne soit
complète et sa licence vérifiée.

État au 18 novembre 2026 : **une image intégrée.**

| Image | Où dans le jeu | Auteur | Source | Licence | URL | État |
|---|---|---|---|---|---|---|
| Planche des ressorts (détail du frontispice) de *Lectures de Potentia Restitutiva, or of Spring* (Londres, 1678). Fichier : `public/images/hooke-1678-planche-ressorts.png` | Épisode 1, carte souvenir | Robert Hooke (gravure de 1678) ; fichier téléversé sur Commons par l'utilisateur Cmdrjameson | Wikimedia Commons, fichier « Hooke De potentia restitutiva frontispiece detail.png » | Domaine public (mention relevée sur la fiche Commons le 18 novembre 2026) | https://commons.wikimedia.org/wiki/File:Hooke_De_potentia_restitutiva_frontispiece_detail.png | **intégrée le 18 novembre 2026**, fichier d'origine (766 × 1792) |

| Image de la carte souvenir de l'épisode 2 : **à choisir par Jérôme**. Pistes : une planche de l'*Horologium Oscillatorium* de Huygens (1673), avec le pendule et ses lames en cycloïde ; ou le lustre de la cathédrale de Pise, en précisant qu'il a été posé après le séjour de Galilée | Épisode 2, carte souvenir | à relever | à trouver : Wikimedia Commons, Gallica ou Museo Galileo | à vérifier sur la page de l'image | à relever | **à intégrer** : emplacement réservé dans `src/episodes/ep2/CarteSouvenir.svelte` (bloc « image-a-venir ») |

## Notes sur l'image de l'épisode 1

- Choisie par Jérôme le 18 novembre 2026, parmi trois numérisations trouvées sur Commons.
- Le fichier intégré est l'original de Commons, 766 × 1792 (64 Ko), enregistré par
  Jérôme depuis son navigateur : le téléchargement en ligne de commande a été refusé ce
  jour-là (erreur 429 depuis le réseau du rectorat).
- L'œuvre de 1678 est dans le domaine public ; la fiche Commons ne mentionne aucun droit
  propre à la numérisation.

## Pour ajouter une image

1. la trouver sur une des sources libres du cadrage ;
2. relever sur sa page l'auteur, l'auteur de la numérisation, la licence et l'adresse ;
3. ajouter sa ligne au tableau ci-dessus ;
4. déposer le fichier dans `public/images/` et l'afficher avec une balise `<img>`
   accompagnée de sa légende et de son crédit.

L'œuvre ancienne peut être dans le domaine public alors que sa numérisation porte une
licence propre : c'est celle de la numérisation qu'il faut lire.
