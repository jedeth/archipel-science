/*
  ÉPISODE M4 — LA FAÇON DE VOIR CHOISIE PAR LE JOUEUR
  ===================================================
  ESSAI du 22 novembre 2026. La scène de la lampe se regarde de deux façons :
    "plan"   : le dessin à deux vues, de profil et de face (Lampe.svelte) ;
    "volume" : la scène en trois dimensions (LampeEnVolume.svelte).
  Le choix est retenu ici, hors des écrans : fait à l'étape du dispositif, il est encore
  là à l'étape de la lampe. Il n'est pas gardé d'une partie à l'autre.

  Le nom du fichier finit par « .svelte.js » : c'est ce qui autorise $state en dehors d'un
  composant. Un objet $state se partage tel quel : qui lit choixDeVue.mode se redessine
  quand il change.
*/
export const choixDeVue = $state({ mode: "plan" });
