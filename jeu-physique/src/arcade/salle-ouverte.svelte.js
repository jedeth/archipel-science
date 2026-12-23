/*
  LA SALLE D'ARCADE EST-ELLE OUVERTE ?
  ====================================
  23 décembre 2026 (PROCHAINE-TRANCHE.md, partie B.3). La salle peut s'ouvrir de deux façons : comme
  un écran à elle (« #arcade », App.svelte le sait), ou par-dessus « Ma séance », après l'invitation
  (l'écran reste alors celui de la séance, et App.svelte ne le savait pas : la calculatrice restait
  affichée). La salle le dit ici elle-même, en s'ouvrant et en se fermant (SalleDArcade.svelte), et
  App.svelte cache la calculatrice tant qu'elle est ouverte, d'où qu'on y soit entré.

  « ouvertes » compte les salles montées (une seule à la fois en pratique) : un compte plutôt qu'un
  booléen, pour qu'une salle qui se ferme pendant qu'une autre s'ouvre ne rallume pas la calculatrice.
*/
export const salleDArcade = $state({ ouvertes: 0 });
