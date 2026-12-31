/*
  L'ÉTABLI DES MODÈLES : OÙ L'ON EST
  ==================================
  Lequel des établis est à l'écran : « canon », « onde », « electrons », ou null sur le sommaire
  (et quand l'écran de l'établi est fermé).

  POURQUOI CE PETIT MODULE. La poignée « Commenter l'écran » est posée une fois, tout en haut du
  jeu (App.svelte), et le jeu ne connaît que l'écran « etabli ». Sans ceci, une remarque déposée
  depuis le canon, l'onde ou les électrons porterait le même nom. L'écran de l'établi écrit ici
  où il est ; App.svelte le lit pour nommer l'item (relecture/mobilier.js).

  Ce module n'importe rien.
*/
export const lieuDeLEtabli = $state({ cle: null });
