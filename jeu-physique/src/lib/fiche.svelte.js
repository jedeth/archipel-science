/*
  LA FICHE D'ORIGINE OUVERTE
  ==========================
  Quand le joueur touche une valeur, une fiche s'ouvre et dit d'où vient cette valeur.
  Il n'y a qu'une fiche à la fois dans toute l'application : on range donc ici,
  à un seul endroit, « quelle valeur la fiche montre en ce moment ».

  Ce fichier s'appelle .svelte.js (et non .js) pour avoir le droit d'utiliser $state.

  $state fabrique une boîte « surveillée » par Svelte : dès que son contenu change,
  tous les morceaux d'écran qui l'utilisent se redessinent tout seuls.
*/

export const fiche = $state({
  // La valeur montrée par la fiche. "null" : la fiche est fermée.
  valeur: null
});

// Ouvre la fiche sur une valeur.
export function ouvrirFiche(valeur) {
  fiche.valeur = valeur;
}

// Ferme la fiche.
export function fermerFiche() {
  fiche.valeur = null;
}
