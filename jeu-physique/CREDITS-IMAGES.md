# Registre des crédits d'images

Règle du cadrage : uniquement des sources libres, et un registre tenu dès le départ
(auteur, source, licence, URL). **C'est la licence de la photo qui compte, pas l'âge de
l'objet photographié.** Aucune image n'entre dans l'application avant que sa ligne soit
complète et sa licence vérifiée.

État au 17 novembre 2026 : **aucune image n'est encore intégrée.**

| Image | Où dans le jeu | Auteur | Source | Licence | URL | État |
|---|---|---|---|---|---|---|
| Planche des ressorts de *Lectures de Potentia Restitutiva, or of Spring* (Londres, John Martyn, 1678) | Épisode 1, carte souvenir | Robert Hooke (gravure d'époque) | à trouver : Wikimedia Commons ou Wellcome Collection | à vérifier sur la page de l'image | à relever | **à intégrer** |

## Pourquoi l'image manque encore

La carte souvenir a été écrite le 17 novembre 2026 par Claude, depuis un environnement
qui ne peut ni télécharger une image ni vérifier sa licence sur la page d'origine.
L'emplacement est réservé dans `src/episodes/ep1/CarteSouvenir.svelte` (bloc
« image-a-venir »). Pour l'intégrer :

1. trouver la numérisation de la planche sur une des sources libres du cadrage ;
2. relever sur sa page l'auteur de la numérisation, la licence et l'adresse ;
3. compléter la ligne ci-dessus ;
4. déposer le fichier dans `public/images/` et remplacer le bloc réservé par une balise
   `<img>` accompagnée de sa légende et de son crédit.

L'œuvre de 1678 est dans le domaine public ; la numérisation, elle, peut porter une
licence propre : c'est elle qu'il faut lire.
